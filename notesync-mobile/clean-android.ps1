# Clean Android build script
$ErrorActionPreference = "Stop"

Write-Host "Cleaning Android build..." -ForegroundColor Cyan

# Stop Gradle daemons
Write-Host "Stopping Gradle daemons..." -ForegroundColor Yellow
cd android
.\gradlew.bat --stop 2>$null
cd ..

# Remove build artifacts
Write-Host "Removing build folders..." -ForegroundColor Yellow
Remove-Item -Recurse -Force "android\.gradle" -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force "android\app\build" -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force "android\app\.cxx" -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force "android\build" -ErrorAction SilentlyContinue

# Clean node_modules if requested
if ($args -contains "--full") {
    Write-Host "Removing node_modules..." -ForegroundColor Yellow
    Remove-Item -Recurse -Force "node_modules" -ErrorAction SilentlyContinue
    Write-Host "Run 'npm install' after this." -ForegroundColor Green
}

Write-Host "Clean complete!" -ForegroundColor Green
