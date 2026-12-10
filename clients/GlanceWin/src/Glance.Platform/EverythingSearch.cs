using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Text;
using Glance.Core.Logging;
using Glance.Core.Search;

namespace Glance.Platform;

/// <summary>
/// Asks Everything (voidtools) for files by name when it is running: it already indexes every
/// drive, so the answer is complete and takes a few milliseconds. Nothing is installed, started
/// or configured by Glance — when Everything isn't there, <see cref="Find"/> returns <c>null</c>
/// and the caller goes on to Glance's own index.
/// Speaks Everything's window-message protocol (IPC version 1, <c>WM_COPYDATA</c>) directly, so
/// no SDK DLL ships with Glance. Each query uses its own message-only window on its own thread.
/// </summary>
public sealed class EverythingSearch : INameCatalog
{
    private const string EverythingWindowClass = "EVERYTHING_TASKBAR_NOTIFICATION";
    private const int QueryMessage = 2;      // EVERYTHING_IPC_COPYDATAQUERYW
    private const int ReplyMessage = 0x474C; // our own id for the reply ("GL")
    private const int QueryHeaderSize = 20;
    private const int ListHeaderSize = 28;
    private const int ItemSize = 12;
    private const uint ItemIsFolder = 0x1, ItemIsDrive = 0x2;
    private const int MaxReplyBytes = 8 * 1024 * 1024;

    private static readonly TimeSpan ReplyTimeout = TimeSpan.FromMilliseconds(400);
    private static readonly TimeSpan PauseAfterFailures = TimeSpan.FromMinutes(5);

    private int _failures;
    private long _pausedUntilTicks;

    /// <summary>Raised (on any thread) whenever a query could not be answered, so another catalog can take over.</summary>
    public event Action? Unavailable;

    /// <summary>True when Everything's window exists right now.</summary>
    public static bool IsRunning => FindWindowW(EverythingWindowClass, null) != IntPtr.Zero;

    private readonly IReadOnlyList<string> _skippedFolderNames;

    /// <param name="skippedFolderNames">
    /// Folder names whose contents are left out (node_modules, AppData…), as in Glance's own walk.
    /// A name found nowhere else is then looked up once more without the exclusions.
    /// </param>
    /// <param name="searchRoots">Folders the first lookup is limited to (the user profile and the other drives).</param>
    public EverythingSearch(IEnumerable<string>? skippedFolderNames = null, IEnumerable<string>? searchRoots = null)
    {
        _skippedFolderNames = (skippedFolderNames ?? []).Where(n => n.Length > 0 && !n.Contains('"')).ToList();
        _searchRoots = (searchRoots ?? []).Where(r => r.Length > 0 && !r.Contains('"'))
            .Select(r => r.TrimEnd('\\') + "\\").Distinct(StringComparer.OrdinalIgnoreCase).ToList();
    }

    private readonly IReadOnlyList<string> _searchRoots;

    public IReadOnlyList<string>? Find(string fileName, int limit, CancellationToken cancellationToken)
    {
        var paths = Query(fileName, limit, exclude: true, cancellationToken);
        if (paths is { Count: 0 } && (_skippedFolderNames.Count > 0 || _searchRoots.Count > 0))
            paths = Query(fileName, limit, exclude: false, cancellationToken);
        if (paths is null) Unavailable?.Invoke();
        return paths;
    }

    /// <summary>whole-file-name match, minus anything under a skipped folder: <c>wfn:"a.md" !path:"\node_modules\"</c>.</summary>
    private string SearchFor(string fileName, bool exclude)
    {
        var search = new StringBuilder("wfn:\"").Append(fileName).Append('"');
        if (!exclude) return search.ToString();
        if (_searchRoots.Count > 0)
            search.Append(" <").AppendJoin('|', _searchRoots.Select(root => "path:\"" + root + "\"")).Append('>');
        foreach (var name in _skippedFolderNames) search.Append(" !path:\"\\").Append(name).Append("\\\"");
        return search.ToString();
    }

    private List<string>? Query(string fileName, int limit, bool exclude, CancellationToken cancellationToken)
    {
        if (fileName.Length == 0 || fileName.Contains('"')) return [];
        if (Environment.TickCount64 < Interlocked.Read(ref _pausedUntilTicks)) return null;
        var everything = FindWindowW(EverythingWindowClass, null);
        if (everything == IntPtr.Zero) return null;

        byte[]? reply = null;
        var clock = Stopwatch.StartNew();
        // A sent message is only delivered to a thread that is waiting for messages: the reply
        // window lives on a thread of its own for the length of the query.
        var thread = new Thread(() => reply = Exchange(everything, SearchFor(fileName, exclude), limit, cancellationToken))
        {
            IsBackground = true,
            Name = "Glance Everything query",
        };
        thread.Start();
        if (!thread.Join(ReplyTimeout + TimeSpan.FromMilliseconds(200))) reply = null;

        var paths = reply is null ? null : ParseList(reply, filesOnly: true);
        if (paths is null)
        {
            // Running but not answering (busy, a version that speaks another protocol, blocked by
            // privilege): stop asking for a while instead of adding the timeout to every search.
            if (Interlocked.Increment(ref _failures) >= 2)
            {
                Interlocked.Exchange(ref _pausedUntilTicks, Environment.TickCount64 + (long)PauseAfterFailures.TotalMilliseconds);
                Log.Info("EverythingSearch: no usable reply twice; paused for 5 minutes");
            }
            return null;
        }
        Interlocked.Exchange(ref _failures, 0);
        Log.Info($"EverythingSearch: {paths.Count} file(s) in {clock.ElapsedMilliseconds} ms");
        return paths;
    }

