$ErrorActionPreference = "Stop"

Write-Host "Configuring environment for React Native Android..." -ForegroundColor Cyan

# Prefer JDK 17 to avoid Gradle/AGP issues with JDK 22+
$jdk17 = "C:\Program Files\Java\jdk-17"
$studioJbr = "C:\Program Files\Android\Android Studio\jbr"

if (Test-Path "$jdk17\bin\java.exe") {
  $env:JAVA_HOME = $jdk17
  $env:Path = "$env:JAVA_HOME\bin;$env:Path"
  Write-Host "JAVA_HOME set to JDK 17: $jdk17" -ForegroundColor Green
} elseif (Test-Path "$studioJbr\bin\java.exe") {
  $env:JAVA_HOME = $studioJbr
  $env:Path = "$env:JAVA_HOME\bin;$env:Path"
  Write-Host "JAVA_HOME set to Android Studio JBR (Java 17): $studioJbr" -ForegroundColor Green
} else {
  Write-Host "Java 17 not found at:" -ForegroundColor Yellow
  Write-Host " - $jdk17" -ForegroundColor Yellow
  Write-Host " - $studioJbr" -ForegroundColor Yellow
  Write-Host "Install JDK 17 and set JAVA_HOME, then re-run." -ForegroundColor Yellow
}

# Ensure adb is available (platform-tools)
$platformTools = "$env:LOCALAPPDATA\Android\Sdk\platform-tools"
if (Test-Path "$platformTools\adb.exe") {
  $env:Path = "$platformTools;$env:Path"
  Write-Host "Added platform-tools to PATH: $platformTools" -ForegroundColor Green
} else {
  Write-Host "platform-tools not found at: $platformTools" -ForegroundColor Yellow
  Write-Host "Open Android Studio -> SDK Manager -> install Android SDK Platform-Tools." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Connected devices/emulators:" -ForegroundColor Cyan
adb devices

# Use short Gradle home to avoid "Could not move temporary workspace" on Windows
$gradleHome = "C:\gcache"
if (-not (Test-Path $gradleHome)) { New-Item -ItemType Directory -Path $gradleHome -Force | Out-Null }
$env:GRADLE_USER_HOME = $gradleHome
Write-Host "GRADLE_USER_HOME=$env:GRADLE_USER_HOME" -ForegroundColor Green

Write-Host ""
Write-Host "Running: react-native run-android --no-packager" -ForegroundColor Cyan
npx react-native run-android --no-packager

