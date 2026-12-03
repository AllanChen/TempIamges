using System;
using System.IO;

namespace Glance.Setup.Engine
{
    public enum FailureKind
    {
        /// <summary>Not enough free space before copying (known numbers).</summary>
        NotEnoughSpace,
        /// <summary>The disk filled up while copying.</summary>
        DiskFull,
        /// <summary>Windows refused to write to the folder.</summary>
        AccessDenied,
        /// <summary>The chosen folder already holds other files.</summary>
        FolderNotEmpty,
        /// <summary>Not a usable folder path (no drive letter, a drive root, a file, too long).</summary>
        InvalidFolder,
        /// <summary>A file in the install folder is open in another program.</summary>
        FileInUse,
        /// <summary>The running Glance didn't quit (it may be asking to save edits).</summary>
        GlanceStillOpen,
        /// <summary>The installer package itself is damaged; retrying can't help.</summary>
        PackageDamaged,
        /// <summary>Anything else; the raw message goes into the details.</summary>
        Unknown,
    }

    /// <summary>What failed, why, and what the user can do. Text is composed by <see cref="SetupText"/>.</summary>
    public sealed class SetupFailure
    {
        public SetupFailure(FailureKind kind, string? folder = null, string? detail = null)
        {
            Kind = kind;
            Folder = folder;
            Detail = detail;
        }

        public FailureKind Kind { get; }
        public string? Folder { get; }
        /// <summary>Technical details for "Copy error details" (exception type and message).</summary>
        public string? Detail { get; }
        public string? Drive { get; set; }
        public long NeededBytes { get; set; }
        public long FreeBytes { get; set; }

        /// <summary>Retry can only help when something outside Setup can change (space, an open file, a running Glance).</summary>
        public bool CanRetry => Kind != FailureKind.PackageDamaged;

        /// <summary>A different folder can fix space, permission and folder problems.</summary>
        public bool OffersOtherFolder => Kind == FailureKind.NotEnoughSpace || Kind == FailureKind.DiskFull || Kind == FailureKind.AccessDenied
                                          || Kind == FailureKind.FolderNotEmpty || Kind == FailureKind.InvalidFolder;

        public bool OffersForceClose => Kind == FailureKind.GlanceStillOpen;

        /// <summary>Maps an exception from the copy / swap steps to a failure the user can act on.</summary>
        public static SetupFailure From(Exception exception, string folder)
        {
            if (exception is SetupFailureException known) return known.Failure;
            var detail = exception.GetType().Name + ": " + exception.Message;
            if (exception is InvalidDataException) return new SetupFailure(FailureKind.PackageDamaged, folder, detail);
            if (exception is UnauthorizedAccessException) return new SetupFailure(FailureKind.AccessDenied, folder, detail);
            if (exception is PathTooLongException || exception is NotSupportedException || exception is ArgumentException)
                return new SetupFailure(FailureKind.InvalidFolder, folder, detail);
            if (exception is IOException)
            {
                switch (exception.HResult & 0xFFFF)
                {
                    case 0x70: // ERROR_DISK_FULL
                    case 0x27: // ERROR_HANDLE_DISK_FULL
                        return new SetupFailure(FailureKind.DiskFull, folder, detail) { Drive = Path.GetPathRoot(folder) };
                    case 0x20: // ERROR_SHARING_VIOLATION
                    case 0x21: // ERROR_LOCK_VIOLATION
                        return new SetupFailure(FailureKind.FileInUse, folder, detail);
                    case 0x05: // ERROR_ACCESS_DENIED (directory moves report it as IOException)
                        return new SetupFailure(FailureKind.FileInUse, folder, detail);
                    case 0x0D: // ERROR_INVALID_DATA
                    case 0x17: // ERROR_CRC
                        return new SetupFailure(FailureKind.PackageDamaged, folder, detail);
                }
            }
            return new SetupFailure(FailureKind.Unknown, folder, detail);
        }
    }

    public sealed class SetupFailureException : Exception
    {
        public SetupFailureException(SetupFailure failure) : base(failure.Kind.ToString()) => Failure = failure;
        public SetupFailure Failure { get; }
    }
}
