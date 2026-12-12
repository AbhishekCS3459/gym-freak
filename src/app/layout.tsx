import type { Metadata, Viewport } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import { GymProvider } from '../context/GymContext';
import { SwRegistrar } from '../components/SwRegistrar';
import { PageRefreshLoader } from '../components/DumbbellLoader';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  weight: ['500', '600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
  ),
  title: 'NATIONAL GYM GOMIA — Built For Strength | Gomia, Jharkhand',
  description:
    'National Gym Gomia in Gomia, Jharkhand — strength training, free weights, cardio, conditioning, and our official Member & Manager Progressive Web App.',
  applicationName: 'NG Gomia',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'NG Gomia',
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    type: 'website',
    title: 'NATIONAL GYM GOMIA — Your Stronger Self Starts Here',
    description:
      'More than a gym. Build discipline, push limits, and track your attendance & diet at National Gym Gomia, Jharkhand.',
    images: [{ url: '/images/hero-gomia.jpg' }],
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
  themeColor: '#0e131a',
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
      className={`dark scroll-smooth ${inter.variable} ${spaceGrotesk.variable}`}
    >
      <body className="bg-[#0e131a] text-white antialiased selection:bg-[#D6FF27] selection:text-[#0e131a]">
        <PageRefreshLoader />
        <GymProvider>
          {children}
          <SwRegistrar />
        </GymProvider>
      </body>
    </html>
  );
}
