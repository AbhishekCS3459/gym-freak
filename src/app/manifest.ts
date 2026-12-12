import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'National Gym Gomia',
    short_name: 'NG Gomia',
    description:
      'Official National Gym Gomia website & member PWA: one-tap attendance check-in, streak tracking, coach-curated diet plans, and manager portal.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    display_override: ['standalone', 'minimal-ui'],
    orientation: 'any',
    background_color: '#0e131a',
    theme_color: '#0e131a',
    categories: ['fitness', 'health', 'lifestyle'],
    icons: [
      {
        src: '/pwa-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-maskable-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
    shortcuts: [
      {
        name: 'Mark Attendance',
        short_name: 'Check-In',
        description: 'One-tap check-in at National Gym Gomia',
        url: '/app?tab=attendance',
        icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
      },
      {
        name: 'Your Diet Plan',
        short_name: 'Diet',
        description: 'Track meals and daily calorie target',
        url: '/app?tab=diet',
        icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
      },
      {
        name: 'Manager Dashboard',
        short_name: 'Manager',
        description: 'Open National Gym Gomia Admin Portal',
        url: '/manager',
        icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
      },
    ],
  };
}
