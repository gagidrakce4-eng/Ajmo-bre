# Skida SVE sto nije u kodu: videe/glasove/radne fajlove (grana "media", delovi od 95 MB) i referentne GitHub repoe.
#   powershell -ExecutionPolicy Bypass -File tools\get_all.ps1        (iz foldera projekta)
# Bezbedno ponovo pokretati. Treba: git, Windows 10+ (ima tar).
$ErrorActionPreference = 'Stop'
$Dest = Split-Path $PSScriptRoot -Parent
$Url = git -C $Dest remote get-url origin

Write-Host '1/2 Videi i radni fajlovi (grana media, ~3.5 GB)...'
$M = Join-Path $Dest '_media'
if (Test-Path (Join-Path $M '.git')) { git -C $M pull -q } else { git clone -q --depth 1 --single-branch --branch media $Url $M }
$want = (Get-Content (Join-Path $M 'SHA256.txt')).Trim()
$mark = Join-Path $M '.raspakovano'
if ((Test-Path (Join-Path $Dest 'slike_korisnika')) -and -not (Test-Path $mark)) { Set-Content $mark $want }  # vec raspakovano ranije
if ((Test-Path $mark) -and ((Get-Content $mark).Trim() -eq $want)) { Write-Host '  vec raspakovano, preskacem' } else {
$tar = Join-Path $M 'sve.tar'
$parts = Get-Content (Join-Path $M 'DELOVI.txt') | ForEach-Object { Join-Path $M $_ }
$out = [IO.File]::Create($tar)
foreach ($p in $parts) { $in = [IO.File]::OpenRead($p); $in.CopyTo($out); $in.Close() }
$out.Close()
$got = (Get-FileHash $tar -Algorithm SHA256).Hash.ToLower()
if ($got -ne $want) { throw "Kontrolni zbir se ne slaze ($got) - pokreni ponovo." }
tar -xf $tar -C $Dest   # out\, episodes\*\build, public\ant\..., radni\, slike_korisnika\
Remove-Item $tar; Set-Content $mark $want
}
Write-Host '  OK: out\ (svi videi), radni\ (isecci, CJ, analize), slike_korisnika\'

Write-Host '2/2 Referentni repoi (tools\gh_repos.txt -> ..\gh)...'
$G = Join-Path (Split-Path $Dest -Parent) 'gh'; New-Item -ItemType Directory -Force -Path $G | Out-Null
foreach ($r in Get-Content (Join-Path $Dest 'tools\gh_repos.txt')) {
    $r = $r.Trim(); if (-not $r -or $r.StartsWith('#')) { continue }
    $d = Join-Path $G ($r.Split('/')[1])
    if (-not (Test-Path $d)) { Write-Host "  $r"; git clone -q --depth 1 "https://github.com/$r" $d }
}
Write-Host 'Gotovo.'
