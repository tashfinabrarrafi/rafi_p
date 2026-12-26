import type {Metadata} from 'next';
import {Outfit, Plus_Jakarta_Sans} from 'next/font/google';
import AppProviders from '@/components/AppProviders';
import './globals.css';

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-outfit',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta',
});

export const metadata: Metadata = {
  title: 'Scroll Frame Sequence',
  description: 'High-resolution smooth scroll-driven frame sequence animation.',
  openGraph: {
    title: 'Scroll Frame Sequence',
    description: 'High-resolution smooth scroll-driven frame sequence animation.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
  },
};

export default function RootLayout({children}: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${plusJakarta.variable}`}
    >
      <head>
        <link
          rel="preload"
          as="image"
          href="/assets/aistudio/logo-tar.png"
          fetchPriority="high"
        />
        <link
          rel="preload"
          as="image"
          href="/assets/aistudio/frame-006_29bea4d0.png"
          fetchPriority="high"
        />
      </head>
      <body style={{backgroundColor: '#07060c', color: '#f8fafc'}}>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
