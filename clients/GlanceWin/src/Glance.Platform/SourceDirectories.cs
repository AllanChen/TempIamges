using System.Runtime.InteropServices;
using System.Windows.Automation;
using System.Windows.Automation.Text;
using Glance.Core.Logging;
using Glance.Core.Search;

namespace Glance.Platform;

/// <summary>
/// The folders a selection most likely refers to — the Windows counterpart of the macOS
/// <c>contextDirectories</c> (window document / shell directories). Two sources, likeliest first:
/// <list type="number">
/// <item>the terminal's own text above the selection: its prompt or a directory-listing header
/// (<see cref="TerminalText"/>). This follows <c>cd</c> in PowerShell, whose process keeps the
/// working directory it started with;</item>
/// <item>the working directories of the processes running inside the foreground window
/// (shells, and what they started), newest first.</item>
/// </list>
/// Reads only; nothing is sent to the other app. Elevated and 32-bit processes are skipped.
/// </summary>
public static class SourceDirectories
{
    private const int MaxDirectories = 8;
    private const int MaxProcesses = 48;
    private const int TerminalLinesBack = 400;
    private const int MaxTerminalChars = 200_000;

    /// <summary>The foreground window at the moment the hotkey was pressed (cheap; call on the UI thread).</summary>
    public static IntPtr ForegroundWindow() => GetForegroundWindow();

    /// <summary>
    /// Existing folders for a selection made in <paramref name="window"/>. Runs on a background
    /// thread and gives up after <paramref name="timeout"/> (an empty list, never an error).
    /// </summary>
    public static async Task<IReadOnlyList<string>> ReadAsync(IntPtr window, string? selection, string home, TimeSpan timeout)
    {
        if (window == IntPtr.Zero) return [];
        var tcs = new TaskCompletionSource<IReadOnlyList<string>>(TaskCreationOptions.RunContinuationsAsynchronously);
        var thread = new Thread(() =>
        {
            try { tcs.TrySetResult(Read(window, selection, home)); }
            catch (Exception ex)
            {
                Log.Info($"SourceDirectories: unavailable: {ex.GetType().Name}");
                tcs.TrySetResult([]);
            }
        })
        { IsBackground = true, Name = "Glance source folders" };
        thread.Start();
        var finished = await Task.WhenAny(tcs.Task, Task.Delay(timeout));
        if (finished == tcs.Task) return await tcs.Task;
        Log.Info("SourceDirectories: timed out");
        return [];
    }

    private static IReadOnlyList<string> Read(IntPtr window, string? selection, string home)
    {
        GetWindowThreadProcessId(window, out var processId);
        if (processId == 0 || processId == (uint)Environment.ProcessId) return [];

        var result = new List<string>();
        var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        void Add(string? directory)
        {
            if (result.Count >= MaxDirectories || string.IsNullOrWhiteSpace(directory)) return;
            try
            {
                var full = Path.GetFullPath(directory).TrimEnd('\\');
                if (full.Length == 2) full += "\\";
                if (IsSystemFolder(full) || !Directory.Exists(full)) return;
                if (seen.Add(full)) result.Add(full);
            }
            catch (Exception ex) when (ex is ArgumentException or NotSupportedException or PathTooLongException or IOException or UnauthorizedAccessException)
            {
                // Not a usable path.
            }
        }

        var fromText = 0;
        if (TerminalTextNear(selection) is { } text)
        {
            foreach (var directory in TerminalText.Directories(text, selection, home)) Add(directory);
            fromText = result.Count;
        }
        foreach (var directory in WorkingDirectories((int)processId)) Add(directory);
        Log.Info($"SourceDirectories: {result.Count} folder(s) ({fromText} from terminal text)");
        return result;
    }

    // ---- terminal text ----------------------------------------------------------------------------

