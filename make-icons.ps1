Add-Type -AssemblyName System.Drawing
Set-Location $PSScriptRoot
foreach ($s in 192, 512) {
  $b = New-Object System.Drawing.Bitmap($s, $s)
  $g = [System.Drawing.Graphics]::FromImage($b)
  $g.SmoothingMode = 'AntiAlias'
  $rect = New-Object System.Drawing.Rectangle(0, 0, $s, $s)
  $c1 = [System.Drawing.Color]::FromArgb(140, 109, 242)
  $c2 = [System.Drawing.Color]::FromArgb(79, 53, 201)
  $br = New-Object System.Drawing.Drawing2D.LinearGradientBrush($rect, $c1, $c2, 45.0)
  $g.FillRectangle($br, $rect)
  $pen = New-Object System.Drawing.Pen([System.Drawing.Color]::White, [single]($s * 0.06))
  foreach ($r in 0.30, 0.17) {
    $d = [single]($s * $r * 2); $o = [single](($s - $d) / 2)
    $g.DrawEllipse($pen, $o, $o, $d, $d)
  }
  $d = [single]($s * 0.14); $o = [single](($s - $d) / 2)
  $g.FillEllipse([System.Drawing.Brushes]::White, $o, $o, $d, $d)
  $b.Save((Join-Path $PSScriptRoot "icon-$s.png"), [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $b.Dispose()
}
