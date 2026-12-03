using System;
using System.Collections.Generic;
using System.IO;
using System.IO.Compression;
using System.Linq;
using System.Reflection;
using System.Threading;

namespace Glance.Setup.Engine
{
    /// <summary>One file of the app to install.</summary>
    public sealed class PayloadFile
    {
        public PayloadFile(string relativePath, long length)
        {
            RelativePath = relativePath;
            Length = length;
        }

        /// <summary>Backslash-separated path inside the install folder.</summary>
        public string RelativePath { get; }
        public long Length { get; }
    }

    /// <summary>The app's files, read from the zip embedded in Setup (or a zip on disk for development and tests).</summary>
    public sealed class Payload : IDisposable
    {
        public const string ResourceName = "Glance.Setup.payload.zip";

        private readonly ZipArchive _zip;
        private readonly Dictionary<string, ZipArchiveEntry> _entries = new Dictionary<string, ZipArchiveEntry>(StringComparer.OrdinalIgnoreCase);

        private Payload(Stream stream)
        {
            _zip = new ZipArchive(stream, ZipArchiveMode.Read, leaveOpen: false);
            var files = new List<PayloadFile>();
            foreach (var entry in _zip.Entries)
            {
                if (entry.FullName.EndsWith("/", StringComparison.Ordinal) || entry.FullName.EndsWith("\\", StringComparison.Ordinal)) continue;
                var relative = entry.FullName.Replace('/', '\\');
                if (!IsSafeRelativePath(relative)) throw new InvalidDataException("The installer package contains an invalid path.");
                _entries[relative] = entry;
                files.Add(new PayloadFile(relative, entry.Length));
            }
            if (!_entries.ContainsKey(SetupConstants.ExeName)) throw new InvalidDataException("The installer package doesn't contain Glance.exe.");
            Files = files;
            TotalBytes = files.Sum(f => f.Length);
        }

        public IReadOnlyList<PayloadFile> Files { get; }
        public long TotalBytes { get; }

        /// <summary>The embedded payload, or null when this exe is the uninstaller (built without one).</summary>
        public static Payload? OpenEmbedded()
        {
            var stream = Assembly.GetExecutingAssembly().GetManifestResourceStream(ResourceName);
            return stream is null ? null : new Payload(stream);
        }

        public static Payload OpenFile(string zipPath) => new Payload(File.OpenRead(zipPath));

        /// <summary>Copies one file, checking for cancellation between 1 MB blocks so even large files stop promptly.</summary>
        public void Extract(PayloadFile file, string destination, Action<long> bytesCopied, CancellationToken cancellationToken)
        {
            Directory.CreateDirectory(Path.GetDirectoryName(destination)!);
            using (var source = _entries[file.RelativePath].Open())
            using (var target = new FileStream(destination, FileMode.CreateNew, FileAccess.Write, FileShare.None, 81920))
            {
                var buffer = new byte[1024 * 1024];
                int read;
                while ((read = source.Read(buffer, 0, buffer.Length)) > 0)
                {
                    cancellationToken.ThrowIfCancellationRequested();
                    target.Write(buffer, 0, read);
                    bytesCopied(read);
                }
            }
        }

        internal static bool IsSafeRelativePath(string relative)
        {
            if (relative.Length == 0 || Path.IsPathRooted(relative) || relative.IndexOf(':') >= 0) return false;
            return relative.Split('\\').All(part => part.Length > 0 && part != "." && part != "..");
        }

        public void Dispose() => _zip.Dispose();
    }
}
