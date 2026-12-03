<#
  Packages a Release build of Glance for Windows: a Setup.exe installer and a portable zip.

    powershell -ExecutionPolicy Bypass -File clients\GlanceWin\package.ps1 [-Version 0.1.0] [-NoSetup]

  Output in clients\GlanceWin\dist (self-contained x64; no .NET install needed):
    Glance-<version>-win-x64-Setup.exe   the custom installer (src\Glance.Setup, .NET Framework 4.8 which every
                                         Windows 10 2004+ / 11 PC has) with the app embedded
    Glance-<version>-win-x64.zip         portable copy
  The app folder inside Setup also gets uninstall.exe (the same Setup built without the app), which
  Settings > Apps runs to uninstall. Runs the tests first and stops if they fail.
#>
param(
    [string]$Version = "",
    [switch]$SkipTests,
    [switch]$NoSetup
)
$ErrorActionPreference = "Stop"
$root = $PSScriptRoot
if (-not $Version) {
    $Version = ([xml](Get-Content (Join-Path $root "Directory.Build.props"))).Project.PropertyGroup.Version
}
$name = "Glance-$Version-win-x64"
$dist = Join-Path $root "dist"
$out = Join-Path $dist $name
$zip = Join-Path $dist "$name.zip"
$setup = Join-Path $dist "$name-Setup.exe"

# Never delete a folder that a running Glance was started from (it would break that copy).
$running = Get-Process Glance -ErrorAction SilentlyContinue | Where-Object { $_.Path -and $_.Path.StartsWith($dist, [System.StringComparison]::OrdinalIgnoreCase) }
if ($running) { throw "Glance is running from $($running[0].Path). Quit it from the tray first, then package again." }

$setupProject = Join-Path $root "src\Glance.Setup\Glance.Setup.csproj"
$setupBuild = Join-Path $dist ".setup-build"

if (-not $SkipTests) {
    Write-Host "Running tests..."
    dotnet test (Join-Path $root "tests\Glance.Tests\Glance.Tests.csproj") -c Release -nologo -v q
    if ($LASTEXITCODE -ne 0) { throw "Tests failed; nothing was packaged." }
}

if (Test-Path $out) { Remove-Item $out -Recurse -Force }
if (Test-Path $zip) { Remove-Item $zip -Force }
if (Test-Path $setup) { Remove-Item $setup -Force }

Write-Host "Publishing $name..."
dotnet publish (Join-Path $root "src\Glance.App\Glance.App.csproj") -c Release -r win-x64 --self-contained true `
    -p:Version=$Version -p:PublishReadyToRun=true -p:DebugType=none -p:GenerateDocumentationFile=false `
    -o $out -nologo -v q
if ($LASTEXITCODE -ne 0) { throw "Publish failed." }
if (-not (Test-Path (Join-Path $out "Glance.exe"))) { throw "Glance.exe is missing from the publish output." }

# The portable zip has no uninstaller: nothing registers it with Windows.
Compress-Archive -Path (Join-Path $out "*") -DestinationPath $zip -CompressionLevel Optimal

if (-not $NoSetup) {
    if (Test-Path $setupBuild) { Remove-Item $setupBuild -Recurse -Force }

    Write-Host "Building the uninstaller..."
    dotnet build $setupProject -c Release --no-incremental -p:Version=$Version -o (Join-Path $setupBuild "uninstaller") -nologo -v q
    if ($LASTEXITCODE -ne 0) { throw "The uninstaller build failed." }
    Copy-Item (Join-Path $setupBuild "uninstaller\GlanceSetup.exe") (Join-Path $out "uninstall.exe")

    Write-Host "Building Setup..."
    $payload = Join-Path $setupBuild "payload.zip"
    Compress-Archive -Path (Join-Path $out "*") -DestinationPath $payload -CompressionLevel Optimal
    Remove-Item (Join-Path $out "uninstall.exe")
    dotnet build $setupProject -c Release --no-incremental -p:Version=$Version "-p:PayloadZip=$payload" -o (Join-Path $setupBuild "setup") -nologo -v q
    if ($LASTEXITCODE -ne 0) { throw "The Setup build failed." }
    Copy-Item (Join-Path $setupBuild "setup\GlanceSetup.exe") $setup
    Remove-Item $setupBuild -Recurse -Force
    if (-not (Test-Path $setup)) { throw "The installer is missing: $setup" }
}

foreach ($file in @($setup, $zip)) {
    if (Test-Path $file) {
        $item = Get-Item $file
        $hash = (Get-FileHash $file -Algorithm SHA256).Hash.ToLowerInvariant()
        Write-Host ("Done: {0}  {1:N0} bytes  SHA-256 {2}" -f $item.FullName, $item.Length, $hash)
    }
}
