param(
    [string]$Device = "fenix847mm",
    [string]$Output = "bin\CodexFace.prg"
)

$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $PSScriptRoot
$RepoRoot = Split-Path -Parent $ProjectRoot
$KeyPath = Join-Path $ProjectRoot "developer_key.der"
$PemPath = Join-Path $ProjectRoot "developer_key.pem"
$OutputPath = Join-Path $ProjectRoot $Output
$CompilerScript = Join-Path $RepoRoot "tools\design\compile-design.js"

$BundledJavaPath = "C:\Program Files\Eclipse Adoptium\jdk-17.0.18.8-hotspot\bin"
if (!(Get-Command java -ErrorAction SilentlyContinue) -and (Test-Path -LiteralPath (Join-Path $BundledJavaPath "java.exe"))) {
    $env:PATH = "$BundledJavaPath;$env:PATH"
}

$node = Get-Command node -ErrorAction SilentlyContinue
if (!$node) {
    throw "node was not found. Install Node.js or add node.exe to PATH."
}

& $node.Source $CompilerScript

New-Item -ItemType Directory -Force -Path (Split-Path -Parent $OutputPath) | Out-Null

if (!(Test-Path -LiteralPath $KeyPath)) {
    $openssl = Get-Command openssl -ErrorAction SilentlyContinue
    if (!$openssl) {
        throw "developer_key.der is missing and openssl was not found. Install OpenSSL or generate a Garmin developer key."
    }

    & $openssl.Source genrsa -out $PemPath 4096
    & $openssl.Source pkcs8 -topk8 -inform PEM -outform DER -in $PemPath -out $KeyPath -nocrypt
}

$monkeyc = Get-Command monkeyc -ErrorAction SilentlyContinue
if (!$monkeyc) {
    $LocalMonkeyc = Join-Path $RepoRoot "tools\ciq-bin\monkeyc.cmd"
    if (Test-Path -LiteralPath $LocalMonkeyc) {
        $MonkeycPath = $LocalMonkeyc
    } else {
        throw "monkeyc was not found. Run Garmin SDK Manager and ensure tools\ciq-bin is available."
    }
} else {
    $MonkeycPath = $monkeyc.Source
}

& $MonkeycPath -f (Join-Path $ProjectRoot "monkey.jungle") -d $Device -o $OutputPath -y $KeyPath -w
