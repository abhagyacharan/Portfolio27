# Puts a "Portfolio Studio" shortcut on the desktop: `pnpm studio:shortcut`.
$desktop = [Environment]::GetFolderPath('Desktop')
$shortcut = (New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path $desktop 'Portfolio Studio.lnk'))
$shortcut.TargetPath = Join-Path $PSScriptRoot 'studio.cmd'
$shortcut.WorkingDirectory = Split-Path $PSScriptRoot
$shortcut.WindowStyle = 7
$shortcut.IconLocation = "$env:SystemRoot\System32\imageres.dll,67"
$shortcut.Description = 'Add and edit the rides and trips on the portfolio'
$shortcut.Save()
Write-Output "Done: $desktop\Portfolio Studio.lnk"
