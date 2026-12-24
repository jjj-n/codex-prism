# Codex Prism · GPL-3.0-only · Modified 2026-12-23 by XiGuaOhh.
# Codex Prism · GPL-3.0-only · Modified 2026-12-20. Windows update recovery by Ghost1827 (#14).
param(
  [ValidateSet('probe', 'launch', 'recovery-launch', 'verify-port')]
  [string]$Action = 'probe',
  [int]$Port = 0
)
$ErrorActionPreference = 'Stop'
$nativeCs = Join-Path $PSScriptRoot 'win-codex-native.cs'

function Emit-Json($obj) {
  $obj | ConvertTo-Json -Depth 5 -Compress
}

# Only the verified, same-user desktop main process may supply a replacement.
function Get-PrismBrowserPath([int]$Number, [uint32]$OwnerId) {
  if ($Number -lt 1 -or $Number -gt 65535 -or !$OwnerId) { return }
  if (![CodexPrismNative]::IsOfficialProcess($OwnerId, $family) -or
      [CodexPrismNative]::ListenerPid($Number) -ne $OwnerId) { return }
  $request = [Net.HttpWebRequest]::Create("http://127.0.0.1:$Number/json/version")
  $request.Proxy = $null
  $request.AllowAutoRedirect = $false
  $request.Timeout = 1500
  $request.ReadWriteTimeout = 1500
  $response = $request.GetResponse()
  try {
    if ([int]$response.StatusCode -ne 200 -or $response.ContentLength -gt 16384) { return }
    $reader = New-Object IO.StreamReader($response.GetResponseStream())
    $buffer = New-Object char[] 16385
    $count = $reader.ReadBlock($buffer, 0, $buffer.Length)
    if ($count -gt 16384) { return }
    $info = ConvertFrom-Json -InputObject ([string]::new($buffer,0,$count))
    $prefix = [regex]::Escape("ws://127.0.0.1:$Number")
    if ($info.webSocketDebuggerUrl -cmatch "^$prefix(/devtools/browser/[0-9a-fA-F-]{36})$") {
      $path = $Matches[1]
      if ([CodexPrismNative]::ListenerPid($Number) -eq $OwnerId -and
          [CodexPrismNative]::IsOfficialProcess($OwnerId, $family)) { return $path }
    }
  } finally { $response.Dispose() }
}

function Find-PrismDesktopEndpoint {
  $name = [IO.Path]::GetFileName($app.Executable)
  $session = [Diagnostics.Process]::GetCurrentProcess().SessionId
  $sid = [Security.Principal.WindowsIdentity]::GetCurrent().User.Value
  $mains = @(foreach ($proc in (Get-CimInstance Win32_Process -Filter "Name='$name' AND SessionId=$session")) {
    if (!$proc.CommandLine -or $proc.CommandLine -match '(?:^|\s)"?--type(?:=|\s)') { continue }
    if (![CodexPrismNative]::IsOfficialProcess([uint32]$proc.ProcessId, $family)) { continue }
    $owner = Invoke-CimMethod -InputObject $proc -MethodName GetOwnerSid
    if ($owner.ReturnValue -eq 0 -and $owner.Sid -eq $sid) { $proc }
  })
  if ($mains.Count -ne 1) { return }
  $main = $mains[0]
  $flags = @([regex]::Matches($main.CommandLine,'(?:^|\s)"?(--remote-debugging-(?:port|address)(?:=[^\s"]*)?)"?(?=\s|$)') |
    ForEach-Object { $_.Groups[1].Value })
  if ($flags.Count -ne 2 -or $flags -cnotcontains '--remote-debugging-port=0' -or
      $flags -cnotcontains '--remote-debugging-address=127.0.0.1') { return }
  $ownerId = [uint32]$main.ProcessId
  $listeners = @(Get-NetTCPConnection -State Listen -LocalAddress 127.0.0.1 -OwningProcess $ownerId -ErrorAction Stop)
  if ($listeners.Count -ne 1) { return }
  $number = [int]$listeners[0].LocalPort
  $path = Get-PrismBrowserPath $number $ownerId
  if ($path) { return @{ port=$number; path=$path } }
}

