import type { Metadata } from 'next';
import { Fredoka, Nunito } from 'next/font/google';
import './globals.css';
import { SoundProvider } from '@/components/SoundContext';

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
  title: 'Penguino — Gamified CSV Quiz & Reviewer',
  description:
    'Turn AI-generated or custom CSVs into playful, gamified study sessions with instant feedback, streaks, and sound effects.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fredoka.variable} ${nunito.variable}`}>
      <body className="min-h-screen bg-white text-[#4B4B4B] antialiased">
        <SoundProvider>{children}</SoundProvider>
      </body>
    </html>
  );
}