    /// <summary>Sends one query and waits for its reply. Null when Everything didn't take it or didn't answer in time.</summary>
    private static byte[]? Exchange(IntPtr everything, string search, int limit, CancellationToken cancellationToken)
    {
        byte[]? reply = null;
        WndProc proc = (hwnd, message, wParam, lParam) =>
        {
            if (message != WM_COPYDATA) return DefWindowProcW(hwnd, message, wParam, lParam);
            var data = Marshal.PtrToStructure<COPYDATASTRUCT>(lParam);
            if (data.dwData != ReplyMessage || data.cbData is < ListHeaderSize or > MaxReplyBytes || data.lpData == IntPtr.Zero)
                return IntPtr.Zero;
            var bytes = new byte[data.cbData];
            Marshal.Copy(data.lpData, bytes, 0, bytes.Length);
            reply = bytes;
            return new IntPtr(1);
        };

        var window = IntPtr.Zero;
        var buffer = IntPtr.Zero;
        try
        {
            window = CreateReplyWindow(proc);
            if (window == IntPtr.Zero) return null;

            // EVERYTHING_IPC_QUERYW: reply_hwnd, reply_copydata_message, search_flags, offset,
            // max_results (all 32-bit), then the search string as null-terminated UTF-16.
            var text = Encoding.Unicode.GetBytes(search + "\0");
            var query = new byte[QueryHeaderSize + text.Length];
            BitConverter.GetBytes(unchecked((uint)window.ToInt64())).CopyTo(query, 0);
            BitConverter.GetBytes((uint)ReplyMessage).CopyTo(query, 4);
            BitConverter.GetBytes(0u).CopyTo(query, 8);
            BitConverter.GetBytes(0u).CopyTo(query, 12);
            BitConverter.GetBytes((uint)Math.Clamp(limit, 1, 4096)).CopyTo(query, 16);
            text.CopyTo(query, QueryHeaderSize);

            buffer = Marshal.AllocHGlobal(query.Length);
            Marshal.Copy(query, 0, buffer, query.Length);
            var copy = new COPYDATASTRUCT { dwData = QueryMessage, cbData = query.Length, lpData = buffer };
            var timeoutMs = (uint)ReplyTimeout.TotalMilliseconds;
            if (SendMessageTimeoutW(everything, WM_COPYDATA, window, ref copy, SMTO_ABORTIFHUNG, timeoutMs, out var accepted) == IntPtr.Zero
                || accepted == IntPtr.Zero)
                return null;

            var clock = Stopwatch.StartNew();
            while (reply is null && clock.Elapsed < ReplyTimeout && !cancellationToken.IsCancellationRequested)
            {
                var remaining = (uint)Math.Max(1, (ReplyTimeout - clock.Elapsed).TotalMilliseconds);
                MsgWaitForMultipleObjects(0, IntPtr.Zero, false, Math.Min(remaining, 50), QS_ALLINPUT);
                // PeekMessage is what lets the sent WM_COPYDATA reach the window procedure.
                while (PeekMessageW(out var message, IntPtr.Zero, 0, 0, PM_REMOVE)) DispatchMessageW(ref message);
            }
            return reply;
        }
        finally
        {
            if (buffer != IntPtr.Zero) Marshal.FreeHGlobal(buffer);
            if (window != IntPtr.Zero) DestroyWindow(window);
            GC.KeepAlive(proc);
        }
    }

    /// <summary>
    /// Full paths from an <c>EVERYTHING_IPC_LISTW</c> reply: a 28-byte header (item count at 20),
    /// then 12-byte items (flags, file-name offset, path offset) whose offsets point at
    /// null-terminated UTF-16 strings inside the same block. Null when the block is malformed.
    /// </summary>
    internal static List<string>? ParseList(byte[] data, bool filesOnly)
    {
        if (data.Length < ListHeaderSize) return null;
        var count = BitConverter.ToUInt32(data, 20);
        if (count > (uint)((data.Length - ListHeaderSize) / ItemSize)) return null;

        var paths = new List<string>((int)count);
        for (var i = 0; i < count; i++)
        {
            var item = ListHeaderSize + i * ItemSize;
            var flags = BitConverter.ToUInt32(data, item);
            var name = ReadString(data, BitConverter.ToUInt32(data, item + 4));
            var folder = ReadString(data, BitConverter.ToUInt32(data, item + 8));
            if (name is null || folder is null) return null;
            if (filesOnly && (flags & (ItemIsFolder | ItemIsDrive)) != 0) continue;
            if (name.Length == 0) continue;
            paths.Add(folder.Length == 0 ? name : folder.TrimEnd('\\') + "\\" + name);
        }
        return paths;
    }

