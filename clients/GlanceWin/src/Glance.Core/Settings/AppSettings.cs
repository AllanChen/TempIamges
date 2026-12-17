using System.Text.Json.Serialization;

namespace Glance.Core.Settings;

/// <summary>Hotkey modifiers, values match Win32 <c>MOD_*</c> flags used by <c>RegisterHotKey</c>.</summary>
[Flags]
public enum HotkeyModifiers
{
    None = 0,
    Alt = 0x0001,
    Control = 0x0002,
    Shift = 0x0004,
    Win = 0x0008,
}

/// <param name="Modifiers">Required modifier keys.</param>
/// <param name="VirtualKey">Win32 virtual-key code of the non-modifier key (e.g. 0x51 = Q).</param>
public sealed record Hotkey(HotkeyModifiers Modifiers, int VirtualKey)
{
    public const int VkQ = 0x51;

    public const int VkK = 0x4B;

    /// <summary>
    /// Windows default: Ctrl+Shift+K (macOS uses Option+K; on Windows Alt+letter opens menus).
    /// RegisterHotKey has no left / right modifiers, so either Shift key works.
    /// A development build defaults to Ctrl+Alt+K, as on macOS, so it doesn't compete with an
    /// installed Glance for the same hotkey.
    /// </summary>
    public static Hotkey Default => ClientEnvironment.IsDevelopmentApp
        ? new(HotkeyModifiers.Control | HotkeyModifiers.Alt, VkK)
        : new(HotkeyModifiers.Control | HotkeyModifiers.Shift, VkK);

    [JsonIgnore]
    public bool IsValid => Modifiers != HotkeyModifiers.None && VirtualKey is > 0 and < 0xFF;

    /// <summary>Human-readable form, e.g. "Ctrl+Alt+Q".</summary>
    [JsonIgnore]
    public string DisplayText
    {
        get
        {
            var parts = new List<string>();
            if (Modifiers.HasFlag(HotkeyModifiers.Control)) parts.Add("Ctrl");
            if (Modifiers.HasFlag(HotkeyModifiers.Alt)) parts.Add("Alt");
            if (Modifiers.HasFlag(HotkeyModifiers.Shift)) parts.Add("Shift");
            if (Modifiers.HasFlag(HotkeyModifiers.Win)) parts.Add("Win");
            parts.Add(KeyName(VirtualKey));
            return string.Join("+", parts);
        }
    }

    public static string KeyName(int vk) => vk switch
    {
        >= 0x30 and <= 0x39 or >= 0x41 and <= 0x5A => ((char)vk).ToString(),
        >= 0x70 and <= 0x87 => $"F{vk - 0x6F}",
        0x20 => "Space",
        0x0D => "Enter",
        0x09 => "Tab",
        0xC0 => "`",
        0xBA => ";",
        0xBC => ",",
        0xBE => ".",
        0xBF => "/",
        _ => $"0x{vk:X2}",
    };
}

public enum AppLanguage
{
    [JsonStringEnumMemberName("en")] English,
    [JsonStringEnumMemberName("zh-Hans")] Chinese,
    /// <summary>Follow the Windows display language (see <see cref="AppSettings.LanguageFor"/>), re-read at every launch.</summary>
    [JsonStringEnumMemberName("system")] System,
}

/// <summary>
/// User preferences (port of macOS <c>Preferences</c>). Immutable; change with <c>with</c>
/// and save through <see cref="SettingsStore.Update"/>. There is no theme setting:
/// the Windows client is light-only.
/// </summary>
public sealed record AppSettings
{
    public string? LiveProject { get; init; }
    /// <summary>
    /// Peek (select text anywhere, press the hotkey). Opt-in on macOS only because it needs
    /// TCC permissions; Windows needs none, so it is on by default.
    /// </summary>
    public bool PeekEnabled { get; init; } = true;

    public Hotkey Hotkey { get; init; } = Hotkey.Default;

    /// <summary>Allow the Ctrl+C clipboard fallback when UI Automation finds no selection.</summary>
    public bool ReadClipboard { get; init; } = true;

    public bool LaunchAtLogin { get; init; }

    /// <summary>The chosen language; <see cref="AppLanguage.System"/> (the default) follows Windows.</summary>
    public AppLanguage Language { get; init; } = AppLanguage.System;

    /// <summary>One-time "make Glance the default image viewer?" offer was shown.</summary>
    public bool HasOfferedDefaultViewer { get; init; }

    public string? LoginUrl { get; init; }

    /// <summary>The first-run guide was shown and closed (macOS <c>permissionSetupDismissed</c>).</summary>
    public bool OnboardingShown { get; init; }

    /// <summary>Home window size the user chose (DIPs); restored when at least 900 × 580.</summary>
    public double? HomeWidth { get; init; }
    public double? HomeHeight { get; init; }

    /// <summary>The folder last opened from Home (its strip shows under the drop zone).</summary>
    public string? HomeLastFolder { get; init; }

    /// <summary>
    /// Defaults for a new install: the UI language follows the system language. Unlike macOS, which saves
    /// the language detected at first launch, the setting stays <see cref="AppLanguage.System"/> so a later
    /// change of the Windows display language is picked up at the next launch.
    /// </summary>
    public static AppSettings ForSystem() => new();

    /// <summary>The concrete UI language for <paramref name="language"/>, resolving <see cref="AppLanguage.System"/>.</summary>
    public static AppLanguage Resolve(AppLanguage language, string uiCultureName) =>
        language == AppLanguage.System ? LanguageFor(uiCultureName) : language;

    /// <summary>
    /// The UI language for a system language (macOS <c>SystemLanguage</c>: Simplified Chinese for zh /
    /// zh-Hans / zh-CN / zh-SG, English otherwise, including Traditional Chinese, which has no translation yet).
    /// </summary>
    public static AppLanguage LanguageFor(string cultureName)
    {
        var name = cultureName.Replace('_', '-').ToLowerInvariant();
        if (!name.StartsWith("zh", StringComparison.Ordinal)) return AppLanguage.English;
        if (name.Contains("hant") || name.EndsWith("-tw") || name.EndsWith("-hk") || name.EndsWith("-mo")) return AppLanguage.English;
        return AppLanguage.Chinese;
    }
}
