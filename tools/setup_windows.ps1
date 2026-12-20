# Ajmo-bre: one-time setup on the user's Windows PC (NVIDIA).
# Put this file in a folder (a01_zvuk.zip is no longer needed: it comes with get_all.ps1) (e.g. Downloads), then in PowerShell, in that folder:
#   powershell -ExecutionPolicy Bypass -File .\setup_windows.ps1
# Project ends up in $HOME\Ajmo-bre. Safe to run again.
param([switch]$Mravi)   # -Mravi = i snimci/zvuk za kanal o mravima (podrazumevano NE)
$ErrorActionPreference = 'Stop'
$Here = $PSScriptRoot
$Dest = Join-Path $HOME 'Ajmo-bre'

Write-Host '1/6 Programs (winget)...'
foreach ($id in 'Git.Git', 'OpenJS.NodeJS.LTS', 'Python.Python.3.12', 'Gyan.FFmpeg') {
    winget install -e --id $id --accept-source-agreements --accept-package-agreements --silent
    # winget returns non-zero when the package is already installed; that is fine
}
$env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User')

Write-Host '2/6 Project from GitHub...'
if (Test-Path (Join-Path $Dest '.git')) { git -C $Dest pull } else { git clone https://github.com/gagidrakce4-eng/Ajmo-bre.git $Dest }

Write-Host '2b/6 Videi, radni fajlovi i referentni repoi (tools/get_all.ps1, ~3.5 GB)...'
& (Join-Path $Dest 'tools\get_all.ps1')

if ($Mravi) {
Write-Host '3/6 Footage from archive.org (tools/ant_media.txt, ~3 GB, CC / public domain)...'
foreach ($line in Get-Content (Join-Path $Dest 'tools\ant_media.txt')) {
    $rel, $url = $line.Split('|', 2); $out = Join-Path $Dest $rel
    if ((Test-Path $out) -and (Get-Item $out).Length -gt 0) { continue }
    New-Item -ItemType Directory -Force -Path (Split-Path $out) | Out-Null
    Write-Host "  $rel"; curl.exe -sSL --retry 3 -o $out $url
}

Write-Host '4/6 Voice + music (a01_zvuk.zip next to this script)...'
$zv = Join-Path $Here 'a01_zvuk.zip'
$a01 = Join-Path $Dest 'public\ant\a01'
if (-not (Test-Path $zv)) { $zv = Join-Path $Dest 'out\handoff\a01_zvuk.zip' }  # stigao preko get_all.ps1
if (Test-Path $zv) {
    New-Item -ItemType Directory -Force -Path $a01 | Out-Null
    Expand-Archive -Path $zv -DestinationPath $a01 -Force
    Get-ChildItem $a01 -Filter '*.flac' | ForEach-Object { ffmpeg -v error -y -i $_.FullName ($_.FullName -replace '\.flac$', '.wav'); Remove-Item $_.FullName }
} else { Write-Warning "a01_zvuk.zip not found in $Here (only needed to re-render episode 1)." }

} else { Write-Host '3-4/6 Mravi preskoceni (pokreni sa -Mravi ako zatrebaju).' }

Write-Host '5/6 Node + Python packages...'
Push-Location $Dest
npm ci
python -m pip install --upgrade pip
python -m pip install faster-whisper pyloudnorm numpy pillow librosa soundfile
Pop-Location

Write-Host '6/6 GPU check...'
$nv = ffmpeg -hide_banner -encoders 2>$null | Select-String 'h264_nvenc'
if ($nv) { Write-Host '  NVENC OK (NVIDIA encoder available)' } else { Write-Warning '  h264_nvenc not found: update the NVIDIA driver.' }
Write-Host "Done. Project: $Dest  ->  open this folder in Claude (desktop app, Code) and paste the prompt from docs/colony_underfoot/HANDOFF.md"
