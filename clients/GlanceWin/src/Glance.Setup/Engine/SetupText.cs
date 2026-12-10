using System;
using System.Globalization;

namespace Glance.Setup.Engine
{
    /// <summary>Setup's text in English and Simplified Chinese (the app's two languages), chosen from the Windows display language.</summary>
    public static class SetupText
    {
        public static bool Chinese { get; set; } =
            CultureInfo.CurrentUICulture.Name.StartsWith("zh", StringComparison.OrdinalIgnoreCase);

        private static string T(string en, string zh) => Chinese ? zh : en;

        // Window
        public static string WindowTitle => T("Glance Setup", "Glance 安装程序");

        // 01 Ready
        public static string TitleInstall(string v) => T("Install Glance " + v, "安装 Glance " + v);
        public static string TitleUpdate(string v) => T("Update Glance to " + v, "将 Glance 更新到 " + v);
        public static string TitleReinstall(string v) => T("Reinstall Glance " + v, "重新安装 Glance " + v);
        public static string SubtitleInstall => T("Select a path, image or link, then press Ctrl + Shift + K.", "选中路径、图片或链接，然后按 Ctrl + Shift + K。");
        public static string SubtitleKept => T("Your settings, history and sign-in are kept.", "你的设置、历史记录和登录信息都会保留。");
        public static string InstallTo => T("Install to", "安装位置");
        public static string Change => T("Change…", "更改…");
        public static string DesktopShortcut => T("Create a desktop shortcut", "创建桌面快捷方式");
        public static string StartWithWindows => T("Start Glance with Windows (stays in the notification area)", "随 Windows 启动 Glance（常驻通知区域）");
        public static string NoAdmin => T("Installs for you only. No administrator permission needed.", "仅为你安装，无需管理员权限。");
        public static string SpaceNote(string needed, string free, string drive) => T("Needs " + needed + " · " + free + " free on " + drive, "需要 " + needed + " · " + drive + " 可用 " + free);
        public static string SpaceShort(string needed, string free, string drive) => T("Needs " + needed + " · only " + free + " free on " + drive, "需要 " + needed + " · " + drive + " 仅剩 " + free);
        public static string ChooseFolderPrompt => T("Choose where to install Glance. Setup puts it in a Glance folder inside the one you pick.", "选择 Glance 的安装位置。安装程序会在你选择的文件夹中创建 Glance 文件夹。");
        public static string Cancel => T("Cancel", "取消");
        public static string Install => T("Install", "安装");
        public static string Update => T("Update", "更新");
        public static string Reinstall => T("Reinstall", "重新安装");

        // 02 Installing / 03 Updating
        public static string TitleInstalling => T("Installing Glance…", "正在安装 Glance…");
        public static string TitleUpdating(string v) => T("Updating Glance to " + v, "正在将 Glance 更新到 " + v);
        public static string SubtitleInstalling => T("About a minute. You can keep working.", "大约需要一分钟，你可以继续工作。");
        public static string StepCheck => T("Check space and the install folder", "检查空间和安装位置");
        public static string StepCopy => T("Copy files", "复制文件");
        public static string StepFinish => T("Create shortcuts and finish", "创建快捷方式并完成");
        public static string ProgressCheck => T("Checking space", "正在检查空间");
        public static string ProgressClosing => T("Closing Glance", "正在关闭 Glance");
        public static string ProgressCopy => T("Copying files", "正在复制文件");
        public static string ProgressFinish => T("Creating shortcuts", "正在创建快捷方式");
        public static string ProgressUndo => T("Undoing changes", "正在撤销更改");
        public static string Paused(string step) => T(step + " — paused", step + "（已暂停）");
        public static string FilesDetail(int done, int total, string? file) =>
            T(done + " of " + total + " files", "第 " + done + " / " + total + " 个文件") + (string.IsNullOrEmpty(file) ? "" : " · " + file);
        public static string WaitingForQuit => T("Waiting for Glance to quit…", "正在等待 Glance 退出…");
        public static string CancelNote => T("Cancelling removes everything Setup added.", "取消会移除安装程序添加的所有内容。");
        public static string NoticeOpenTitle => T("Glance is open, so Setup is closing it", "Glance 正在运行，安装程序会先关闭它");
        public static string NoticeOpenBody => T("If it asks to save changes, answer it first. Glance reopens when the update is finished.",
                                                 "如果它询问是否保存更改，请先处理。更新完成后 Glance 会重新打开。");

        // 04 Cancel confirm
        public static string StopTitle => T("Stop installing Glance?", "停止安装 Glance？");
        public static string StopBody => T("Setup will remove the files it already copied. Nothing else on your PC changes, and you can run Setup again any time.",
                                           "安装程序会删除已复制的文件，电脑上的其他内容不会改变。你可以随时再次运行安装程序。");
        public static string StopBodyUpdate => T("Setup will remove the files it already copied and keep the Glance you have now. You can run Setup again any time.",
                                                 "安装程序会删除已复制的文件，并保留你现在的 Glance。你可以随时再次运行安装程序。");
        public static string StopAndUndo => T("Stop and undo", "停止并撤销");
        public static string KeepInstalling => T("Keep installing", "继续安装");