    /// <summary>
    /// The focused terminal's text from <see cref="TerminalLinesBack"/> lines above the selection
    /// (or the caret) through its end; null when the focused control isn't a terminal.
    /// </summary>
    private static string? TerminalTextNear(string? selection)
    {
        try
        {
            var focused = AutomationElement.FocusedElement;
            if (focused is null || focused.Current.ProcessId == Environment.ProcessId) return null;
            // Windows Terminal's control, and the classic console window.
            if (focused.Current.ClassName is not ("TermControl" or "ConsoleWindowClass")) return null;
            if (!focused.TryGetCurrentPattern(TextPattern.Pattern, out var pattern) || pattern is not TextPattern text) return null;

            var range = text.GetSelection().FirstOrDefault()?.Clone();
            if (range is not null)
            {
                range.MoveEndpointByUnit(TextPatternRangeEndpoint.Start, TextUnit.Line, -TerminalLinesBack);
                var near = range.GetText(MaxTerminalChars);
                if (!string.IsNullOrWhiteSpace(near)) return near;
            }
            // No selection range (it was copied already): what is on screen now.
            var visible = string.Join("\n", text.GetVisibleRanges().Select(r => r.GetText(MaxTerminalChars)));
            return string.IsNullOrWhiteSpace(visible) ? null : visible;
        }
        catch (Exception ex) when (ex is ElementNotAvailableException or InvalidOperationException
                                       or COMException or ArgumentException or NotSupportedException)
        {
            return null;
        }
    }

    // ---- working directories of the window's processes ------------------------------------------

    /// <summary>Working directories of the processes under <paramref name="processId"/> (and its own), newest process first.</summary>
    internal static IReadOnlyList<string> WorkingDirectories(int processId)
    {
        var parents = ProcessParents();
        if (parents.Count == 0) return [];

        // A console window belongs to its host; the shell is the host's parent.
        var roots = new List<int> { processId };
        if (parents.TryGetValue(processId, out var owner) && owner.Name is "conhost.exe" or "OpenConsole.exe" && owner.Parent != 0)
            roots.Add(owner.Parent);

        var children = parents.ToLookup(p => p.Value.Parent, p => p.Key);
        var family = new List<int>();
        var visited = new HashSet<int>();
        var queue = new Queue<int>(roots);
        while (queue.Count > 0 && family.Count < MaxProcesses)
        {
            var id = queue.Dequeue();
            if (id == 0 || id == Environment.ProcessId || !visited.Add(id)) continue;
            family.Add(id);
            foreach (var child in children[id]) queue.Enqueue(child);
        }

        var found = new List<(long Started, string Directory)>();
        foreach (var id in family)
        {
            if (parents.TryGetValue(id, out var info) && info.Name is "conhost.exe" or "OpenConsole.exe") continue;
            if (WorkingDirectory(id) is { } entry) found.Add(entry);
        }
        return found.OrderByDescending(f => f.Started).Select(f => f.Directory).Distinct(StringComparer.OrdinalIgnoreCase).ToList();
    }

    /// <summary>
    /// The working directory in another process's parameter block (64-bit processes of the same
    /// user and integrity level only), with the process start time.
    /// </summary>
    private static (long Started, string Directory)? WorkingDirectory(int processId)
    {
        var handle = OpenProcess(PROCESS_QUERY_INFORMATION | PROCESS_VM_READ, false, (uint)processId);
        if (handle == IntPtr.Zero) return null;
        try
        {
            if (!IsWow64Process(handle, out var is32Bit) || is32Bit) return null;
            var basic = new PROCESS_BASIC_INFORMATION();
            if (NtQueryInformationProcess(handle, 0, ref basic, Marshal.SizeOf<PROCESS_BASIC_INFORMATION>(), out _) != 0
                || basic.PebBaseAddress == IntPtr.Zero) return null;

            // PEB.ProcessParameters (+0x20) → RTL_USER_PROCESS_PARAMETERS.CurrentDirectory.DosPath
            // (UNICODE_STRING at +0x38: Length in bytes, then the buffer pointer at +0x40).
            if (ReadPointer(handle, basic.PebBaseAddress + 0x20) is not { } parameters || parameters == IntPtr.Zero) return null;
            if (ReadBytes(handle, parameters + 0x38, 2) is not { } lengthBytes) return null;
            var length = BitConverter.ToUInt16(lengthBytes, 0);
            if (length is 0 or > 1040 || length % 2 != 0) return null;
            if (ReadPointer(handle, parameters + 0x40) is not { } buffer || buffer == IntPtr.Zero) return null;
            if (ReadBytes(handle, buffer, length) is not { } text) return null;

            var directory = System.Text.Encoding.Unicode.GetString(text);
            GetProcessTimes(handle, out var created, out _, out _, out _);
            return (created, directory);
        }
        finally
        {
            CloseHandle(handle);
        }
    }

