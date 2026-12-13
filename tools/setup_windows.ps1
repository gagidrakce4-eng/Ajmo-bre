# Ajmo-bre: one-time setup on the user's Windows PC (NVIDIA).
# Put this file and every ajmo-bre-media-XX.zip in ONE folder (e.g. Downloads), then in PowerShell, in that folder:
#   powershell -ExecutionPolicy Bypass -File .\setup_windows.ps1
# Project ends up in $HOME\Ajmo-bre. Safe to run again.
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

Write-Host '3/6 Media zips...'
$zips = Get-ChildItem -Path $Here -Filter 'ajmo-bre-media-*.zip'
if ($zips.Count -eq 0) { Write-Warning "No ajmo-bre-media-*.zip next to this script ($Here)." }
foreach ($z in $zips) { Write-Host "  $($z.Name)"; Expand-Archive -Path $z.FullName -DestinationPath $Dest -Force }

Write-Host '4/6 Re-joining split files (*.part01, *.part02...)...'
Get-ChildItem -Path (Join-Path $Dest 'public') -Recurse -Filter '*.part01' | ForEach-Object {
    $base = $_.FullName -replace '\.part01$', ''
    $parts = Get-ChildItem -Path $_.DirectoryName -Filter ((Split-Path $base -Leaf) + '.part*') | Sort-Object Name
    $out = [IO.File]::Create($base)
    foreach ($p in $parts) { $in = [IO.File]::OpenRead($p.FullName); $in.CopyTo($out); $in.Close() }
    $out.Close()
    $parts | Remove-Item
    Write-Host "  $base"
}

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
