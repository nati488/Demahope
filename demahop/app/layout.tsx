import type { Metadata } from 'next';
import { JetBrains_Mono, Plus_Jakarta_Sans, Syne } from 'next/font/google';
import './globals.css';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';
import { BrandLoader } from '../components/BrandLoader';
import {
  FloatingScrollTop,
  ScrollProgressBar,
} from '../components/MotionPrimitives';

const syne = Syne({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

const siteUrl = process.env.APP_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'DEMAHOP — Architectural Real Estate & Private Residences',
    template: '%s | DEMAHOP',
  },
  description:
    'DEMAHOP curates contemporary architectural residences, private estates, and boutique developments with bespoke acquisition advisory.',
  openGraph: {
    title: 'DEMAHOP — Architectural Real Estate & Private Residences',
    description:
      'Contemporary architectural residences, private estates, and boutique developments curated by DEMAHOP.',
    type: 'website',
    siteName: 'DEMAHOP',
    url: siteUrl,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DEMAHOP — Architectural Real Estate & Private Residences',
    description:
      'Contemporary architectural residences, private estates, and boutique developments curated by DEMAHOP.',
  },
  alternates: {
    canonical: '/',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: 'DEMAHOP',
    url: siteUrl,
    description:
      'Architectural real estate curation, private residential brokerage, and boutique developments.',
  };

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${syne.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body suppressHydrationWarning className="min-h-screen flex flex-col bg-[#F7F6F3] text-[#141516]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <ScrollProgressBar />
        <BrandLoader />
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <FloatingScrollTop />
        <SiteFooter />
      </body>
    </html>
  );
}