    private static IntPtr? ReadPointer(IntPtr process, IntPtr address) =>
        ReadBytes(process, address, IntPtr.Size) is { } bytes ? new IntPtr(BitConverter.ToInt64(bytes, 0)) : null;

    private static byte[]? ReadBytes(IntPtr process, IntPtr address, int count)
    {
        var buffer = new byte[count];
        return ReadProcessMemory(process, address, buffer, count, out var read) && (long)read == count ? buffer : null;
    }

    /// <summary>Process id → parent id and executable name, from a system snapshot.</summary>
    private static Dictionary<int, (int Parent, string Name)> ProcessParents()
    {
        var map = new Dictionary<int, (int, string)>();
        var snapshot = CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0);
        if (snapshot == IntPtr.Zero || snapshot == new IntPtr(-1)) return map;
        try
        {
            var entry = new PROCESSENTRY32W { dwSize = (uint)Marshal.SizeOf<PROCESSENTRY32W>() };
            if (!Process32FirstW(snapshot, ref entry)) return map;
            do
            {
                map[(int)entry.th32ProcessID] = ((int)entry.th32ParentProcessID, entry.szExeFile ?? "");
            }
            while (Process32NextW(snapshot, ref entry));
        }
        finally
        {
            CloseHandle(snapshot);
        }
        return map;
    }

    /// <summary>Windows' own folders are where services and helpers sit, not where a user's file is.</summary>
    private static bool IsSystemFolder(string directory)
    {
        var windows = Environment.GetFolderPath(Environment.SpecialFolder.Windows);
        foreach (var system in new[]
                 {
                     windows,
                     Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),
                     Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86),
                 })
        {
            if (system.Length > 0 && FileNameResolver.IsUnder(directory, system)) return true;
        }
        return false;
    }

    private const uint PROCESS_QUERY_INFORMATION = 0x0400, PROCESS_VM_READ = 0x0010;
    private const uint TH32CS_SNAPPROCESS = 0x00000002;

    [StructLayout(LayoutKind.Sequential)]
    private struct PROCESS_BASIC_INFORMATION
    {
        public IntPtr ExitStatus;
        public IntPtr PebBaseAddress;
        public IntPtr AffinityMask;
        public IntPtr BasePriority;
        public IntPtr UniqueProcessId;
        public IntPtr InheritedFromUniqueProcessId;
    }

    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    private struct PROCESSENTRY32W
    {
        public uint dwSize;
        public uint cntUsage;
        public uint th32ProcessID;
        public IntPtr th32DefaultHeapID;
        public uint th32ModuleID;
        public uint cntThreads;
        public uint th32ParentProcessID;
        public int pcPriClassBase;
        public uint dwFlags;
        [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 260)] public string szExeFile;
    }

    [DllImport("user32.dll")]
    private static extern IntPtr GetForegroundWindow();

    [DllImport("user32.dll")]
    private static extern uint GetWindowThreadProcessId(IntPtr hwnd, out uint processId);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern IntPtr OpenProcess(uint access, bool inherit, uint processId);

    [DllImport("kernel32.dll")]
    private static extern bool CloseHandle(IntPtr handle);

    [DllImport("kernel32.dll")]
    private static extern bool IsWow64Process(IntPtr process, out bool wow64);

    [DllImport("kernel32.dll")]
    private static extern bool ReadProcessMemory(IntPtr process, IntPtr address, [Out] byte[] buffer, int size, out IntPtr read);

    [DllImport("kernel32.dll")]
    private static extern bool GetProcessTimes(IntPtr process, out long created, out long exited, out long kernel, out long user);

    [DllImport("ntdll.dll")]
    private static extern int NtQueryInformationProcess(IntPtr process, int informationClass,
        ref PROCESS_BASIC_INFORMATION information, int length, out int returned);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern IntPtr CreateToolhelp32Snapshot(uint flags, uint processId);

    [DllImport("kernel32.dll", CharSet = CharSet.Unicode)]
    private static extern bool Process32FirstW(IntPtr snapshot, ref PROCESSENTRY32W entry);

    [DllImport("kernel32.dll", CharSet = CharSet.Unicode)]
    private static extern bool Process32NextW(IntPtr snapshot, ref PROCESSENTRY32W entry);
}
