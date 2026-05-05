param(
    [string]$Device = "fenix847mm",
    [string]$Output = "bin\CodexFace.prg",
    [switch]$Template
)

$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $PSScriptRoot
$RepoRoot = Split-Path -Parent $ProjectRoot
$KeyPath = Join-Path $ProjectRoot "developer_key.der"
$PemPath = Join-Path $ProjectRoot "developer_key.pem"
$OutputPath = Join-Path $ProjectRoot $Output
$CompilerScript = Join-Path $RepoRoot "tools\design\compile-design.js"
$TemplateDesignPath = Join-Path $ProjectRoot "design\face-design.json"
$TemplateGeneratedPath = Join-Path $ProjectRoot "source\FaceDesign.mc"
$TemplateEnumMappingsPath = Join-Path $ProjectRoot "design\enum-mappings.json"
$LocalRoot = Join-Path $ProjectRoot "local"
$LocalDesignPath = Join-Path $LocalRoot "design\face-design.json"
$LocalGeneratedPath = Join-Path $LocalRoot "source\FaceDesign.mc"
$LocalEnumMappingsPath = Join-Path $LocalRoot "design\enum-mappings.json"
$LocalResourcesPath = Join-Path $LocalRoot "resources"

function Test-PathUnderRoot {
    param(
        [Parameter(Mandatory = $true)][string]$PathValue,
        [Parameter(Mandatory = $true)][string]$RootValue
    )

    $Separators = [char[]]@([System.IO.Path]::DirectorySeparatorChar, [System.IO.Path]::AltDirectorySeparatorChar)
    $fullPath = [System.IO.Path]::GetFullPath($PathValue).TrimEnd($Separators)
    $fullRoot = [System.IO.Path]::GetFullPath($RootValue).TrimEnd($Separators)
    return $fullPath.Equals($fullRoot, [System.StringComparison]::OrdinalIgnoreCase) -or $fullPath.StartsWith("$fullRoot$([System.IO.Path]::DirectorySeparatorChar)", [System.StringComparison]::OrdinalIgnoreCase)
}

function Escape-XmlAttribute {
    param([string]$Value)
    return [System.Security.SecurityElement]::Escape($Value)
}

function Merge-DrawablesXml {
    param(
        [Parameter(Mandatory = $true)][string]$TemplateXmlPath,
        [Parameter(Mandatory = $true)][string]$LocalXmlPath,
        [Parameter(Mandatory = $true)][string]$OutputXmlPath
    )

    $Entries = [ordered]@{}
    foreach ($XmlPath in @($TemplateXmlPath, $LocalXmlPath)) {
        if (!(Test-Path -LiteralPath $XmlPath)) {
            continue
        }
        [xml]$Xml = Get-Content -LiteralPath $XmlPath -Raw
        foreach ($Bitmap in @($Xml.drawables.bitmap)) {
            if (!$Bitmap.id -or !$Bitmap.filename) {
                continue
            }
            $Attrs = [ordered]@{
                id = [string]$Bitmap.id
                filename = [string]$Bitmap.filename
            }
            if ($Bitmap.dithering) {
                $Attrs.dithering = [string]$Bitmap.dithering
            }
            foreach ($Attr in $Bitmap.Attributes) {
                if ($Attrs.Contains($Attr.Name)) {
                    continue
                }
                $Attrs[$Attr.Name] = [string]$Attr.Value
            }
            $Entries[[string]$Bitmap.id] = $Attrs
        }
    }

    $Lines = New-Object System.Collections.Generic.List[string]
    $Lines.Add('<drawables xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="https://developer.garmin.com/downloads/connect-iq/resources.xsd">')
    foreach ($Entry in $Entries.Values) {
        $AttrText = ($Entry.GetEnumerator() | ForEach-Object { "$($_.Key)=""$(Escape-XmlAttribute $_.Value)""" }) -join " "
        $Lines.Add("    <bitmap $AttrText />")
    }
    $Lines.Add("</drawables>")
    [System.IO.File]::WriteAllText($OutputXmlPath, ($Lines -join "`n") + "`n", [System.Text.UTF8Encoding]::new($false))
}

$BundledJavaPath = "C:\Program Files\Eclipse Adoptium\jdk-17.0.18.8-hotspot\bin"
if (!(Get-Command java -ErrorAction SilentlyContinue) -and (Test-Path -LiteralPath (Join-Path $BundledJavaPath "java.exe"))) {
    $env:PATH = "$BundledJavaPath;$env:PATH"
}

