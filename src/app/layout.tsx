import type { Metadata, Viewport } from 'next';
import { Archivo, IBM_Plex_Sans_Arabic } from 'next/font/google';
import './globals.css';

const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-archivo', display: 'swap' });
const plexArabic = IBM_Plex_Sans_Arabic({ subsets: ['arabic'], weight: ['400', '500', '600', '700'], variable: '--font-plex-arabic', display: 'swap' });

export const metadata: Metadata = {
  title: 'MealLoop: Round 1 proof of concept',
  description: 'Clickable proof of concept for MealLoop: reusable meal containers tracked through one full loop. Demo data only.',
  robots: { index: false, follow: false },
  icons: { icon: '/favicon.svg' },
};

export const viewport: Viewport = { themeColor: '#123A31', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${archivo.variable} ${plexArabic.variable}`}>
      <body>{children}</body>
    </html>
  );
}
