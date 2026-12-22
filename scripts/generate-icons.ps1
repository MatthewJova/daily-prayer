Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $PSScriptRoot
$logoPath = Join-Path (Join-Path $root 'public') 'logo.png'
$outDir = Join-Path $root 'public'

if (-not (Test-Path $logoPath)) {
  throw "Logo tidak ditemukan: $logoPath"
}

New-Item -ItemType Directory -Force -Path $outDir | Out-Null

function Save-Resized(
  [System.Drawing.Image]$source,
  [int]$size,
  [string]$path,
  [double]$safeScale = 1.0
) {
  $bitmap = New-Object System.Drawing.Bitmap($size, $size)
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality

  if ($safeScale -lt 1.0) {
    # Isi latar memakai warna pojok logo agar maskable menyatu dengan desain.
    $background = $source.GetPixel(0, 0)
    $graphics.Clear($background)
    $padding = [int][Math]::Round($size * (1.0 - $safeScale) / 2.0)
    $target = $size - (2 * $padding)
    $graphics.DrawImage($source, $padding, $padding, $target, $target)
  } else {
    $graphics.DrawImage($source, 0, 0, $size, $size)
  }

  $graphics.Dispose()
  $bitmap.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $bitmap.Dispose()
}

$source = [System.Drawing.Image]::FromFile($logoPath)

try {
  Save-Resized $source 64 (Join-Path $outDir 'favicon.png')
  Save-Resized $source 192 (Join-Path $outDir 'icon-192.png')
  Save-Resized $source 512 (Join-Path $outDir 'icon-512.png')

  # Wordmark tetap dipakai, tetapi dikecilkan ke safe zone agar tidak terpotong
  # saat Android membentuk mask lingkaran / squircle.
  Save-Resized $source 512 (Join-Path $outDir 'icon-512-maskable.png') 0.82

  Write-Host 'Generated favicon + app icons from public/logo.png'
} finally {
  $source.Dispose()
}
