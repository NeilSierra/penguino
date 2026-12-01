import type { Metadata } from 'next';
import { Fredoka, Nunito } from 'next/font/google';
import './globals.css';
import { SoundProvider } from '@/components/SoundContext';
import { ThemeProvider } from '@/components/ThemeContext';
import { UiSizeProvider } from '@/components/UiSizeContext';
import { SidebarProvider } from '@/components/SidebarContext';
import { AuthProvider } from '@/components/AuthContext';
import { GlobalFileDropZone } from '@/components/GlobalFileDropZone';
import { GlobalButtonFeedback } from '@/components/GlobalButtonFeedback';

const fredoka = Fredoka({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
});

const nunito = Nunito({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-body',
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:3000');

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Penguino - Review, Quiz & Learn',
  description:
    'Turn AI-generated JSON or CSV quizzes into playful, gamified study sessions with flashcards, hints, streaks, and cloud sync.',
  icons: {
    icon: '/images/penguino-logo-transparent.png',
    apple: '/images/penguino-logo-transparent.png',
  },
  openGraph: {
    title: 'Penguino - Review, Quiz & Learn',
    description:
      'Turn AI-generated JSON or CSV quizzes into playful, gamified study sessions with flashcards, hints, streaks, and cloud sync.',
    type: 'website',
    siteName: 'Penguino',
    images: [
      {
        url: '/images/penguino-og.png',
        width: 1200,
        height: 630,
        alt: 'Penguino - Review, Quiz & Learn',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Penguino - Review, Quiz & Learn',
    description:
      'Turn AI-generated JSON or CSV quizzes into playful, gamified study sessions with flashcards, hints, streaks, and cloud sync.',
    images: ['/images/penguino-og.png'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fredoka.variable} ${nunito.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-[var(--duo-snow)] text-[var(--duo-eel)] antialiased">
        <ThemeProvider>
          <UiSizeProvider>
            <SoundProvider>
              <AuthProvider>
                <SidebarProvider>
                  {children}
                  <GlobalButtonFeedback />
                  <GlobalFileDropZone />
                </SidebarProvider>
              </AuthProvider>
            </SoundProvider>
          </UiSizeProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
