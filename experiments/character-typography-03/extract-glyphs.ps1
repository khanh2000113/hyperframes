param(
  [string]$FontPath = 'C:/Github/MOTION_GRAPHIC_V3/pilot-01/assets/fonts/be-vietnam-pro-900.ttf',
  [string]$OutputPath = "$PSScriptRoot/glyph-outlines.json"
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName PresentationCore
$font = [System.Windows.Media.GlyphTypeface]::new([uri]([IO.Path]::GetFullPath($FontPath)))
$result = [ordered]@{}
foreach ($letter in ('BCHIKNOPRSTUWY'.ToCharArray() + 'D'.ToCharArray())) {
  $id = $font.CharacterToGlyphMap[[int]$letter]
  $outline = $font.GetGlyphOutline($id, 1000, 1000)
  $bounds = $outline.Bounds
  $contours = [Collections.Generic.List[object]]::new()
  $geometry = $outline.GetFlattenedPathGeometry(0.65, [System.Windows.Media.ToleranceType]::Absolute)
  foreach ($figure in $geometry.Figures) {
    $points = [Collections.Generic.List[object]]::new()
    $all = @($figure.StartPoint) + @($figure.Segments | ForEach-Object { $_.Points })
    foreach ($point in $all) {
      $points.Add(@([math]::Round(($point.X - $bounds.X) / $bounds.Width, 5),
                    [math]::Round(($point.Y - $bounds.Y) / $bounds.Height, 5)))
    }
    $contours.Add($points.ToArray())
  }
  $result[[string]$letter] = @{ width = $bounds.Width; height = $bounds.Height; contours = $contours.ToArray() }
}
$result | ConvertTo-Json -Depth 12 -Compress | Set-Content -LiteralPath $OutputPath -Encoding utf8

