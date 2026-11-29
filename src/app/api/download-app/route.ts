import { NextResponse } from 'next/server';

export const runtime = 'edge';

const APK_ARCHIVE_URL =
  'https://expo.dev/artifacts/eas/EaHQASZ0Q6hRLOpcUln3GP893MmBYN6gNuh2NkVU-dQ.apk';
const FALLBACK_BUILD_URL =
  'https://expo.dev/accounts/neilsierra/projects/penguino/builds/8b0a2358-034c-4c60-b37d-ede722000478';

export async function GET() {
  try {
    const upstream = await fetch(APK_ARCHIVE_URL);
    if (!upstream.ok || !upstream.body) {
      return NextResponse.redirect(FALLBACK_BUILD_URL);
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
    return NextResponse.redirect(FALLBACK_BUILD_URL);
  }
}

