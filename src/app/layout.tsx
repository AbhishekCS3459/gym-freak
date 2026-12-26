import type { Metadata, Viewport } from 'next';
import { Lato, Nunito_Sans } from 'next/font/google';
import { QueryProvider } from '@/providers/QueryProvider';
import './globals.css';

const nunitoSans = Nunito_Sans({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-nunito-sans',
  display: 'swap',
});

const lato = Lato({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-lato',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
  ),
  title: {
    default: 'Flex — Your Ultimate Fitness Companion',
    template: '%s | Flex',
  },
  description:
    'Guided studio workouts, multi-week training programs, elite coaches, and activity tracking built for every fitness level.',
  applicationName: 'Flex',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Flex',
  },
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
};

export const viewport: Viewport = {
  themeColor: '#1C1B1D',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  colorScheme: 'dark',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${nunitoSans.variable} ${lato.variable}`}
    >
      <body className="flex-studio-glow min-h-screen bg-[#1C1B1D] text-white antialiased selection:bg-[#356BF0] selection:text-white">
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
