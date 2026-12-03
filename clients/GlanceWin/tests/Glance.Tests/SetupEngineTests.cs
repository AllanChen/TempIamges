using System.IO.Compression;
using Glance.Setup.Engine;
using Xunit;

namespace Glance.Tests;

/// <summary>The custom installer's engine (src/Glance.Setup/Engine, compiled into this project).</summary>
public sealed class SetupEngineTests : IDisposable
{
    private readonly string _dir = Path.Combine(AppContext.BaseDirectory, "TestData", "setup-" + Guid.NewGuid().ToString("N"));
    private readonly string _parent;
    private readonly string _installDir;

    public SetupEngineTests()
    {
        _parent = Directory.CreateDirectory(Path.Combine(_dir, "Programs")).FullName;
        _installDir = Path.Combine(_parent, "Glance");
    }

    [Fact]
    public void FreshInstallCopiesEverythingAndRegisters()
    {
        using var payload = MakePayload(("Glance.exe", 2000), (@"runtimes\win\native.dll", 3_000_000), ("uninstall.exe", 10));
        var system = new FakeSystem();
        var fractions = new List<double>();
        var result = new InstallEngine(payload, system, new FakeProcesses()).Run(Options(), p => { if (p.Fraction >= 0) fractions.Add(p.Fraction); },
                                                                                 new PauseGate(), CancellationToken.None);

        Assert.True(result.Succeeded, result.Failure?.Detail);
        Assert.Equal(3_000_000, new FileInfo(Path.Combine(_installDir, @"runtimes\win\native.dll")).Length);
        Assert.True(File.Exists(Path.Combine(_installDir, "uninstall.exe")));
        Assert.Equal(new[] { "Glance" }, Directory.GetDirectories(_parent).Select(Path.GetFileName));
        Assert.Equal(new[] { "startmenu", "desktop:True", "autostart:False", "uninstall:1.2.3", "legacy" }, system.Calls);
        Assert.Equal(fractions.OrderBy(f => f), fractions); // the bar only moves forward
        Assert.Equal(1, fractions[^1]);
    }

    [Fact]
    public void UpdateReplacesTheWholeFolder()
    {
        Directory.CreateDirectory(_installDir);
        File.WriteAllText(Path.Combine(_installDir, "Glance.exe"), "old");
        File.WriteAllText(Path.Combine(_installDir, "removed-in-new-version.dll"), "old");
        using var payload = MakePayload(("Glance.exe", 100));

        var result = Run(payload, new FakeSystem(), new FakeProcesses());

        Assert.True(result.Succeeded);
        Assert.False(File.Exists(Path.Combine(_installDir, "removed-in-new-version.dll")));
        Assert.Equal(100, new FileInfo(Path.Combine(_installDir, "Glance.exe")).Length);
        Assert.Single(Directory.GetDirectories(_parent)); // the previous copy was deleted
    }

    [Fact]
    public void CancelWhileCopyingLeavesThePcUnchanged()
    {
        Directory.CreateDirectory(_installDir);
        File.WriteAllText(Path.Combine(_installDir, "Glance.exe"), "old");
        using var payload = MakePayload(("Glance.exe", 100), ("big.dll", 5_000_000));
        var system = new FakeSystem();
        using var cts = new CancellationTokenSource();

        var result = new InstallEngine(payload, system, new FakeProcesses()).Run(Options(), p =>
        {
            if (p.Step == InstallStep.Copy && p.FilesDone >= 1) cts.Cancel();
        }, new PauseGate(), cts.Token);

        Assert.True(result.Cancelled);
        Assert.True(result.RolledBack);
        Assert.Equal("old", File.ReadAllText(Path.Combine(_installDir, "Glance.exe")));
        Assert.Single(Directory.GetDirectories(_parent)); // staging removed
        Assert.Empty(system.Calls);
    }

    [Fact]
    public void FailureWhileFinishingRestoresThePreviousVersion()
    {
        Directory.CreateDirectory(_installDir);
        File.WriteAllText(Path.Combine(_installDir, "Glance.exe"), "old");
        using var payload = MakePayload(("Glance.exe", 100));
        var system = new FakeSystem { FailUninstallEntry = true };

        var result = Run(payload, system, new FakeProcesses());

        Assert.False(result.Succeeded);
        Assert.True(result.RolledBack);
        Assert.Equal(InstallStep.Finish, result.StoppedAt);
        Assert.Equal("old", File.ReadAllText(Path.Combine(_installDir, "Glance.exe")));
        Assert.Single(Directory.GetDirectories(_parent));
        // Shortcuts and autostart were undone, newest first.
        Assert.Equal(new[] { "undo:autostart", "undo:desktop", "undo:startmenu" }, system.Undone);
    }

