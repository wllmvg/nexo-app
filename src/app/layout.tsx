import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Inter } from 'next/font/google';
import './globals.css';

// Plus Jakarta Sans para títulos, Inter para texto y cifras (con números
// tabulares, ver .font-mono en globals.css). next/font las autohospeda - no
// dependemos de Google Fonts en producción.
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta', weight: ['600', '700', '800'] });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', weight: ['400', '500', '600', '700'] });

export const metadata: Metadata = {
  title: 'Nexo: controla tus finanzas personales y en pareja',
  description: 'Finanzas personales y de pareja',
};

// Corre antes del primer paint (bloqueante, en <head>) para que el modo
// claro/oscuro esté listo sin parpadeo: usa lo guardado en localStorage si la
// persona ya lo cambió a mano desde Configuración, si no sigue el sistema.
const COLOR_MODE_SCRIPT = `(function(){
  try {
    var saved = localStorage.getItem('colorScheme');
    var dark = saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.setAttribute('data-mode', dark ? 'dark' : 'light');
    document.documentElement.style.fontSize = localStorage.getItem('textSize') || '';
    if (localStorage.getItem('calm') === '1') document.documentElement.setAttribute('data-calm', '');
    if (localStorage.getItem('pinHash') && !sessionStorage.getItem('unlocked')) document.documentElement.setAttribute('data-locked', '');
  } catch (e) {}
})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning className={`${jakarta.variable} ${inter.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: COLOR_MODE_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
