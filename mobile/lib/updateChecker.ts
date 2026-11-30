import { RAW_VERSION } from './version';

export interface UpdateCheckResult {
  status: 'up_to_date' | 'available' | 'error';
  latestVersion?: string;
  updateUrl?: string;
}

export function isNewerVersion(remote: string, current: string): boolean {
  const r = remote.replace(/^v/i, '').split('.').map(Number);
  const c = current.replace(/^v/i, '').split('.').map(Number);
  for (let i = 0; i < Math.max(r.length, c.length); i++) {
    const rv = r[i] || 0;
    const cv = c[i] || 0;
    if (rv > cv) return true;
    if (rv < cv) return false;
  }
  return false;
}

export async function checkForAppUpdate(): Promise<UpdateCheckResult> {
  try {
    const res = await fetch(
      `https://raw.githubusercontent.com/NeilSierra/penguino/main/mobile/package.json?t=${Date.now()}`
    );
    if (!res.ok) return { status: 'error' };
    const data = (await res.json()) as { version?: string };
    const remoteVer = data.version;
    if (!remoteVer) return { status: 'error' };

    if (!isNewerVersion(remoteVer, RAW_VERSION)) {
      return { status: 'up_to_date', latestVersion: remoteVer };
    }

    let apkUrl = 'https://github.com/NeilSierra/penguino/releases';
    try {
      const routeRes = await fetch(
        `https://raw.githubusercontent.com/NeilSierra/penguino/main/src/app/api/download-app/route.ts?t=${Date.now()}`
      );
      if (routeRes.ok) {
        const routeText = await routeRes.text();
        const match = routeText.match(/https:\/\/expo\.dev\/artifacts\/eas\/[^\s'"]+\.apk/);
        if (match?.[0]) apkUrl = match[0];
      }
    } catch {
      // Fallback to GitHub releases
    }

    return {
      status: 'available',
      latestVersion: remoteVer,
      updateUrl: apkUrl,
    };
  } catch {
    return { status: 'error' };
  }
}