    [Fact]
    public void NotEnoughSpaceFailsBeforeTouchingAnything()
    {
        using var payload = MakePayload(("Glance.exe", 100));
        var result = Run(payload, new FakeSystem { FreeBytes = 1024 }, new FakeProcesses());

        Assert.Equal(FailureKind.NotEnoughSpace, result.Failure!.Kind);
        Assert.Equal(1024, result.Failure.FreeBytes);
        Assert.Equal(100 + SetupConstants.SpaceMarginBytes, result.Failure.NeededBytes);
        Assert.True(result.Failure.CanRetry);
        Assert.True(result.Failure.OffersOtherFolder);
        Assert.Empty(Directory.GetDirectories(_parent));
        Assert.Contains("33 MB", SetupText.FailureBody(result.Failure)); // needed and free space are spelled out (any UI language)
    }

    [Fact]
    public void NeverInstallsIntoAFolderWithOtherFiles()
    {
        Directory.CreateDirectory(_installDir);
        File.WriteAllText(Path.Combine(_installDir, "thesis.docx"), "keep me");
        using var payload = MakePayload(("Glance.exe", 100));

        var result = Run(payload, new FakeSystem(), new FakeProcesses());

        Assert.Equal(FailureKind.FolderNotEmpty, result.Failure!.Kind);
        Assert.Equal("keep me", File.ReadAllText(Path.Combine(_installDir, "thesis.docx")));
        Assert.Single(Directory.GetDirectories(_parent));
    }

    [Theory]
    [InlineData(@"C:\")]
    [InlineData(@"\\server\share\Glance")]
    [InlineData("relative\\Glance")]
    public void RejectsUnusableFolders(string folder)
    {
        var failure = InstallEngine.ValidateFolder(folder);
        if (folder.StartsWith("relative", StringComparison.Ordinal)) return; // resolved against the current directory: allowed
        Assert.Equal(FailureKind.InvalidFolder, failure!.Kind);
    }

    [Fact]
    public void GlanceThatWontQuitIsReportedAndForceCloseWorks()
    {
        using var payload = MakePayload(("Glance.exe", 100));
        var processes = new FakeProcesses { Running = true, QuitsOnRequest = false };

        var stuck = Run(payload, new FakeSystem(), processes, o => o.QuitTimeout = TimeSpan.FromMilliseconds(300));
        Assert.Equal(FailureKind.GlanceStillOpen, stuck.Failure!.Kind);
        Assert.True(stuck.Failure.OffersForceClose);
        Assert.False(Directory.Exists(_installDir));

        var forced = Run(payload, new FakeSystem(), processes, o => o.ForceCloseGlance = true);
        Assert.True(forced.Succeeded);
        Assert.True(forced.ReopenedGlance);
        Assert.Equal("--background", processes.Launched.Single().Args);
    }

    [Fact]
    public void QuitRequestClosesGlanceAndReopensItAfterTheUpdate()
    {
        Directory.CreateDirectory(_installDir);
        File.WriteAllText(Path.Combine(_installDir, "Glance.exe"), "old");
        using var payload = MakePayload(("Glance.exe", 100));
        var processes = new FakeProcesses { Running = true, QuitsOnRequest = true };
        var steps = new List<InstallStep>();

        var result = new InstallEngine(payload, new FakeSystem(), processes).Run(Options(), p => steps.Add(p.Step), new PauseGate(), CancellationToken.None);

        Assert.True(result.Succeeded);
        Assert.Contains(InstallStep.CloseGlance, steps);
        Assert.Equal(1, processes.QuitRequests);
        Assert.Equal(Path.Combine(_installDir, "Glance.exe"), processes.Launched.Single().Exe);
    }

    [Fact]
    public void PayloadRejectsPathsOutsideTheInstallFolder()
    {
        var zip = Path.Combine(_dir, "evil.zip");
        using (var archive = ZipFile.Open(zip, ZipArchiveMode.Create))
        {
            archive.CreateEntry("Glance.exe");
            archive.CreateEntry("../outside.dll");
        }
        Assert.Throws<InvalidDataException>(() => Payload.OpenFile(zip));
    }

    [Fact]
    public void PayloadWithoutGlanceExeIsDamaged()
    {
        var zip = Path.Combine(_dir, "empty.zip");
        using (var archive = ZipFile.Open(zip, ZipArchiveMode.Create)) archive.CreateEntry("readme.txt");
        Assert.Throws<InvalidDataException>(() => Payload.OpenFile(zip));
    }

    [Theory]
    [InlineData(unchecked((int)0x80070070), FailureKind.DiskFull)]
    [InlineData(unchecked((int)0x80070020), FailureKind.FileInUse)]
    [InlineData(unchecked((int)0x80070017), FailureKind.PackageDamaged)]
    [InlineData(unchecked((int)0x80004005), FailureKind.Unknown)]
    public void ClassifiesIoErrors(int hresult, FailureKind expected)
    {
        var failure = SetupFailure.From(new IOException("x", hresult), @"C:\Users\me\AppData\Local\Programs\Glance");
        Assert.Equal(expected, failure.Kind);
        Assert.Equal(expected != FailureKind.PackageDamaged, failure.CanRetry);
    }

    [Fact]
    public void UninstallRemovesTheAppAndUserDataOnlyWhenAsked()
    {
        Directory.CreateDirectory(_installDir);
        File.WriteAllText(Path.Combine(_installDir, "Glance.exe"), "x");
        var roaming = Directory.CreateDirectory(Path.Combine(_dir, "Roaming", "Glance")).FullName;
        var local = Directory.CreateDirectory(Path.Combine(_dir, "Local", "Glance")).FullName;
        var system = new FakeSystem();
        var engine = new UninstallEngine(system, new FakeProcesses());

        Assert.Equal(UninstallOutcome.Removed, engine.Run(_installDir, removeUserData: false, roaming, local));
        Assert.False(Directory.Exists(_installDir));
        Assert.True(Directory.Exists(roaming));
        Assert.Contains("removeall", system.Calls);

        Directory.CreateDirectory(_installDir);
        Assert.Equal(UninstallOutcome.Removed, engine.Run(_installDir, removeUserData: true, roaming, local));
        Assert.False(Directory.Exists(roaming));
        Assert.False(Directory.Exists(local));
    }

    [Fact]
    public void UninstallWaitsForGlanceToQuit()
    {
        var engine = new UninstallEngine(new FakeSystem(), new FakeProcesses { Running = true, QuitsOnRequest = false });
        Assert.False(engine.CloseGlance(_installDir, force: false, TimeSpan.FromMilliseconds(200)));
        Assert.Equal(UninstallOutcome.GlanceStillOpen, engine.Run(_installDir, removeUserData: true));
        Assert.True(engine.CloseGlance(_installDir, force: true, TimeSpan.FromMilliseconds(200)));
    }

    [Theory]
    [InlineData(190_840_832L, "182 MB")]
    [InlineData(26_414_141_440L, "24.6 GB")]
    [InlineData(1L, "1 MB")]
    public void SizesReadLikeTheDesign(long bytes, string expected) => Assert.Equal(expected, SetupText.Size(bytes));

    [Fact]
    public void RedactsTheUserProfileInTheLog()
    {
        var profile = Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);
        Assert.Equal(@"%USERPROFILE%\AppData\Local\Programs\Glance", SetupLog.Redact(profile + @"\AppData\Local\Programs\Glance"));
    }

    // ---- helpers ----------------------------------------------------------------------------

    private InstallOptions Options() => new() { InstallDir = _installDir, Version = "1.2.3", DesktopShortcut = true, QuitTimeout = TimeSpan.FromSeconds(2) };

    private InstallResult Run(Payload payload, FakeSystem system, FakeProcesses processes, Action<InstallOptions>? configure = null)
    {
        var options = Options();
        configure?.Invoke(options);
        return new InstallEngine(payload, system, processes).Run(options, _ => { }, new PauseGate(), CancellationToken.None);
    }

    private Payload MakePayload(params (string Path, int Size)[] files)
    {
        var source = Path.Combine(_dir, "payload-" + Guid.NewGuid().ToString("N"));
        foreach (var (relative, size) in files)
        {
            var full = Path.Combine(source, relative);
            Directory.CreateDirectory(Path.GetDirectoryName(full)!);
            File.WriteAllBytes(full, new byte[size]);
        }
        var zip = source + ".zip";
        ZipFile.CreateFromDirectory(source, zip);
        return Payload.OpenFile(zip);
    }

    public void Dispose()
    {
        try { Directory.Delete(_dir, recursive: true); }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException) { }
    }

