# PowerShell script to check and connect to Android emulator

Write-Host "Checking for connected Android devices/emulators..." -ForegroundColor Cyan

# Check if adb is available
$adbPath = Get-Command adb -ErrorAction SilentlyContinue
if (-not $adbPath) {
    Write-Host "ADB not found in PATH. Trying common Android SDK locations..." -ForegroundColor Yellow
    $commonPaths = @(
        "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe",
        "$env:USERPROFILE\AppData\Local\Android\Sdk\platform-tools\adb.exe",
        "C:\Users\$env:USERNAME\AppData\Local\Android\Sdk\platform-tools\adb.exe"
    )
    
    foreach ($path in $commonPaths) {
        if (Test-Path $path) {
            $env:Path += ";$(Split-Path $path)"
            Write-Host "Found ADB at: $path" -ForegroundColor Green
            break
        }
    }
}

# List connected devices
Write-Host ""
Write-Host "Connected devices:" -ForegroundColor Cyan
adb devices

Write-Host ""
Write-Host "If you see a device listed above, you can run:" -ForegroundColor Green
Write-Host "  npm run android:no-packager" -ForegroundColor Yellow
Write-Host ""
Write-Host "If no devices are shown, make sure:" -ForegroundColor Yellow
Write-Host "  1. Android Studio emulator is running" -ForegroundColor White
Write-Host "  2. The emulator is fully booted (wait for home screen)" -ForegroundColor White
Write-Host "  3. Try: adb kill-server && adb start-server" -ForegroundColor White
