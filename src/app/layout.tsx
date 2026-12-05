import type { Metadata, Viewport } from 'next';
import { Archivo } from 'next/font/google';
import 'lenis/dist/lenis.css';
import './globals.css';

const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-archivo', display: 'swap' });

export const metadata: Metadata = {
  title: 'MealLoop: Round 1 proof of concept',
  description: 'MealLoop: meal boxes that come back. Round 1 proof of concept. Demo data only.',
  robots: { index: false, follow: false },
  icons: { icon: '/favicon.svg' },
};

export const viewport: Viewport = { themeColor: '#123A31', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={archivo.variable}>
      <body>{children}</body>
    </html>
  );
}
