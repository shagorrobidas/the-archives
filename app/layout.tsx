import type { Metadata } from 'next';
import {
  Cinzel,
  Cormorant_Garamond,
  IM_Fell_English,
  Geist,
  Geist_Mono,
} from 'next/font/google';
import './globals.css';

const cinzel = Cinzel({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-cinzel',
  display: 'swap',
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const fellEnglish = IM_Fell_English({
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
  variable: '--font-fell-english',
  display: 'swap',
});

const geistSans = Geist({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://www.shagorrobidas.dev'),
  alternates: {
    canonical: '/',
  },
  title: 'The Archives of Shagor Robidas',
  description:
    'Backend Developer — Python, Django & AI-Integrated Systems. An interactive 3D grimoire portfolio showcasing production Django platforms, RAG assistants, real-time WebSockets, and async Celery/Redis pipelines.',
  openGraph: {
    title: 'The Archives of Shagor Robidas',
    description:
      'Backend Developer — Python, Django & AI-Integrated Systems. An interactive 3D grimoire portfolio showcasing production Django platforms, RAG assistants, real-time WebSockets, and async Celery/Redis pipelines.',
    url: 'https://www.shagorrobidas.dev',
    siteName: 'The Archives of Shagor Robidas',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'The Archives of Shagor Robidas',
    description:
      'Backend Developer — Python, Django & AI-Integrated Systems. An interactive 3D grimoire portfolio showcasing production Django platforms, RAG assistants, real-time WebSockets, and async Celery/Redis pipelines.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${cinzel.variable} ${cormorant.variable} ${fellEnglish.variable} ${geistSans.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
