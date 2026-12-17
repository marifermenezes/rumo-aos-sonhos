Add-Type -AssemblyName System.Drawing
Set-Location $PSScriptRoot
$bunny = [System.Drawing.Bitmap]::FromFile((Join-Path $PSScriptRoot "bunny.png"))
foreach ($s in 192, 512) {
  $b = New-Object System.Drawing.Bitmap($s, $s)
  $g = [System.Drawing.Graphics]::FromImage($b)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $rect = New-Object System.Drawing.Rectangle(0, 0, $s, $s)
  $c1 = [System.Drawing.Color]::FromArgb(255, 245, 248)
  $c2 = [System.Drawing.Color]::FromArgb(249, 208, 222)
  $br = New-Object System.Drawing.Drawing2D.LinearGradientBrush($rect, $c1, $c2, 135.0)
  $g.FillRectangle($br, $rect)
  $pad = [single]($s * 0.14)
  $inner = [single]($s - 2 * $pad)
  $g.DrawImage($bunny, $pad, $pad, $inner, $inner)
  $b.Save((Join-Path $PSScriptRoot "icon-$s.png"), [System.Drawing.Imaging.ImageFormat]::Png)
  $br.Dispose(); $g.Dispose(); $b.Dispose()
}
$bunny.Dispose()
