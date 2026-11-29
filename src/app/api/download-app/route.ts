import { NextResponse } from 'next/server';

export const runtime = 'edge';

const APK_API_URL =
  'https://api.expo.dev/v2/artifacts/eas/EaHQASZ0Q6hRLOpcUln3GP893MmBYN6gNuh2NkVU-dQ';
const APK_ARCHIVE_URL =
  'https://expo.dev/artifacts/eas/EaHQASZ0Q6hRLOpcUln3GP893MmBYN6gNuh2NkVU-dQ.apk';

export async function GET() {
  try {
    const upstream = await fetch(APK_API_URL, {
      redirect: 'follow',
      headers: {
        Accept: 'application/octet-stream,*/*',
      },
    });

    if (!upstream.ok || !upstream.body) {
      return NextResponse.redirect(APK_ARCHIVE_URL);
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
    return NextResponse.redirect(APK_ARCHIVE_URL);
  }
}
