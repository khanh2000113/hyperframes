param(
  [string]$FontPath = (Join-Path $PSScriptRoot '../../typography-transfer-02/public/be-vietnam-pro-900.ttf'),
  [string]$Characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ.'",
  [string]$OutputPath = (Join-Path $PSScriptRoot 'validation/extracted-atlas.json'),
  [double]$Tolerance = .55
)
$ErrorActionPreference = 'Stop'
if ($Tolerance -le 0 -or [string]::IsNullOrWhiteSpace($Characters)) { throw 'Supply glyphs and a positive flattening tolerance.' }
Add-Type -AssemblyName PresentationCore
$font = [System.Windows.Media.GlyphTypeface]::new([uri](Resolve-Path -LiteralPath $FontPath).Path)
$result = [ordered]@{}
foreach ($letter in $Characters.ToCharArray()) {
  $key = [string]$letter
  if ($result.Contains($key)) { continue }
  if ([char]::IsSurrogate($letter) -or !$font.CharacterToGlyphMap.ContainsKey([int]$letter)) { throw "Font has no outline for $key" }
  $id = $font.CharacterToGlyphMap[[int]$letter]
  $outline = $font.GetGlyphOutline($id,1000,1000)
  if ($outline.Bounds.IsEmpty) { throw "Glyph $key has no drawable outline" }
  $contours = [Collections.Generic.List[object]]::new()
  foreach ($figure in $outline.GetFlattenedPathGeometry($Tolerance,[System.Windows.Media.ToleranceType]::Absolute).Figures) {
    $points = [Collections.Generic.List[object]]::new()
    foreach ($point in (@($figure.StartPoint) + @($figure.Segments | ForEach-Object { $_.Points }))) {
      $points.Add(@([math]::Round($point.X,3),[math]::Round($point.Y,3)))
    }
    $contours.Add($points.ToArray())
  }
  $result[$key] = [ordered]@{
    advance=1000*$font.AdvanceWidths[$id]
    contours=$contours.ToArray()
  }
}
$result | ConvertTo-Json -Depth 12 -Compress | Set-Content -LiteralPath $OutputPath -Encoding utf8
