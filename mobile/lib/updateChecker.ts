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

const GITHUB_LATEST_RELEASE_API =
  'https://api.github.com/repos/NeilSierra/penguino/releases/latest';
const GITHUB_FALLBACK_APK_URL =
  'https://github.com/NeilSierra/penguino/releases/latest/download/penguino.apk';

interface GitHubReleaseAsset {
  name?: string;
  browser_download_url?: string;
}

interface GitHubReleaseResponse {
  tag_name?: string;
  assets?: GitHubReleaseAsset[];
}

export async function checkForAppUpdate(): Promise<UpdateCheckResult> {
  try {
    const res = await fetch(`${GITHUB_LATEST_RELEASE_API}?t=${Date.now()}`, {
      headers: {
        Accept: 'application/vnd.github+json',
      },
    });
    if (!res.ok) return { status: 'error' };
    const data = (await res.json()) as GitHubReleaseResponse;
    const remoteVer = data.tag_name?.replace(/^v/i, '').trim();
    if (!remoteVer) return { status: 'error' };

    if (!isNewerVersion(remoteVer, RAW_VERSION)) {
      return { status: 'up_to_date', latestVersion: remoteVer };
    }

    const apkAsset = data.assets?.find((a) =>
      a.name?.toLowerCase().endsWith('.apk')
    );
    const apkUrl = apkAsset?.browser_download_url || GITHUB_FALLBACK_APK_URL;

    return {
      status: 'available',
      latestVersion: remoteVer,
      updateUrl: apkUrl,
    };
  } catch {
    return { status: 'error' };
  }
}
