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
  metadataBase: new URL('https://www.tashfinabrarrafi.com'),
  title: {
    default: 'Tashfin Abrar Rafi | Portfolio',
    template: '%s | Tashfin Abrar Rafi',
  },
  description: 'Explore the official portfolio of Tashfin Abrar Rafi.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Tashfin Abrar Rafi | Portfolio',
    description: 'Explore the official portfolio of Tashfin Abrar Rafi.',
    type: 'website',
    url: 'https://www.tashfinabrarrafi.com/',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Tashfin Abrar Rafi | Portfolio',
    description: 'Explore the official portfolio of Tashfin Abrar Rafi.',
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
