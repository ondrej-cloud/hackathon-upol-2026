# Nainstaluje písmo SF Pro do Windows pro přihlášeného uživatele (bez práv správce), aby prezentace i aplikace běžely
# ve stejném písmu jako na Macu. Soubory písma v repu nejsou a být nesmí (licence Applu nedovoluje je šířit);
# stahují se z https://developer.apple.com/fonts/ a tenhle skript je jen zkopíruje a zapíše do Windows.
#
# Použití:   powershell -ExecutionPolicy Bypass -File sf-pro-windows.ps1 -Slozka "C:\cesta\ke\slozce\s\otf\a\ttf"
# Odebrání:  powershell -ExecutionPolicy Bypass -File sf-pro-windows.ps1 -Odebrat
# Po instalaci zavři a znovu otevři prohlížeč.
param([string]$Slozka = '', [switch]$Odebrat)

$cil = Join-Path $env:LOCALAPPDATA 'Microsoft\Windows\Fonts'
$reg = 'HKCU:\Software\Microsoft\Windows NT\CurrentVersion\Fonts'
Add-Type -Namespace Pismo -Name Win -MemberDefinition @'
[DllImport("gdi32.dll", CharSet = CharSet.Unicode)] public static extern int AddFontResourceW(string cesta);
[DllImport("gdi32.dll", CharSet = CharSet.Unicode)] public static extern bool RemoveFontResourceW(string cesta);
[DllImport("user32.dll")] public static extern IntPtr SendMessageTimeout(IntPtr okno, uint zprava, IntPtr w, IntPtr l, uint priznaky, uint cas, out IntPtr vysledek);
'@
function Oznam { $v = [IntPtr]::Zero; [void][Pismo.Win]::SendMessageTimeout([IntPtr]0xffff, 0x001D, [IntPtr]::Zero, [IntPtr]::Zero, 2, 1000, [ref]$v) }

if ($Odebrat) {
  $n = 0
  if (Test-Path $reg) {
    (Get-ItemProperty $reg).PSObject.Properties | Where-Object { $_.Name -like 'SF Pro*' } | ForEach-Object {
      [void][Pismo.Win]::RemoveFontResourceW($_.Value)
      Remove-ItemProperty -Path $reg -Name $_.Name -Force
      if (Test-Path $_.Value) { Remove-Item $_.Value -Force -ErrorAction SilentlyContinue }
      $n++
    }
  }
  Oznam; "odebráno řezů: $n"; exit 0
}

if (-not $Slozka -or -not (Test-Path $Slozka)) { 'Chybí složka se soubory písma (-Slozka).'; exit 1 }
$soubory = Get-ChildItem -Path $Slozka -File | Where-Object { $_.Name -like 'SF-Pro*' -and $_.Extension -match '^\.(otf|ttf)$' }
if (-not $soubory) { "Ve složce $Slozka nejsou soubory SF-Pro*.otf ani .ttf."; exit 1 }
New-Item -ItemType Directory -Force -Path $cil | Out-Null
if (-not (Test-Path $reg)) { New-Item -Path $reg -Force | Out-Null }
$n = 0
foreach ($f in $soubory) {
  $kam = Join-Path $cil $f.Name
  Copy-Item $f.FullName $kam -Force
  $druh = if ($f.Extension -eq '.ttf') { 'TrueType' } else { 'OpenType' }
  $jmeno = ($f.BaseName -replace '-', ' ') + " ($druh)"
  New-ItemProperty -Path $reg -Name $jmeno -Value $kam -PropertyType String -Force | Out-Null
  [void][Pismo.Win]::AddFontResourceW($kam)
  $n++
}
Oznam
"nainstalováno řezů: $n do $cil"
