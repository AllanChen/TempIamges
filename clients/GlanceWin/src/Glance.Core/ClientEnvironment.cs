namespace Glance.Core;

/// <summary>
/// Which Glance this process is (macOS <c>ClientEnvironment</c>, ec38f5c). A development build
/// runs as <b>Glance Dev</b>, with its own data folders, single-instance name, autostart entry
/// and default hotkey, so it can run next to an installed Glance without taking over its
/// settings, sign-in, or the <c>glance://</c> links the website and the server send.
/// </summary>
public static class ClientEnvironment
{
    public static bool IsDevelopmentApp { get; private set; }

    /// <summary>Folder name under %APPDATA% / %LOCALAPPDATA%, and the name shown in the tray.</summary>
    public static string AppName => IsDevelopmentApp ? "Glance Dev" : "Glance";

    /// <summary>Single-instance mutex and pipe name.</summary>
    public static string InstanceId => IsDevelopmentApp ? "Glance.App.Dev" : "Glance.App";

    /// <summary>
    /// Switches this process to the development identity. Call first thing at startup, before
    /// <see cref="AppPaths.Default"/> or any setting is read.
    /// </summary>
    public static void UseDevelopmentIdentity() => IsDevelopmentApp = true;
}
