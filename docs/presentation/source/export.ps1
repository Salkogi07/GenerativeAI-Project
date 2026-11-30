# PowerPoint로 build_deck.js가 만든 pptx(build/)를 제출용 PDF(docs/presentation/)로 내보내요.
# PngDir을 주면 쪽별 PNG도 남겨요(확인용). 실행: powershell -File export.ps1   (Windows + PowerPoint 필요)
# Windows PowerShell 5.1은 BOM 없는 스크립트의 한글을 깨뜨려서, 파일 이름을 직접 쓰지 않고 build/의 pptx 이름을 따라가요.
param([string]$PngDir)
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$pptx = (Get-ChildItem (Join-Path $here 'build') -Filter '*.pptx' | Select-Object -First 1).FullName
$pdf = Join-Path (Split-Path -Parent $here) ([IO.Path]::GetFileNameWithoutExtension($pptx) + '.pdf')
$pp = New-Object -ComObject PowerPoint.Application
$d = $pp.Presentations.Open($pptx, $true, $false, $false)
$d.SaveAs($pdf, 32)
if ($PngDir) { New-Item -ItemType Directory -Force $PngDir | Out-Null; Get-ChildItem $PngDir -Filter 's*.png' | Remove-Item; $i = 1; foreach ($sl in $d.Slides) { $sl.Export((Join-Path $PngDir ("s{0:D2}.png" -f $i)), 'PNG', 1600, 900); $i++ } }
$d.Close(); $pp.Quit()
Write-Output "pdf: $pdf"
