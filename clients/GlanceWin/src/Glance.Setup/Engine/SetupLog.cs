using System;
using System.IO;

namespace Glance.Setup.Engine
{
    /// <summary>
    /// Plain-text log in %TEMP%\Glance-Setup.log for "Copy error details" and support. The user's
    /// profile path is shown as %USERPROFILE% (CLAUDE.md rule 25: no raw user paths in logs).
    /// </summary>
    public static class SetupLog
    {
        private static readonly object Gate = new object();

        public static string FilePath { get; } = Path.Combine(Path.GetTempPath(), "Glance-Setup.log");

        public static void Write(string message)
        {
            var line = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss.fff") + "  " + Redact(message) + Environment.NewLine;
            lock (Gate)
            {
                try { File.AppendAllText(FilePath, line); }
                catch (Exception ex) when (ex is IOException || ex is UnauthorizedAccessException) { }
            }
        }

        public static string Redact(string text)
        {
            var profile = Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);
            if (string.IsNullOrEmpty(profile)) return text;
            var index = text.IndexOf(profile, StringComparison.OrdinalIgnoreCase);
            while (index >= 0)
            {
                text = text.Substring(0, index) + "%USERPROFILE%" + text.Substring(index + profile.Length);
                index = text.IndexOf(profile, index + "%USERPROFILE%".Length, StringComparison.OrdinalIgnoreCase);
            }
            return text;
        }
    }
}
