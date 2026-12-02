import { NextResponse } from 'next/server';

export const runtime = 'edge';

const GITHUB_LATEST_RELEASE_API =
  'https://api.github.com/repos/NeilSierra/penguino/releases/latest';
const GITHUB_FALLBACK_APK_URL =
  'https://github.com/NeilSierra/penguino/releases/latest/download/penguino.apk';

interface GitHubReleaseAsset {
  name?: string;
  browser_download_url?: string;
}

interface GitHubReleaseResponse {
  assets?: GitHubReleaseAsset[];
}

async function resolveLatestApkUrl(): Promise<string> {
  try {
    const res = await fetch(GITHUB_LATEST_RELEASE_API, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'Penguino-Web',
      },
      cache: 'no-store',
    });
    if (!res.ok) return GITHUB_FALLBACK_APK_URL;
    const data = (await res.json()) as GitHubReleaseResponse;
    const apkAsset = data.assets?.find((a) =>
      a.name?.toLowerCase().endsWith('.apk')
    );
    return apkAsset?.browser_download_url || GITHUB_FALLBACK_APK_URL;
  } catch {
    return GITHUB_FALLBACK_APK_URL;
  }
}

export async function GET() {
  const apkUrl = await resolveLatestApkUrl();
  try {
    const upstream = await fetch(apkUrl, {
      redirect: 'follow',
      headers: {
        Accept: 'application/octet-stream,*/*',
        'User-Agent': 'Penguino-Web',
      },
    });

    if (!upstream.ok || !upstream.body) {
      return NextResponse.redirect(apkUrl);
    }

    const headers = new Headers();
    headers.set('Content-Type', 'application/vnd.android.package-archive');
    headers.set('Content-Disposition', 'attachment; filename="penguino.apk"');
    const contentLength = upstream.headers.get('content-length');
    if (contentLength) {
      headers.set('Content-Length', contentLength);
    }

    return new Response(upstream.body, {
      status: 200,
      headers,
    });
  } catch {
    return NextResponse.redirect(apkUrl);
  }
}