    private static string? ReadString(byte[] data, uint offset)
    {
        if (offset < ListHeaderSize || offset > data.Length - 2) return null;
        var end = (int)offset;
        while (end + 1 < data.Length && (data[end] != 0 || data[end + 1] != 0)) end += 2;
        if (end + 1 >= data.Length) return null;
        return Encoding.Unicode.GetString(data, (int)offset, end - (int)offset);
    }

    // ---- reply window -----------------------------------------------------------------------------

    private const string ReplyWindowClass = "GlanceEverythingReply";
    private static readonly object ClassLock = new();
    private static readonly WndProc DefaultProc = DefWindowProcW;
    private static bool _classRegistered;

    /// <summary>A message-only window whose messages go to <paramref name="proc"/>.</summary>
    private static IntPtr CreateReplyWindow(WndProc proc)
    {
        var instance = GetModuleHandleW(null);
        lock (ClassLock)
        {
            if (!_classRegistered)
            {
                var definition = new WNDCLASSEXW
                {
                    cbSize = (uint)Marshal.SizeOf<WNDCLASSEXW>(),
                    lpfnWndProc = Marshal.GetFunctionPointerForDelegate(DefaultProc),
                    hInstance = instance,
                    lpszClassName = ReplyWindowClass,
                };
                if (RegisterClassExW(ref definition) == 0) return IntPtr.Zero;
                _classRegistered = true;
            }
        }
        var window = CreateWindowExW(0, ReplyWindowClass, "", 0, 0, 0, 0, 0, new IntPtr(-3), IntPtr.Zero, instance, IntPtr.Zero);
        if (window != IntPtr.Zero) SetWindowLongPtrW(window, GWLP_WNDPROC, Marshal.GetFunctionPointerForDelegate(proc));
        return window;
    }

    private const int WM_COPYDATA = 0x004A;
    private const int GWLP_WNDPROC = -4;
    private const uint SMTO_ABORTIFHUNG = 0x0002;
    private const uint QS_ALLINPUT = 0x04FF;
    private const uint PM_REMOVE = 0x0001;

    private delegate IntPtr WndProc(IntPtr hwnd, uint message, IntPtr wParam, IntPtr lParam);

    [StructLayout(LayoutKind.Sequential)]
    private struct COPYDATASTRUCT
    {
        public IntPtr dwData;
        public int cbData;
        public IntPtr lpData;
    }

    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    private struct WNDCLASSEXW
    {
        public uint cbSize;
        public uint style;
        public IntPtr lpfnWndProc;
        public int cbClsExtra;
        public int cbWndExtra;
        public IntPtr hInstance;
        public IntPtr hIcon;
        public IntPtr hCursor;
        public IntPtr hbrBackground;
        public string? lpszMenuName;
        public string lpszClassName;
        public IntPtr hIconSm;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct MSG
    {
        public IntPtr hwnd;
        public uint message;
        public IntPtr wParam;
        public IntPtr lParam;
        public uint time;
        public int x;
        public int y;
    }

    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    private static extern IntPtr FindWindowW(string? className, string? windowName);

    [DllImport("user32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern ushort RegisterClassExW(ref WNDCLASSEXW definition);

    [DllImport("user32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern IntPtr CreateWindowExW(uint exStyle, string className, string windowName, uint style,
        int x, int y, int width, int height, IntPtr parent, IntPtr menu, IntPtr instance, IntPtr parameter);

    [DllImport("user32.dll")]
    private static extern bool DestroyWindow(IntPtr hwnd);

    [DllImport("user32.dll")]
    private static extern IntPtr DefWindowProcW(IntPtr hwnd, uint message, IntPtr wParam, IntPtr lParam);

    [DllImport("user32.dll")]
    private static extern IntPtr SetWindowLongPtrW(IntPtr hwnd, int index, IntPtr value);

    [DllImport("user32.dll")]
    private static extern IntPtr SendMessageTimeoutW(IntPtr hwnd, uint message, IntPtr wParam, ref COPYDATASTRUCT lParam,
        uint flags, uint timeoutMs, out IntPtr result);

    [DllImport("user32.dll")]
    private static extern uint MsgWaitForMultipleObjects(uint count, IntPtr handles, bool waitAll, uint milliseconds, uint wakeMask);

    [DllImport("user32.dll")]
    private static extern bool PeekMessageW(out MSG message, IntPtr hwnd, uint min, uint max, uint remove);

    [DllImport("user32.dll")]
    private static extern IntPtr DispatchMessageW(ref MSG message);

    [DllImport("kernel32.dll", CharSet = CharSet.Unicode)]
    private static extern IntPtr GetModuleHandleW(string? name);
}
