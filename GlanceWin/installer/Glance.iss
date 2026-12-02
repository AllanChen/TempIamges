; Glance for Windows installer (Inno Setup 6). Built by ..\package.ps1, which passes:
;   /DAppVersion=0.1.0  /DPublishDir=<publish folder>  /DOutputDir=<dist folder>
; Per-user install (no admin): %LOCALAPPDATA%\Programs\Glance. Settings, history and sign-in live in
; %APPDATA%\Glance and %LOCALAPPDATA%\Glance and survive upgrades; uninstall asks before deleting them.
; Keep the AppId forever: it is how upgrades and the uninstaller find this install.

#ifndef AppVersion
  #define AppVersion "0.1.0"
#endif
#ifndef PublishDir
  #define PublishDir "..\dist\Glance-" + AppVersion + "-win-x64"
#endif
#ifndef OutputDir
  #define OutputDir "..\dist"
#endif
#define ZhIsl AddBackslash(CompilerPath) + "Languages\ChineseSimplified.isl"

[Setup]
AppId={{BA00FBA3-5C6C-4E65-9910-C090952D44EB}
AppName=Glance
AppVersion={#AppVersion}
AppVerName=Glance {#AppVersion}
AppPublisher=Glance
AppPublisherURL=https://glancepreview.com/
AppSupportURL=mailto:support@glancepreview.com
AppUpdatesURL=https://glancepreview.com/install/
VersionInfoVersion={#AppVersion}
VersionInfoProductName=Glance
VersionInfoDescription=Glance Setup
PrivilegesRequired=lowest
DefaultDirName={autopf}\Glance
DisableProgramGroupPage=yes
DefaultGroupName=Glance
UsePreviousAppDir=yes
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0.19041
SetupIconFile=..\src\Glance.App\Assets\Glance.ico
UninstallDisplayIcon={app}\Glance.exe
UninstallDisplayName=Glance
WizardStyle=modern
Compression=lzma2/ultra64
SolidCompression=yes
LZMAUseSeparateProcess=yes
CloseApplications=yes
RestartApplications=no
OutputDir={#OutputDir}
OutputBaseFilename=Glance-{#AppVersion}-win-x64-Setup

[Languages]
Name: "en"; MessagesFile: "compiler:Default.isl"
#if FileExists(ZhIsl)
Name: "zh"; MessagesFile: "{#ZhIsl}"
#endif

[CustomMessages]
en.DesktopIcon=Create a desktop shortcut
en.StartWithWindows=Start Glance with Windows (stays in the notification area)
en.LaunchGlance=Open Glance now
en.RemoveUserData=Also delete your Glance settings, history and sign-in on this PC?%n%nChoose No to keep them for a later reinstall.
#if FileExists(ZhIsl)
zh.DesktopIcon=创建桌面快捷方式
zh.StartWithWindows=随 Windows 启动 Glance（常驻通知区域）
zh.LaunchGlance=立即打开 Glance
zh.RemoveUserData=同时删除此电脑上的 Glance 设置、历史记录和登录信息吗？%n%n选择“否”可保留它们，便于以后重新安装。
#endif

[Tasks]
Name: "desktopicon"; Description: "{cm:DesktopIcon}"
Name: "startup"; Description: "{cm:StartWithWindows}"; Flags: unchecked

[InstallDelete]
; Upgrades replace the whole app folder so files from an older version never mix with the new one.
Type: filesandordirs; Name: "{app}\*"; Check: IsGlanceFolder

[Files]
Source: "{#PublishDir}\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{autoprograms}\Glance"; Filename: "{app}\Glance.exe"
Name: "{autodesktop}\Glance"; Filename: "{app}\Glance.exe"; Tasks: desktopicon

[Registry]
; Same value the app writes from Preferences ▸ Start with Windows (Glance.Platform.Autostart).
Root: HKCU; Subkey: "Software\Microsoft\Windows\CurrentVersion\Run"; ValueType: string; ValueName: "Glance"; ValueData: """{app}\Glance.exe"" --background"; Tasks: startup

[Run]
Filename: "{app}\Glance.exe"; Description: "{cm:LaunchGlance}"; Flags: nowait postinstall skipifsilent

[UninstallRun]
; Quit the installed Glance (only the copy in {app}) so its files can be removed.
Filename: "powershell.exe"; Parameters: "-NoProfile -NonInteractive -Command ""Get-Process Glance -ErrorAction SilentlyContinue | Where-Object {{ $_.Path -like '{app}\*' } | Stop-Process -Force"""; Flags: runhidden waituntilterminated; RunOnceId: "StopGlance"

[Code]
function IsGlanceFolder: Boolean;
begin
  Result := FileExists(ExpandConstant('{app}\Glance.exe'));
end;

{ Deletes an HKCU key the app created, but only when its command points at this install. }
procedure DeleteKeyIfOurs(const Key, CommandKey: String);
var
  Command: String;
begin
  if RegQueryStringValue(HKCU, CommandKey, '', Command) and (Pos(Lowercase(ExpandConstant('{app}')), Lowercase(Command)) > 0) then
    RegDeleteKeyIncludingSubkeys(HKCU, Key);
end;

procedure CurUninstallStepChanged(CurUninstallStep: TUninstallStep);
var
  Command: String;
begin
  if CurUninstallStep = usUninstall then
  begin
    { Start with Windows, set by the installer or by Preferences. }
    if RegQueryStringValue(HKCU, 'Software\Microsoft\Windows\CurrentVersion\Run', 'Glance', Command) and
       (Pos(Lowercase(ExpandConstant('{app}')), Lowercase(Command)) > 0) then
    begin
      RegDeleteValue(HKCU, 'Software\Microsoft\Windows\CurrentVersion\Run', 'Glance');
      RegDeleteValue(HKCU, 'Software\Microsoft\Windows\CurrentVersion\Explorer\StartupApproved\Run', 'Glance');
    end;
    { File Explorer "Open with Glance" and the glance:// sign-in link (Glance.Platform.ExplorerIntegration / ProtocolRegistration). }
    DeleteKeyIfOurs('Software\Classes\SystemFileAssociations\image\shell\Glance', 'Software\Classes\SystemFileAssociations\image\shell\Glance\command');
    DeleteKeyIfOurs('Software\Classes\SystemFileAssociations\video\shell\Glance', 'Software\Classes\SystemFileAssociations\video\shell\Glance\command');
    DeleteKeyIfOurs('Software\Classes\Applications\Glance.exe', 'Software\Classes\Applications\Glance.exe\shell\open\command');
    DeleteKeyIfOurs('Software\Classes\glance', 'Software\Classes\glance\shell\open\command');
  end;
  if CurUninstallStep = usPostUninstall then
  begin
    if (not UninstallSilent) and (MsgBox(CustomMessage('RemoveUserData'), mbConfirmation, MB_YESNO or MB_DEFBUTTON2) = IDYES) then
    begin
      DelTree(ExpandConstant('{userappdata}\Glance'), True, True, True);
      DelTree(ExpandConstant('{localappdata}\Glance'), True, True, True);
    end;
  end;
end;
