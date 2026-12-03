<#
  Rebuilds clients\GlanceWin\src\Glance.App\Assets\Glance.ico from the macOS app icon, so both clients
  share one source (clients\macos\Glance\Resources\Assets.xcassets\AppIcon.appiconset).

    powershell -ExecutionPolicy Bypass -File clients\GlanceWin\tools\make-icon.ps1

  The macOS art sits inside Apple's transparent icon margin. Windows icons fill their square,
  so the tile is cropped to its visible bounds (plus a small margin) before resizing. Every size
  is resampled from the 1024 px master and stored as PNG (Windows Vista and later read PNG frames).
#>
param(
    [string]$Source = "",
    [string]$Output = "",
    [double]$MarginPercent = 2.0
)
$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $PSScriptRoot
if (-not $Source) { $Source = Join-Path $root "..\macos\Glance\Resources\Assets.xcassets\AppIcon.appiconset\icon_512x512@2x.png" }
if (-not $Output) { $Output = Join-Path $root "src\Glance.App\Assets\Glance.ico" }
if (-not (Test-Path $Source)) { throw "Icon source not found: $Source" }

$master = [System.Drawing.Bitmap]::FromFile((Resolve-Path $Source))
try {
    # Visible bounds: pixels with alpha above a small threshold.
    $minX = $master.Width; $minY = $master.Height; $maxX = -1; $maxY = -1
    $rect = New-Object System.Drawing.Rectangle 0, 0, $master.Width, $master.Height
    $data = $master.LockBits($rect, [System.Drawing.Imaging.ImageLockMode]::ReadOnly, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $bytes = New-Object byte[] ($data.Stride * $master.Height)
    [System.Runtime.InteropServices.Marshal]::Copy($data.Scan0, $bytes, 0, $bytes.Length)
    $master.UnlockBits($data)
    for ($y = 0; $y -lt $master.Height; $y++) {
        $row = $y * $data.Stride
        for ($x = 0; $x -lt $master.Width; $x++) {
            if ($bytes[$row + $x * 4 + 3] -gt 8) {
                if ($x -lt $minX) { $minX = $x }; if ($x -gt $maxX) { $maxX = $x }
                if ($y -lt $minY) { $minY = $y }; if ($y -gt $maxY) { $maxY = $y }
            }
        }
    }
    if ($maxX -lt 0) { throw "The icon source is fully transparent." }
    $side = [Math]::Max($maxX - $minX + 1, $maxY - $minY + 1)
    $side = [int][Math]::Round($side * (1 + 2 * $MarginPercent / 100))
    $cx = ($minX + $maxX + 1) / 2.0; $cy = ($minY + $maxY + 1) / 2.0
    $crop = New-Object System.Drawing.RectangleF ([float]($cx - $side / 2.0)), ([float]($cy - $side / 2.0)), ([float]$side), ([float]$side)
    Write-Host ("Source {0}x{1}, visible {2}..{3} x {4}..{5}, crop {6} px square" -f $master.Width, $master.Height, $minX, $maxX, $minY, $maxY, $side)

    $sizes = 16, 20, 24, 32, 40, 48, 64, 128, 256
    $frames = @()
    foreach ($size in $sizes) {
        $bmp = New-Object System.Drawing.Bitmap $size, $size, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
        $g = [System.Drawing.Graphics]::FromImage($bmp)
        $g.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceCopy
        $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
        $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
        $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
        $attributes = New-Object System.Drawing.Imaging.ImageAttributes
        $attributes.SetWrapMode([System.Drawing.Drawing2D.WrapMode]::TileFlipXY) # no dark fringe at the edges
        $dest = New-Object System.Drawing.Rectangle 0, 0, $size, $size
        $g.DrawImage($master, $dest, $crop.X, $crop.Y, $crop.Width, $crop.Height, [System.Drawing.GraphicsUnit]::Pixel, $attributes)
        $g.Dispose()
        $ms = New-Object System.IO.MemoryStream
        $bmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
        $bmp.Dispose()
        $frames += , @($size, $ms.ToArray())
    }

    # ICO container: header, one 16-byte directory entry per frame, then the PNG payloads.
    $out = New-Object System.IO.MemoryStream
    $w = New-Object System.IO.BinaryWriter $out
    $w.Write([UInt16]0); $w.Write([UInt16]1); $w.Write([UInt16]$frames.Count)
    $offset = 6 + 16 * $frames.Count
    foreach ($f in $frames) {
        $dim = if ($f[0] -ge 256) { 0 } else { $f[0] }
        $w.Write([byte]$dim); $w.Write([byte]$dim); $w.Write([byte]0); $w.Write([byte]0)
        $w.Write([UInt16]1); $w.Write([UInt16]32)
        $w.Write([UInt32]$f[1].Length); $w.Write([UInt32]$offset)
        $offset += $f[1].Length
    }
    foreach ($f in $frames) { $w.Write([byte[]]$f[1]) }
    $w.Flush()
    [System.IO.File]::WriteAllBytes($Output, $out.ToArray())
    Write-Host ("Wrote {0} ({1:N0} bytes, sizes {2})" -f $Output, $out.Length, ($sizes -join ", "))
}
finally {
    $master.Dispose()
}
