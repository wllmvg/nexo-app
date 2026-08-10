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
  title: 'Nexo',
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
  } catch (e) {}
})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning className={`${fredoka.variable} ${quicksand.variable} ${spaceMono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: COLOR_MODE_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