        // 05 Done
        public static string DoneTitle => T("Glance is ready", "Glance 已准备就绪");
        public static string DoneSubtitle(int seconds) => T("Installed in " + seconds + (seconds == 1 ? " second." : " seconds."), "用时 " + seconds + " 秒完成安装。");
        public static string DoneSubtitleUpdated(string v) => T("Updated to " + v + ".", "已更新到 " + v + "。");
        public static string DoneSubtitleReopened(string v) => T("Updated to " + v + ". Glance has been reopened.", "已更新到 " + v + "，Glance 已重新打开。");
        public static string TipTitle => T("Select anything, then press Ctrl + Shift + K", "选中任意内容，然后按 Ctrl + Shift + K");
        public static string TipBody => T("Glance previews the file, image or link right where you are.", "Glance 会就地预览文件、图片或链接。");
        public static string OpenNow => T("Open Glance now", "立即打开 Glance");
        public static string Finish => T("Finish", "完成");

        // 06 Failed
        public static string FailedTitleInstall => T("Glance wasn't installed", "Glance 未能安装");
        public static string FailedTitleUpdate => T("Glance wasn't updated", "Glance 未能更新");
        public static string NothingChanged => T("Nothing was changed on your PC.", "电脑上没有任何更改。");
        public static string KeptPrevious(string? v) => string.IsNullOrEmpty(v)
            ? T("The Glance you have is unchanged.", "你现有的 Glance 保持不变。")
            : T("Your Glance " + v + " is unchanged.", "你的 Glance " + v + " 保持不变。");
        public static string RollbackIncomplete => T("Setup couldn't undo every change. Copy the details for support.", "安装程序未能撤销所有更改，请复制错误详情联系支持。");
        public static string StoppedWhile(InstallStep step)
        {
            switch (step)
            {
                case InstallStep.Check: return T("Stopped while checking space", "在检查空间时停止");
                case InstallStep.CloseGlance: return T("Stopped while closing Glance", "在关闭 Glance 时停止");
                case InstallStep.Copy: return T("Stopped while copying files", "在复制文件时停止");
                default: return T("Stopped while creating shortcuts", "在创建快捷方式时停止");
            }
        }

        public static string FailureTitle(SetupFailure f)
        {
            switch (f.Kind)
            {
                case FailureKind.NotEnoughSpace: return T("Not enough disk space on " + f.Drive, f.Drive + " 磁盘空间不足");
                case FailureKind.DiskFull: return T("The drive " + (f.Drive ?? "").TrimEnd('\\') + " filled up", "磁盘 " + (f.Drive ?? "").TrimEnd('\\') + " 已满");
                case FailureKind.AccessDenied: return T("Setup can't write to this folder", "安装程序无法写入此文件夹");
                case FailureKind.FolderNotEmpty: return T("This folder already has other files", "此文件夹中已有其他文件");
                case FailureKind.InvalidFolder: return T("This folder can't be used", "无法使用此文件夹");
                case FailureKind.FileInUse: return T("A file in the Glance folder is in use", "Glance 文件夹中的文件正被使用");
                case FailureKind.GlanceStillOpen: return T("Glance didn't close", "Glance 没有关闭");
                case FailureKind.PackageDamaged: return T("This Setup file is damaged", "此安装文件已损坏");
                default: return T("Something went wrong", "安装时出现问题");
            }
        }

        public static string FailureBody(SetupFailure f)
        {
            var folder = f.Folder ?? "";
            switch (f.Kind)
            {
                case FailureKind.NotEnoughSpace:
                    return T("Glance needs " + Size(f.NeededBytes) + ", but only " + Size(f.FreeBytes) + " is free.\nFree up at least "
                             + Size(f.NeededBytes - f.FreeBytes) + ", or choose a folder on another drive, then select Retry.",
                             "Glance 需要 " + Size(f.NeededBytes) + "，但只有 " + Size(f.FreeBytes) + " 可用。\n请至少释放 "
                             + Size(f.NeededBytes - f.FreeBytes) + "，或选择其他磁盘上的文件夹，然后选择「重试」。");
                case FailureKind.DiskFull:
                    return T("The drive ran out of space while copying. Free up some space, or choose a folder on another drive, then select Retry.",
                             "复制时磁盘空间用完了。请释放一些空间，或选择其他磁盘上的文件夹，然后选择「重试」。");
                case FailureKind.AccessDenied:
                    return T("Windows didn't allow changes in " + folder + ".\nChoose a folder in your user profile, such as the default one, then select Retry.",
                             "Windows 不允许更改 " + folder + "。\n请选择你的用户文件夹中的位置（例如默认位置），然后选择「重试」。");
                case FailureKind.FolderNotEmpty:
                    return T(folder + " contains files that aren't Glance. To keep them safe, Setup won't install there. Choose an empty or new folder.",
                             folder + " 中有不属于 Glance 的文件。为保护这些文件，安装程序不会安装到这里。请选择一个空文件夹或新文件夹。");
                case FailureKind.InvalidFolder:
                    return T(folder + " isn't a folder Setup can install into. Choose a folder on a local drive, such as the default one.",
                             "安装程序无法安装到 " + folder + "。请选择本地磁盘上的文件夹，例如默认位置。");
                case FailureKind.FileInUse:
                    return T("Another program has a file in " + folder + " open (a File Explorer window, for example). Close it, then select Retry.",
                             "另一个程序打开了 " + folder + " 中的文件（例如文件资源管理器窗口）。请关闭它，然后选择「重试」。");
                case FailureKind.GlanceStillOpen:
                    return T("It may be asking to save changes. Answer it, or quit Glance from its icon in the notification area, then select Retry. Force close quits it without saving.",
                             "它可能在询问是否保存更改。请先处理，或从通知区域图标退出 Glance，然后选择「重试」。「强制关闭」会直接退出且不保存。");
                case FailureKind.PackageDamaged:
                    return T("Retrying won't help. Download Setup again from glancepreview.com/install and run the new copy.",
                             "重试无法解决此问题。请从 glancepreview.com/install 重新下载安装程序并运行新的副本。");
                default:
                    return T("The cause isn't known. Select Retry. If it happens again, copy the error details and send them to support@glancepreview.com.",
                             "原因未知。请选择「重试」。如果再次出现，请复制错误详情并发送到 support@glancepreview.com。");
            }
        }

