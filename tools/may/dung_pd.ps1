# tắt mọi lượt đo pd.py còn sót (kể cả Chrome ẩn con của nó) rồi dọn file tạm
$ErrorActionPreference = 'SilentlyContinue'
Get-CimInstance Win32_Process | Where-Object { $_.Name -match 'python' -and $_.CommandLine -match '\bpd\.py |lai\.py pd' } | ForEach-Object { cmd /c "taskkill /PID $($_.ProcessId) /T /F >nul 2>nul" }
Start-Sleep 1; Set-Location $PSScriptRoot; Get-ChildItem pd*_*.tmp.json | Remove-Item; Get-ChildItem -Directory hs_* | Remove-Item -Recurse -Force; exit 0
