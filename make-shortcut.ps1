$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$desktop = [Environment]::GetFolderPath('Desktop')
$shell = New-Object -ComObject WScript.Shell

# Mo ung dung (chay ngam, khong hien terminal)
$lnk = Join-Path $desktop 'Luyen tu vung JLPT N2.lnk'
$s = $shell.CreateShortcut($lnk)
$s.TargetPath = Join-Path $env:SystemRoot 'System32\wscript.exe'
$s.Arguments = '"' + (Join-Path $root 'Mo-ung-dung-an.vbs') + '"'
$s.WorkingDirectory = $root
$s.WindowStyle = 7
$s.IconLocation = "$env:SystemRoot\System32\shell32.dll,13"
$s.Description = 'Mo ung dung luyen tu vung JLPT N2 (khong hien terminal)'
$s.Save()
Write-Output $lnk

# Dung ung dung
$stop = Join-Path $desktop 'Dung ung dung JLPT N2.lnk'
$t = $shell.CreateShortcut($stop)
$t.TargetPath = Join-Path $root 'Dung-ung-dung.bat'
$t.WorkingDirectory = $root
$t.WindowStyle = 7
$t.IconLocation = "$env:SystemRoot\System32\shell32.dll,27"
$t.Description = 'Dung ung dung luyen tu vung JLPT N2'
$t.Save()
Write-Output $stop
