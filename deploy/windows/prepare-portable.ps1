param(
    # JDK 17 folder, used to build the backend and the bundled jre\. Empty = auto-detect.
    [string]$Jdk17Home = '',
    # Do not bundle Java (target PC must have Java 17 on PATH)
    [switch]$SkipJre,
    # Reuse the existing jar + frontend dist, do not rebuild
    [switch]$SkipBuild,
    [string]$NginxVersion = '1.26.2'
)

$ErrorActionPreference = 'Stop'

$root      = Split-Path -Parent (Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path))
$backend   = Join-Path $root 'backend'
$frontend  = Join-Path $root 'frontend'
$portable  = Join-Path $root 'deploy\windows\portable'
$outRoot   = Join-Path $root 'portable-package'
$appDir    = Join-Path $outRoot 'hsi-utilities'
$zipPath   = Join-Path $outRoot 'hsi-utilities.zip'

Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "  HSI Utilities - Prepare Portable (.bat) " -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

# ─── JDK 17 ───────────────────────────────────────────────────────────────────
if (-not $Jdk17Home) {
    $found = @(
        'C:\Program Files\Eclipse Adoptium\jdk-17*',
        'C:\Program Files\Java\jdk-17*',
        'C:\Program Files\Microsoft\jdk-17*'
    ) | ForEach-Object { Get-Item $_ -ErrorAction SilentlyContinue } |
        Where-Object { Test-Path "$($_.FullName)\jmods\java.base.jmod" } | Select-Object -First 1
    if ($found) { $Jdk17Home = $found.FullName }
}
if ($Jdk17Home) {
    Write-Host "JDK 17: $Jdk17Home" -ForegroundColor Gray
} elseif (-not $SkipJre) {
    throw "JDK 17 (with jmods\) not found. Use -Jdk17Home <path> or -SkipJre."
}

# ─── BUILD ────────────────────────────────────────────────────────────────────
if (-not $SkipBuild) {
    Write-Host "[1/5] Building backend..." -ForegroundColor Yellow
    $oldJavaHome = $env:JAVA_HOME
    if ($Jdk17Home) { $env:JAVA_HOME = $Jdk17Home }
    Push-Location $backend
    mvn clean package -DskipTests
    $mvnExit = $LASTEXITCODE
    Pop-Location
    $env:JAVA_HOME = $oldJavaHome
    if ($mvnExit -ne 0) { throw "Backend build failed" }

    Write-Host "[2/5] Building frontend..." -ForegroundColor Yellow
    Push-Location $frontend
    cmd /c npm install
    cmd /c npx ng build
    if ($LASTEXITCODE -ne 0) { Pop-Location; throw "Frontend build failed" }
    Pop-Location
} else {
    Write-Host "[1-2/5] Skip build (using existing output)" -ForegroundColor Gray
}

# ─── ASSEMBLE ─────────────────────────────────────────────────────────────────
Write-Host "[3/5] Assembling $appDir..." -ForegroundColor Yellow

if (Test-Path $outRoot) { Remove-Item -Recurse -Force $outRoot }
New-Item -ItemType Directory -Path $appDir, "$appDir\bin", "$appDir\logs" | Out-Null

Copy-Item (Join-Path $backend 'target\maintenance-system-0.0.1-SNAPSHOT.jar') "$appDir\app.jar"
Copy-Item (Join-Path $root 'deploy\ubuntu\env\hsi-utilities-backend.env') "$appDir\hsi-utilities-backend.env"

# .bat files must be CRLF regardless of this laptop's git settings
function Copy-Crlf($src, $dst) {
    $text = [System.IO.File]::ReadAllText($src) -replace "`r?`n", "`r`n"
    [System.IO.File]::WriteAllText($dst, $text, [System.Text.Encoding]::ASCII)
}
Get-ChildItem $portable -File -Filter *.bat | ForEach-Object { Copy-Crlf $_.FullName "$appDir\$($_.Name)" }
Copy-Crlf "$portable\bin\run-backend.bat" "$appDir\bin\run-backend.bat"
Copy-Crlf "$portable\README.txt" "$appDir\README.txt"

# ─── NGINX ────────────────────────────────────────────────────────────────────
Write-Host "[4/5] Adding nginx $NginxVersion..." -ForegroundColor Yellow

$nginxZip = Join-Path $env:TEMP "nginx-$NginxVersion.zip"
if (-not (Test-Path $nginxZip)) {
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    Invoke-WebRequest "https://nginx.org/download/nginx-$NginxVersion.zip" -OutFile $nginxZip
}
$nginxTmp = Join-Path $env:TEMP "hsi-nginx-extract"
if (Test-Path $nginxTmp) { Remove-Item -Recurse -Force $nginxTmp }
Expand-Archive $nginxZip $nginxTmp
Move-Item (Join-Path $nginxTmp "nginx-$NginxVersion") "$appDir\nginx"
Remove-Item -Recurse -Force $nginxTmp

# Frontend goes into nginx\html (Angular 17 outputs to browser\)
Remove-Item -Recurse -Force "$appDir\nginx\html\*"
$dist = Join-Path $frontend 'dist\hospital-maintenance-frontend'
if (Test-Path "$dist\browser") { $dist = "$dist\browser" }
Copy-Item -Recurse "$dist\*" "$appDir\nginx\html\"

# nginx cannot read a UTF-8 BOM
$conf = [System.IO.File]::ReadAllText("$portable\nginx.conf")
[System.IO.File]::WriteAllText("$appDir\nginx\conf\nginx.conf", $conf, [System.Text.UTF8Encoding]::new($false))

# ─── JRE ──────────────────────────────────────────────────────────────────────
if (-not $SkipJre) {
    Write-Host "[5/5] Building bundled Java 17 runtime (jre\)..." -ForegroundColor Yellow
    & "$Jdk17Home\bin\jlink.exe" --module-path "$Jdk17Home\jmods" --add-modules ALL-MODULE-PATH `
        --output "$appDir\jre" --strip-debug --no-header-files --no-man-pages --compress=2
    if ($LASTEXITCODE -ne 0) { throw "jlink failed" }
} else {
    Write-Host "[5/5] Skip JRE - target PC must have Java 17" -ForegroundColor Gray
}

# ─── ZIP ──────────────────────────────────────────────────────────────────────
Write-Host ""
Write-Host "Zipping..." -ForegroundColor Yellow
Compress-Archive -Path $appDir -DestinationPath $zipPath -CompressionLevel Optimal

$sizeMb = [math]::Round((Get-Item $zipPath).Length / 1MB, 1)
Write-Host ""
Write-Host "Done!" -ForegroundColor Green
Write-Host "  Folder : $appDir" -ForegroundColor White
Write-Host "  Zip    : $zipPath ($sizeMb MB)" -ForegroundColor White
Write-Host ""
Write-Host "Next: copy the zip to the hospital PC and extract it so it becomes C:\hsi-utilities\," -ForegroundColor Yellow
Write-Host "check hsi-utilities-backend.env, run OPEN-FIREWALL.bat once, then START-HSI.bat." -ForegroundColor Yellow
Write-Host ""
