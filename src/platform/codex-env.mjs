/* Codex Prism · GPL-3.0-only · Modified 2026-12-23 by XiGuaOhh. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-20. Windows update recovery by Ghost1827 (#14). */
/**
 * Codex Prism — Dynamic OpenAI Codex Package & CDP Endpoint Discovery
 * Automatically adapts across Store updates without modifying official app files.
 * Licensed under GPL-3.0-only
 */
import { execFile, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { linuxProfile, ownsLinuxPort, probeLinuxPackage } from './linux-codex.mjs';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const HELPER_PS1 = path.join(__dirname, 'win-codex-helper.ps1');
const POWERSHELL_EXE = path.join(
  process.env.SystemRoot || 'C:\\Windows',
  'System32',
  'WindowsPowerShell',
  'v1.0',
  'powershell.exe'
);

// Keep the last verified path in memory only while the same stale file remains.
let recovered = null;
let cachedProbe = null;
let cachedProbeAt = 0;

function runHelperSync(args, timeoutMs = 10000) {
  const out = execFileSync(
    POWERSHELL_EXE,
    ['-NoLogo', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', HELPER_PS1, ...args],
    { encoding: 'utf8', timeout: timeoutMs, windowsHide: true }
  );
  return JSON.parse(String(out || '').trim() || '{}');
}

async function runHelperAsync(args, timeoutMs = 10000) {
  const { stdout } = await execFileAsync(
    POWERSHELL_EXE,
    ['-NoLogo', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', HELPER_PS1, ...args],
    { encoding: 'utf8', timeout: timeoutMs, windowsHide: true }
  );
  return JSON.parse(String(stdout || '').trim() || '{}');
}

export function probeCodexPackageSync({ force = false } = {}) {
  if (!force && cachedProbe && Date.now() - cachedProbeAt < 30000) {
    return cachedProbe;
  }
  const info = process.platform === 'linux' ? probeLinuxPackage(readPortFileDetails) : runHelperSync(['-Action', 'probe']);
  cachedProbe = info;
  cachedProbeAt = Date.now();
  return info;
}

export async function probeCodexPackage({ force = false } = {}) {
  if (process.platform === 'linux') return probeCodexPackageSync({ force });
  if (!force && cachedProbe && Date.now() - cachedProbeAt < 30000) {
    return cachedProbe;
  }
  const info = await runHelperAsync(['-Action', 'probe']);
  cachedProbe = info;
  cachedProbeAt = Date.now();
  return info;
}

export function findPackagedPortFileFast() {
  if (process.platform === 'linux') {
    const { portFile } = linuxProfile();
    return fs.existsSync(portFile) ? { portFile, packageFamily: 'Codex' } : null;
  }
  // Windows execution aliases can select a different Chromium profile.
  let latest = null;
  let modified = -Infinity;
  function consider(root, packageFamily) {
    for (const profile of ['chatgpt-desktop', 'Codex']) {
      const portFile = path.join(root, 'Codex', 'web', profile, 'DevToolsActivePort');
      try {
        const stat = fs.statSync(portFile, { throwIfNoEntry: false });
        if (stat?.isFile() && stat.mtimeMs > modified && readPortFileDetails(portFile)) {
          latest = { portFile, packageFamily };
          modified = stat.mtimeMs;
        }
      } catch { /* The profile may disappear during an app update. */ }
    }
  }
  if (process.env.LOCALAPPDATA) {
    const packagesDir = path.join(process.env.LOCALAPPDATA, 'Packages');
    try {
      for (const ent of fs.readdirSync(packagesDir, { withFileTypes: true })) {
        if (ent.isDirectory() && /^OpenAI\.Codex_/i.test(ent.name)) {
          consider(path.join(packagesDir, ent.name, 'LocalCache', 'Roaming'), ent.name);
        }
      }
    } catch {}
  }
  if (process.env.APPDATA) consider(process.env.APPDATA, '');
  return latest;
}

export function readPortFileDetails(portFile) {
  try {
    if (!portFile || !fs.existsSync(portFile)) return null;
    const st = process.platform === 'linux' ? fs.lstatSync(portFile) : fs.statSync(portFile);
    if (!st.isFile() || st.size > 4096) return null;
    const lines = fs.readFileSync(portFile, 'utf8').trim().split(/\r?\n/);
    if (lines.length < 2) return null;
    const port = /^\d{1,5}$/.test(lines[0]) ? Number(lines[0]) : 0;
    const wsPath = String(lines[1] || '').trim();
    if (!Number.isInteger(port) || port < 1 || port > 65535 || !wsPath.startsWith('/devtools/browser/')) {
      return null;
    }
    return { port, wsPath };
  } catch {
    return null;
  }
}

export async function verifyLoopbackEndpoint(port, expectedWsPath, { verifyProcessOwner = false } = {}) {
  try {
    if (verifyProcessOwner && process.platform === 'linux' && !ownsLinuxPort(port)) return false;
    const res = await fetch(`http://127.0.0.1:${port}/json/version`, {
      redirect:'error', signal: AbortSignal.timeout(1500),
    });
    if (!res.ok) return false;
    const info = await res.json();
    const wsUrl = new URL(String(info?.webSocketDebuggerUrl || ''));
    if (
      wsUrl.protocol !== 'ws:' ||
      wsUrl.search || wsUrl.hash || wsUrl.hostname !== '127.0.0.1' || wsUrl.username || wsUrl.password ||
      Number(wsUrl.port) !== port ||
      (expectedWsPath && wsUrl.pathname !== expectedWsPath)
    ) {
      return false;
    }
    if (verifyProcessOwner && process.platform !== 'linux') {
      const check = await runHelperAsync(['-Action', 'verify-port', '-Port', String(port)]);
      return Boolean(check?.verified);
    }
    return true;
  } catch {
    return false;
  }
}

export async function discoverActiveCodexEndpoint({ verifyProcessOwner = false } = {}) {
  const fast = findPackagedPortFileFast();
  const details = fast ? readPortFileDetails(fast.portFile) : null;
  const fileKey = details ? details.port + details.wsPath : '';
  if (recovered && !verifyProcessOwner && recovered.fileKey === fileKey &&
      await verifyLoopbackEndpoint(recovered.endpoint.port, recovered.endpoint.wsPath)) {
    return recovered.endpoint;
  }
  recovered = null;
  if (details) {
    const ok = await verifyLoopbackEndpoint(details.port, details.wsPath, { verifyProcessOwner });
    if (ok) {
      return {
        reachable: true,
        port: details.port,
        wsPath: details.wsPath,
        portFile: fast.portFile,
        packageFamily: fast.packageFamily,
      };
    }
  }
  // Never write the desktop profile. Only fall back to a verified packaged
  // endpoint and keep the original file as the preferred source on every poll.
  if (process.platform === 'win32') {
    try {
      const pkg = await probeCodexPackage({ force: verifyProcessOwner || Date.now() - cachedProbeAt > 15000 });
      const port = pkg?.activePort, wsPath = pkg?.activeBrowserPath;
      if (pkg?.ok && Number.isInteger(port) && port>0 && port<=65535 &&
          /^\/devtools\/browser\/[a-fA-F0-9-]{36}$/.test(wsPath) &&
          await verifyLoopbackEndpoint(port, wsPath, {verifyProcessOwner})) {
        const endpoint = { reachable: true, port, wsPath, portFile: pkg.portFile, packageFamily: pkg.packageFamily };
        if (verifyProcessOwner) recovered = { fileKey, endpoint };
        return endpoint;
      }
    } catch { /* missing package or ambiguous listener: stay disconnected */ }
  }
  return {
    reachable: false,
    port: 0,
    wsPath: '',
    portFile: fast?.portFile || '',
    packageFamily: fast?.packageFamily || '',
  };
}

export function launchCodexViaHelperSync() {
  return runHelperSync(['-Action', 'launch'], 15000);
}

export function launchCodexForRecoverySync() {
  return runHelperSync(['-Action', 'recovery-launch'], 15000);
}
