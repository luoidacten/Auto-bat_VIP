# dọn những Chrome ẩn và máy chủ thử do các công cụ trong thư mục này bật mà còn sót (hồ sơ tạm hs_*), không đụng Chrome của người dùng
$ErrorActionPreference = 'SilentlyContinue'
Get-CimInstance Win32_Process | Where-Object { ($_.Name -eq 'chrome.exe' -and $_.CommandLine -match 'tools\\may\\hs_') -or ($_.Name -match 'python' -and $_.CommandLine -match 'server\.py (5|6)\d{4}$') } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }
Start-Sleep 1; Get-ChildItem -Path $PSScriptRoot -Directory hs_* | Remove-Item -Recurse -Force; exit 0
