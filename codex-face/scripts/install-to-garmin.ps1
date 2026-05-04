param(
    [string]$Prg = "bin\CodexFace.prg",
    [string]$PortableDeviceName = "tactix 8 - 51mm"
)

$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $PSScriptRoot
$PrgPath = Join-Path $ProjectRoot $Prg

if (!(Test-Path -LiteralPath $PrgPath)) {
    throw "PRG file not found: $PrgPath"
}

$garminDrives = Get-CimInstance Win32_LogicalDisk |
    Where-Object {
        $_.DriveType -in 2, 3 -and
        (Test-Path -LiteralPath (Join-Path $_.DeviceID "GARMIN\GarminDevice.xml"))
    }

if (!$garminDrives) {
    $shell = New-Object -ComObject Shell.Application
    $computer = $shell.Namespace(17)
    $device = $computer.Items() | Where-Object {
        $_.Name -eq $PortableDeviceName -or $_.Name -match "Garmin|tactix|fenix|Forerunner|Venu|epix|Instinct|Descent"
    } | Select-Object -First 1

    if (!$device) {
        throw "No Garmin USB mass-storage drive or portable Garmin device was found."
    }

    $deviceFolder = $shell.Namespace($device)
    $storage = $deviceFolder.Items() | Where-Object { $_.Name -eq "Internal Storage" } | Select-Object -First 1
    if (!$storage) {
        throw "Garmin portable device was found, but Internal Storage was not accessible."
    }

    $storageFolder = $shell.Namespace($storage)
    $garminFolderItem = $storageFolder.Items() | Where-Object { $_.Name -eq "GARMIN" } | Select-Object -First 1
    if (!$garminFolderItem) {
        throw "Internal Storage is accessible, but GARMIN folder was not found."
    }

    $garminFolder = $shell.Namespace($garminFolderItem)
    $appsFolderItem = $garminFolder.Items() | Where-Object { $_.Name -ieq "Apps" -or $_.Name -ieq "APPS" } | Select-Object -First 1
    if (!$appsFolderItem) {
        throw "GARMIN folder is accessible, but Apps folder was not found."
    }

    $appsFolder = $shell.Namespace($appsFolderItem)
    $appsFolder.CopyHere($PrgPath, 1556)
    Start-Sleep -Seconds 3
    "Installed $PrgPath to $($device.Name)\Internal Storage\GARMIN\Apps"
    exit 0
}

$drive = $garminDrives | Select-Object -First 1
$appsPath = Join-Path $drive.DeviceID "GARMIN\APPS"
New-Item -ItemType Directory -Force -Path $appsPath | Out-Null
Copy-Item -LiteralPath $PrgPath -Destination (Join-Path $appsPath (Split-Path -Leaf $PrgPath)) -Force

"Installed $PrgPath to $appsPath"
