using System;
using System.IO;

namespace Glance.Setup.Engine
{
    /// <summary>Names, folders and registry keys shared by install, update and uninstall.</summary>
    public static class SetupConstants
    {
        /// <summary>Kept forever: Apps &amp; features and upgrades find the install by it (same id the Inno Setup build used).</summary>
        public const string AppId = "{BA00FBA3-5C6C-4E65-9910-C090952D44EB}";
        public const string UninstallKey = @"Software\Microsoft\Windows\CurrentVersion\Uninstall\" + AppId;
        /// <summary>Inno Setup's key for the same AppId; an earlier Setup.exe may have written it.</summary>
        public const string LegacyInnoUninstallKey = UninstallKey + "_is1";

        public const string RunKey = @"Software\Microsoft\Windows\CurrentVersion\Run";
        public const string StartupApprovedKey = @"Software\Microsoft\Windows\CurrentVersion\Explorer\StartupApproved\Run";
        public const string RunValueName = "Glance";

        public const string ExeName = "Glance.exe";
        public const string UninstallerName = "uninstall.exe";
        public const string ShortcutName = "Glance.lnk";
        public const string Publisher = "Glance";
        public const string WebsiteUrl = "https://glancepreview.com/";
        public const string DownloadUrl = "https://glancepreview.com/install/";

        /// <summary>The running app's single-instance pipe: <c>Glance.App.&lt;user&gt;</c> (Glance.Platform.SingleInstance).</summary>
        public static string AppPipeName => "Glance.App." + Environment.UserName;

        /// <summary>Extra room on top of the app's size: staging, the old copy during an update, file-system overhead.</summary>
        public const long SpaceMarginBytes = 32L * 1024 * 1024;

        public static string DefaultInstallDir =>
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Programs", "Glance");

        /// <summary>Registry keys the app creates for Explorer "Open with Glance" and glance:// links: (key to delete, its command key).</summary>
        public static readonly string[][] AppOwnedKeys =
        {
            new[] { @"Software\Classes\SystemFileAssociations\image\shell\Glance", @"Software\Classes\SystemFileAssociations\image\shell\Glance\command" },
            new[] { @"Software\Classes\SystemFileAssociations\video\shell\Glance", @"Software\Classes\SystemFileAssociations\video\shell\Glance\command" },
            new[] { @"Software\Classes\Applications\Glance.exe", @"Software\Classes\Applications\Glance.exe\shell\open\command" },
            new[] { @"Software\Classes\glance", @"Software\Classes\glance\shell\open\command" },
        };
    }
}
