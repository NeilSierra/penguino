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

export const metadata: Metadata = {
  title: 'Penguino - Review, Quiz & Learn',
  description:
    'Turn AI-generated or custom CSVs into playful, gamified study sessions with instant feedback, streaks, and sound effects.',
  icons: {
    icon: '/images/penguino-logo-transparent.png',
    apple: '/images/penguino-logo-transparent.png',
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