        public static string Close => T("Close", "关闭");
        public static string ChooseFolder => T("Choose folder…", "选择文件夹…");
        public static string Retry => T("Retry", "重试");
        public static string ForceClose => T("Force close", "强制关闭");
        public static string OpenDownloadPage => T("Open download page", "打开下载页面");
        public static string CopyDetails => T("Copy error details", "复制错误详情");
        public static string Copied => T("Copied", "已复制");

        // Uninstall (native dialogs; no Figma frame)
        public static string UninstallConfirm => T("Uninstall Glance?\n\nGlance and its shortcuts will be removed from this PC.", "要卸载 Glance 吗？\n\nGlance 及其快捷方式将从此电脑中删除。");
        public static string RemoveUserData => T("Also delete your Glance settings, history and sign-in on this PC?\n\nChoose No to keep them for a later reinstall.",
                                                 "同时删除此电脑上的 Glance 设置、历史记录和登录信息吗？\n\n选择「否」可保留它们，便于以后重新安装。");
        public static string UninstallDone => T("Glance was removed from this PC.", "Glance 已从此电脑中删除。");
        public static string UninstallStillOpen => T("Glance is still open.\n\nIt may be asking to save changes. Answer it, or quit Glance from its icon in the notification area, then select Retry.\nSelect Cancel to keep Glance installed.",
                                                     "Glance 仍在运行。\n\n它可能在询问是否保存更改。请先处理，或从通知区域图标退出 Glance，然后选择「重试」。\n选择「取消」将保留 Glance。");
        public static string UninstallFailed(string detail) => T("Glance couldn't be fully removed.\n\n" + detail + "\n\nClose any program that uses the Glance folder, then uninstall again from Settings ▸ Apps.",
                                                                  "Glance 未能完全删除。\n\n" + detail + "\n\n请关闭正在使用 Glance 文件夹的程序，然后从「设置 ▸ 应用」再次卸载。");
        public static string NotInstalled => T("Glance isn't installed on this PC, so there is nothing to uninstall.", "此电脑上没有安装 Glance，无需卸载。");
        public static string NoPayload => T("This copy of Setup doesn't contain Glance.\n\nDownload Glance Setup from glancepreview.com/install.", "此安装程序中不包含 Glance。\n\n请从 glancepreview.com/install 下载 Glance 安装程序。");
        public static string OsTooOld => T("Glance needs Windows 10 version 2004 or later, or Windows 11.\n\nUpdate Windows, then run Setup again.", "Glance 需要 Windows 10 2004 或更高版本，或 Windows 11。\n\n请更新 Windows 后再次运行安装程序。");
        public static string Unexpected(string detail) => T("Setup stopped unexpectedly.\n\n" + detail + "\n\nRun Setup again; it cleans up anything a stopped Setup left behind. If it happens again, send this message to support@glancepreview.com.",
                                                             "安装程序意外停止。\n\n" + detail + "\n\n请再次运行安装程序，它会清理中断时留下的内容。如果再次出现，请将此信息发送到 support@glancepreview.com。");

        /// <summary>"182 MB", "24.6 GB".</summary>
        public static string Size(long bytes)
        {
            if (bytes < 0) bytes = 0;
            const double mb = 1024d * 1024, gb = mb * 1024;
            return bytes >= gb ? (bytes / gb).ToString("0.0", CultureInfo.InvariantCulture) + " GB"
                               : Math.Max(1, Math.Ceiling(bytes / mb)).ToString("0", CultureInfo.InvariantCulture) + " MB";
        }
    }
}
