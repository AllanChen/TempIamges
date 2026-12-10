using Glance.Core;
using Glance.Core.Settings;
using Xunit;

namespace Glance.Tests;

public sealed class ClientEnvironmentTests
{
    [Fact]
    public void ReleaseIdentityIsPlainGlance()
    {
        // Only a Debug build of the app switches to "Glance Dev"; nothing else may change these.
        Assert.False(ClientEnvironment.IsDevelopmentApp);
        Assert.Equal("Glance", ClientEnvironment.AppName);
        Assert.Equal("Glance.App", ClientEnvironment.InstanceId);
        Assert.Equal(new Hotkey(HotkeyModifiers.Control | HotkeyModifiers.Shift, Hotkey.VkK), Hotkey.Default);
        Assert.Equal("Glance", Path.GetFileName(AppPaths.Default.DataDirectory));
        Assert.Equal("Glance", Path.GetFileName(AppPaths.Default.CacheDirectory));
    }
}