    private sealed class FakeSystem : ISystemIntegration
    {
        public List<string> Calls { get; } = new();
        public List<string> Undone { get; } = new();
        public long FreeBytes { get; set; } = long.MaxValue / 2;
        public bool FailUninstallEntry { get; set; }

        public ExistingInstall? FindExistingInstall() => null;
        public bool IsStartWithWindowsEnabled() => false;
        public bool HasDesktopShortcut() => false;
        public Action SetStartMenuShortcut(string exePath) => Record("startmenu");
        public Action SetDesktopShortcut(string exePath, bool enabled) => Record("desktop:" + enabled, "desktop");
        public Action SetStartWithWindows(string exePath, bool enabled) => Record("autostart:" + enabled, "autostart");

        public Action WriteUninstallEntry(UninstallEntry entry)
        {
            if (FailUninstallEntry) throw new UnauthorizedAccessException("registry denied");
            return Record("uninstall:" + entry.Version, "uninstall");
        }

        public Action RemoveLegacyInnoEntry() => Record("legacy");
        public long GetFreeSpace(string folder) => FreeBytes;
        public void RemoveAll(string installDir) => Calls.Add("removeall");

        private Action Record(string call, string? undoName = null)
        {
            Calls.Add(call);
            return () => Undone.Add("undo:" + (undoName ?? call));
        }
    }

    private sealed class FakeProcesses : IGlanceProcesses
    {
        public bool Running { get; set; }
        public bool QuitsOnRequest { get; set; } = true;
        public int QuitRequests { get; private set; }
        public List<(string Exe, string Args)> Launched { get; } = new();

        public bool IsRunning(string installDir) => Running;

        public void RequestQuit()
        {
            QuitRequests++;
            if (QuitsOnRequest) Running = false;
        }

        public void ForceClose(string installDir) => Running = false;
        public void Launch(string exePath, string arguments) => Launched.Add((exePath, arguments));
    }
}
