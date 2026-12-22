import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Sans_KR, JetBrains_Mono } from 'next/font/google';
import './globals.css';

import { ThemeProvider } from 'next-themes';

import { ThemeColorSync } from '@/components/layout/ThemeColorSync';
import { Toaster } from '@/components/ui/sonner';
import { SITE_URL } from '@/lib/site';

const plexSansKr = IBM_Plex_Sans_KR({
  variable: '--font-plex-sans-kr',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700']
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains-mono',
  subsets: ['latin'],
  weight: ['400', '500']
});

const SITE_TITLE = "BbaGyun's Portfolio";
const SITE_DESCRIPTION = '구조를 설계하고 흐름을 만드는 개발자 박윤신의 포트폴리오입니다.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: '%s — 박윤신' },
  description: SITE_DESCRIPTION,
  icons: {
    icon: '/BbaGyun_white_logo.png',
    apple: '/BbaGyun_white_logo.png'
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: '/',
    type: 'website'
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION
  },
  manifest: '/manifest.json'
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0f1214' }
  ]
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // 첫 그리기 전에 테마 스크립트가 class와 data-theme을 바꾸므로 html의 속성 차이만 허용한다.
    <html lang='ko' className={`${plexSansKr.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <body className='font-sans antialiased'>
        <ThemeProvider attribute={['class', 'data-theme']} defaultTheme='system' enableSystem disableTransitionOnChange>
          <ThemeColorSync />
          {children}
          <Toaster position='bottom-right' richColors />
        </ThemeProvider>
      </body>
    </html>
  );
}