try {
  $pkg = Get-AppxPackage -Name OpenAI.Codex | Sort-Object Version -Descending | Select-Object -First 1
  if (-not $pkg) {
    Emit-Json @{ ok = $false; error = 'codex_not_installed' }
    exit 1
  }
  $app = ($pkg | Get-AppxPackageManifest).Package.Applications.Application | Where-Object { $_.Id -eq 'App' } | Select-Object -First 1
  if (-not $app) {
    Emit-Json @{ ok = $false; error = 'codex_manifest_entry_missing' }
    exit 1
  }

  Add-Type -Path $nativeCs
  [CodexPrismNative]::ConfigureExecutable($app.Executable)

  $family = $pkg.PackageFamilyName
  $appId = '{0}!{1}' -f $family, $app.Id
  $profileDir = [CodexPrismNative]::DefaultBrowserProfile($family)
  $mainCount = [CodexPrismNative]::OfficialMainProcessCount($family)
  $portFile = Join-Path $profileDir 'DevToolsActivePort'
  $detectedPort = 0
  $browserPath = ''
  if ($mainCount -gt 0 -and $Action -in @('probe','launch')) {
    try {
      if ((Get-Item -LiteralPath $portFile -ErrorAction Stop).Length -le 4096) {
        $lines = @(Get-Content -LiteralPath $portFile -TotalCount 2)
        $p = 0
        if ($lines.Count -eq 2 -and [int]::TryParse($lines[0], [ref]$p) -and
            [CodexPrismNative]::VerifyPortOwner($p, $family)) {
          $actual = Get-PrismBrowserPath $p ([CodexPrismNative]::ListenerPid($p))
          if ($actual -and $actual -ceq $lines[1].Trim()) {
            $detectedPort = $p
            $browserPath = $actual
          }
        }
      }
    } catch {}
    if (!$detectedPort) {
      try {
        $fallback = Find-PrismDesktopEndpoint
        if ($fallback) {
          $detectedPort = $fallback.port
          $browserPath = $fallback.path
        }
      } catch {}
    }
  } elseif ($Action -eq 'recovery-launch' -and (Test-Path -LiteralPath $portFile)) {
    # Preserve the last-moment launch guard even during process enumeration races.
    try {
      $p = 0
      if ([int]::TryParse((Get-Content -LiteralPath $portFile -TotalCount 1), [ref]$p) -and
          [CodexPrismNative]::VerifyPortOwner($p, $family)) { $detectedPort = $p }
    } catch {}
  }

  if ($Action -eq 'probe') {
    $attempt = ''
    if ($mainCount -gt 0 -and $detectedPort -eq 0) {
      $exe = [IO.Path]::GetFullPath((Join-Path $pkg.InstallLocation $app.Executable))
      $name = [IO.Path]::GetFileName($exe)
      foreach ($p in (Get-CimInstance Win32_Process -Filter "Name='$name'" -ErrorAction SilentlyContinue)) {
        if ([CodexPrismNative]::IsOfficialProcess([uint32]$p.ProcessId, $family) -and $p.CommandLine -notmatch '--type=' -and $p.CommandLine -match '\s--codex-update-attempt=([a-f0-9-]{36})(?:\s|$)') {
          $attempt = $Matches[1]
        }
      }
    }
    Emit-Json @{
      updateAttempt = $attempt
      ok = $true
      installed = $true
      packageFamily = $family
      packageFullName = $pkg.PackageFullName
      version = [string]$pkg.Version
      installLocation = $pkg.InstallLocation
      appId = $appId
      executable = $app.Executable
      profileDir = $profileDir
      portFile = $portFile
      activePort = $detectedPort
      activeBrowserPath = $browserPath
      mainProcessCount = $mainCount
      bareCodexRunning = ($mainCount -gt 0 -and $detectedPort -eq 0)
    }
    exit 0
  }

  if ($Action -eq 'verify-port') {
    $verified = ($Port -gt 0) -and [CodexPrismNative]::VerifyPortOwner($Port, $family)
    if (-not $verified -and $Port -gt 0) {
      # Direct proxy launch can run the registered executable without MSIX identity.
      $owner = [CodexPrismNative]::ListenerPid($Port)
      if ($owner -gt 0 -and -not [CodexPrismNative]::PackageFamily($owner)) {
        $relativeExe = $app.Executable.Replace('/', '\')
        $officialExe = Join-Path $pkg.InstallLocation $relativeExe
        $process = Get-Process -Id $owner -ErrorAction SilentlyContinue
        $verified = $null -ne $process -and $process.Path -eq $officialExe
      }
    }
    Emit-Json @{
      ok = $true
      verified = $verified
      packageFamily = $family
      port = $Port
    }
    exit 0
  }

  if ($Action -eq 'recovery-launch') {
    if ($mainCount -gt 0 -or $detectedPort -gt 0) {
      Emit-Json @{
        ok = $true
        action = 'skipped_existing'
        bareCodexRunning = ($mainCount -gt 0 -and $detectedPort -eq 0)
        activePort = $detectedPort
        packageFamily = $family
        version = [string]$pkg.Version
      }
      exit 0
    }
    $pidLaunched = [CodexPrismNative]::Launch($appId, [CodexPrismNative]::ThemeArguments)
    Emit-Json @{
      ok = $true
      action = 'launched_with_cdp'
      launchedPid = $pidLaunched
      bareCodexRunning = $false
      activePort = 0
      packageFamily = $family
      version = [string]$pkg.Version
    }
    exit 0
  }

  if ($Action -eq 'launch') {
    if ($mainCount -gt 0 -and $detectedPort -eq 0) {
      # Official Codex is already running without debug port: focus/open it without interrupting user session
      [void][CodexPrismNative]::Launch($appId, '')
      Emit-Json @{
        ok = $true
        action = 'focused_bare'
        bareCodexRunning = $true
        activePort = 0
        packageFamily = $family
        version = [string]$pkg.Version
      }
      exit 0
    }
    $launchArgs = if ($mainCount -eq 0) { [CodexPrismNative]::ThemeArguments } else { '' }
    $pidLaunched = [CodexPrismNative]::Launch($appId, $launchArgs)
    Emit-Json @{
      ok = $true
      action = if ($mainCount -eq 0) { 'launched_with_cdp' } else { 'focused_existing' }
      launchedPid = $pidLaunched
      bareCodexRunning = $false
      activePort = $detectedPort
      packageFamily = $family
      version = [string]$pkg.Version
    }
    exit 0
  }
} catch {
  Emit-Json @{ ok = $false; error = $_.Exception.Message }
  exit 1
}
