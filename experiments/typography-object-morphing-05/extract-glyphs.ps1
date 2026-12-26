$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName PresentationCore
$fontPath = Join-Path $PSScriptRoot '../typography-transfer-02/public/be-vietnam-pro-900.ttf'
$font = [System.Windows.Media.GlyphTypeface]::new([uri]([IO.Path]::GetFullPath($fontPath)))
$result = [ordered]@{}
foreach ($letter in "ABCDEFGHIJKLMNOPQRSTUVWXYZ.'".ToCharArray()) {
  $id = $font.CharacterToGlyphMap[[int]$letter]
  $outline = $font.GetGlyphOutline($id,1000,1000)
  $bounds = $outline.Bounds
  $contours = [Collections.Generic.List[object]]::new()
  foreach ($figure in $outline.GetFlattenedPathGeometry(.55,[System.Windows.Media.ToleranceType]::Absolute).Figures) {
    $points = [Collections.Generic.List[object]]::new()
    foreach ($p in (@($figure.StartPoint) + @($figure.Segments | ForEach-Object { $_.Points }))) {
      $points.Add(@([math]::Round($p.X,3),[math]::Round($p.Y,3)))
    }
    $contours.Add($points.ToArray())
  }
  $result[[string]$letter] = @{width=$bounds.Width; minX=$bounds.X; advance=1000*$font.AdvanceWidths[$id]; contours=$contours.ToArray()}
}
$result | ConvertTo-Json -Depth 12 -Compress | Set-Content -LiteralPath (Join-Path $PSScriptRoot 'glyph-outlines.json') -Encoding utf8