$node = Get-Command node -ErrorAction SilentlyContinue
if (!$node) {
    throw "node was not found. Install Node.js or add node.exe to PATH."
}

$UseLocalDesign = (!$Template -and ((Test-Path -LiteralPath $LocalDesignPath) -or (Test-Path -LiteralPath $LocalEnumMappingsPath) -or (Test-Path -LiteralPath $LocalResourcesPath)))
$JunglePath = Join-Path $ProjectRoot "monkey.jungle"

if ($UseLocalDesign) {
    New-Item -ItemType Directory -Force -Path (Split-Path -Parent $LocalGeneratedPath) | Out-Null
    $SourceDesignPath = if (Test-Path -LiteralPath $LocalDesignPath) { $LocalDesignPath } else { $TemplateDesignPath }
    $EnumMappingsPath = if (Test-Path -LiteralPath $LocalEnumMappingsPath) { $LocalEnumMappingsPath } else { $TemplateEnumMappingsPath }
    & $node.Source $CompilerScript --design $SourceDesignPath --out $LocalGeneratedPath --enum-mappings $EnumMappingsPath

    $BuildRoot = Join-Path $LocalRoot "build"
    if (!(Test-PathUnderRoot -PathValue $BuildRoot -RootValue $LocalRoot)) {
        throw "Refusing to prepare a local build outside codex-face\local."
    }
    if (Test-Path -LiteralPath $BuildRoot) {
        Remove-Item -LiteralPath $BuildRoot -Recurse -Force
    }
    New-Item -ItemType Directory -Force -Path $BuildRoot | Out-Null

    Copy-Item -LiteralPath (Join-Path $ProjectRoot "source") -Destination $BuildRoot -Recurse -Force
    Copy-Item -LiteralPath (Join-Path $ProjectRoot "resources") -Destination $BuildRoot -Recurse -Force
    Copy-Item -LiteralPath (Join-Path $ProjectRoot "manifest.xml") -Destination $BuildRoot -Force

    $BuildSourceRoot = Join-Path $BuildRoot "source"
    $BuildResourcesRoot = Join-Path $BuildRoot "resources"
    $LocalSourceRoot = Join-Path $LocalRoot "source"
    $LocalResourcesRoot = Join-Path $LocalRoot "resources"
    if (Test-Path -LiteralPath $LocalSourceRoot) {
        $LocalSourceItems = Get-ChildItem -LiteralPath $LocalSourceRoot -Force
        if ($LocalSourceItems) {
            Copy-Item -LiteralPath $LocalSourceItems.FullName -Destination $BuildSourceRoot -Recurse -Force
        }
    }
    if (Test-Path -LiteralPath $LocalResourcesRoot) {
        $LocalResourceItems = Get-ChildItem -LiteralPath $LocalResourcesRoot -Force
        if ($LocalResourceItems) {
            Copy-Item -LiteralPath $LocalResourceItems.FullName -Destination $BuildResourcesRoot -Recurse -Force
        }
    }
    $TemplateDrawablesXml = Join-Path $ProjectRoot "resources\drawables\drawables.xml"
    $LocalDrawablesXml = Join-Path $LocalResourcesRoot "drawables\drawables.xml"
    $BuildDrawablesXml = Join-Path $BuildResourcesRoot "drawables\drawables.xml"
    if (Test-Path -LiteralPath $LocalDrawablesXml) {
        Merge-DrawablesXml -TemplateXmlPath $TemplateDrawablesXml -LocalXmlPath $LocalDrawablesXml -OutputXmlPath $BuildDrawablesXml
    }

    $JunglePath = Join-Path $BuildRoot "monkey.jungle"
    $JungleContent = "project.manifest = manifest.xml`nbase.sourcePath = source`nbase.resourcePath = resources`n"
    [System.IO.File]::WriteAllText($JunglePath, $JungleContent, [System.Text.UTF8Encoding]::new($false))
    Write-Host "Using local design: $SourceDesignPath"
    Write-Host "Using enum mappings: $EnumMappingsPath"
} else {
    & $node.Source $CompilerScript --design $TemplateDesignPath --out $TemplateGeneratedPath --enum-mappings $TemplateEnumMappingsPath
    Write-Host "Using template design: $TemplateDesignPath"
    Write-Host "Using enum mappings: $TemplateEnumMappingsPath"
}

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

& $MonkeycPath -f $JunglePath -d $Device -o $OutputPath -y $KeyPath -w
