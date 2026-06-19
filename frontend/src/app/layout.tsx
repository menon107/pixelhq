import type { Metadata } from 'next';
import { Outfit } from 'next/font/google';
import '../styles/globals.css';
import { Providers } from '@/components/providers';

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  weight: ['300', '400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: 'PixelHQ — Virtual Office',
  description: 'A real-time 2D virtual workspace. See your team, move around, and collaborate.',
  keywords: ['virtual office', 'remote work', 'real-time collaboration', 'pixel art'],
  authors: [{ name: 'PixelHQ' }],
  openGraph: {
    title: 'PixelHQ — Virtual Office',
    description: 'Your team, in one place.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body className={`${outfit.variable} font-sans antialiased bg-sos-deep text-sos-cream`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
