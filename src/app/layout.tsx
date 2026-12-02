import '@fontsource/comfortaa/600.css';
import '@fontsource/comfortaa/700.css';
import '@fontsource/michroma/400.css';
import '@fontsource/manrope/400.css';
import '@fontsource/manrope/500.css';
import '@fontsource/manrope/600.css';
import '@fontsource/manrope/700.css';
import '@fontsource/manrope/800.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/600.css';
import './globals.css';

import type { Metadata, Viewport } from 'next';

import { Header } from '@/components/header';
import { ProgressProvider, Toaster } from '@/lib/progress';

export const metadata: Metadata = {
  title: { default: 'iic · Find the spark', template: '%s · iic' },
  description: 'iic is a study website for Semester 1 BIT: Java, Logic, Hardware and Information Systems, with lessons and 400 checked practice problems.',
};

export const viewport: Viewport = {
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f5f8f6' },
    { media: '(prefers-color-scheme: dark)', color: '#07130e' },
  ],
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <ProgressProvider>
          <Header />
          <main id="top">{children}</main>
          <footer className="wrap">
            <p className="mega2 grad">Keep the spark.</p>
            <p>iic is an unofficial study companion. Your progress is saved in this browser only.</p>
          </footer>
          <Toaster />
        </ProgressProvider>
      </body>
    </html>
  );
}
