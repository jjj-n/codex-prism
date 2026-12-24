/* Codex Prism · GPL-3.0-only · Modified 2026-12-23 by XiGuaOhh. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-20. Windows update recovery by Ghost1827 (#14). */
/* Codex Prism · GPL-3.0-only · WindowsApps junction path regression guard. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const source = fs.readFileSync(new URL('../src/platform/win-codex-native.cs', import.meta.url), 'utf8');
const helper = fs.readFileSync(new URL('../src/platform/win-codex-helper.ps1', import.meta.url), 'utf8');

test('official-process and port checks share the WindowsApps junction check', () => {
  // Keep this wiring check runnable on non-Windows CI. cross-drive.test.mjs
  // compiles the helper and exercises real junctions and extended paths.
  assert.match(source, /GetFinalPathNameByHandleW/);
  assert.match(source, /FinalImageName\(image\)/);
  assert.match(source, /actual != null && String\.Equals\(actual, FinalImageName\(expected\), StringComparison\.OrdinalIgnoreCase\)/);
  const check = source.slice(source.indexOf('public static bool IsOfficialProcess('));
  assert.match(check, /PackageFamily\(pid\)[\s\S]+QueryFullProcessImageName[\s\S]+MatchesPackageImage\(/);
  assert.match(check, /OfficialMainProcessCount\([\s\S]+IsOfficialProcess\(\(uint\)process\.Id, family\)/);
  assert.match(check, /VerifyPortOwner\([\s\S]+IsOfficialProcess\(pid, family\)/);
});

test('update-attempt detection verifies each process ID against the installed package', () => {
  assert.match(helper, /IsOfficialProcess\(\[uint32\]\$p\.ProcessId, \$family\)/);
  assert.doesNotMatch(helper, /\$p\.ExecutablePath\s+-eq\s+\$exe/);
});

test('recovery launch checks for an existing process or verified port before activation', () => {
  const recovery = helper.slice(helper.indexOf("if ($Action -eq 'recovery-launch')"), helper.indexOf("if ($Action -eq 'launch')"));
  assert.match(recovery, /\$mainCount -gt 0 -or \$detectedPort -gt 0/);
  assert.match(recovery, /action = 'skipped_existing'/);
  assert.ok(recovery.indexOf("action = 'skipped_existing'") < recovery.indexOf('[CodexPrismNative]::Launch'));
  assert.doesNotMatch(recovery, /action = 'focused_bare'/);
});
test('Windows stale-file recovery accepts only one verified desktop and loopback listener', {skip:process.platform!=='win32'},async()=>{
  const {execFileSync}=await import('node:child_process');
  const path=await import('node:path');
  const functions=helper.replaceAll('\r\n','\n').split('function Find-PrismDesktopEndpoint')[1].split('\ntry {\n  $pkg')[0];
  const script=String.raw`
$ErrorActionPreference='Stop'
class CodexPrismNative {
  static [bool] IsOfficialProcess([uint32]$id,[string]$family) { return ($id -eq 23 -and $family -eq 'test') }
}
$app=@{Executable='desktop.exe'}
$family='test'
$userSid=[Security.Principal.WindowsIdentity]::GetCurrent().User.Value
$flags='desktop.exe --remote-debugging-port=0 --remote-debugging-address=127.0.0.1'
function Get-CimInstance($ClassName,$Filter){
  if (!$Filter.Contains('SessionId=')) { throw 'session' }
  foreach($item in $ids){ @{CommandLine=$argsLine;ProcessId=$item} }
}
function Invoke-CimMethod($InputObject,$MethodName){ @{ReturnValue=0;Sid=$ownerSid} }
function Get-NetTCPConnection($State,$LocalAddress,$OwningProcess,$ErrorAction){
  if ($State -ne 'Listen' -or $LocalAddress -ne '127.0.0.1' -or $OwningProcess -ne 23) {throw 'scope'}
  foreach ($item in $ports) { @{LocalPort=$item} }
}
function Get-PrismBrowserPath($Number,$OwnerId) {
  if ($Number -ne 51111 -or $OwnerId -ne 23) {throw 'owner'}
  return $resultPath
}
`+'function Find-PrismDesktopEndpoint'+functions+String.raw`
function Check($ids,$ports,$argsLine,$ownerSid,$resultPath,$expected){
  $found=Find-PrismDesktopEndpoint
  if ([bool]$found -ne $expected) {throw 'unexpected selection'}
}
Check @(23) @(51111) $flags $userSid '/test' $true
Check @(23,23) @(51111) $flags $userSid '/test' $false
Check @(23) @(51111,51112) $flags $userSid '/test' $false
Check @(24) @(51111) $flags $userSid '/test' $false
Check @(23) @(51111) $flags 'other' '/test' $false
Check @(23) @(51111) ($flags+' --type=renderer') $userSid '/test' $false
Check @(23) @(51111) 'desktop.exe' $userSid '/test' $false
Check @(23) @(51111) ($flags+' --remote-debugging-port=1') $userSid '/test' $false
Check @(23) @(51111) $flags $userSid '' $false
'passed'
`;
  const exe=path.join(process.env.SystemRoot,'System32/WindowsPowerShell/v1.0/powershell.exe');
  assert.equal(execFileSync(exe,['-NoProfile','-NonInteractive','-Command',script],
    {encoding:'utf8',timeout:10000,windowsHide:true}).trim(),'passed');
});
