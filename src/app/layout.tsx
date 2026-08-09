import type { Metadata } from 'next';
import { Fredoka, Quicksand, Space_Mono } from 'next/font/google';
import './globals.css';

// Las mismas 3 familias tipográficas que usaba el prototipo (Fredoka para
// display, Quicksand para cuerpo, Space Mono para números). next/font las
// autohospeda — no dependemos de Google Fonts en producción.
const fredoka = Fredoka({ subsets: ['latin'], variable: '--font-fredoka', weight: ['500', '600', '700'] });
const quicksand = Quicksand({ subsets: ['latin'], variable: '--font-quicksand', weight: ['500', '600', '700'] });
const spaceMono = Space_Mono({ subsets: ['latin'], variable: '--font-space-mono', weight: ['400', '700'] });

export const metadata: Metadata = {
  title: 'Nuestras Finanzas',
  description: 'Finanzas personales y de pareja',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${fredoka.variable} ${quicksand.variable} ${spaceMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
