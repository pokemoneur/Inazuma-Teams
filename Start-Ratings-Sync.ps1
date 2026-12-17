param(
  [string]$CsvPath = (Join-Path $PSScriptRoot 'Inazuma_Teams_All_Player_Ratings.tsv')
)

$nodeScript = Join-Path $PSScriptRoot 'local-ratings-sync.js'
if (-not (Test-Path -LiteralPath $nodeScript)) {
  Write-Error "Could not find local-ratings-sync.js beside this script."
  exit 1
}
if (-not (Test-Path -LiteralPath $CsvPath -PathType Leaf)) {
  Write-Error "Could not find the ratings sheet at '$CsvPath'. Use -CsvPath to choose another CSV or TSV file."
  Write-Host 'Example: .\Start-Ratings-Sync.ps1 -CsvPath "C:\path\Inazuma_Teams_All_Player_Ratings.tsv"'
  exit 1
}

node $nodeScript --csv $CsvPath
