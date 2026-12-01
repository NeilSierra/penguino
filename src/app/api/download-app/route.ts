import { NextResponse } from 'next/server';

export const runtime = 'edge';

const APK_API_URL =
  'https://api.expo.dev/v2/artifacts/eas/-AhrRyJGZ7QGU3UaeFvcb__4jQ7CYByai9mQn4p1cv8';
const APK_ARCHIVE_URL =
  'https://expo.dev/artifacts/eas/-AhrRyJGZ7QGU3UaeFvcb__4jQ7CYByai9mQn4p1cv8.apk';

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
