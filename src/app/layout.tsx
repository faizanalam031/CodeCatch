import type { Metadata } from 'next';
import './globals.css';
import { cn } from '@/lib/utils';
import { AppHeader } from '@/components/common/header';
import { AppFooter } from '@/components/common/footer';
import { Toaster } from '@/components/ui/toaster';

export const metadata: Metadata = {
  title: 'CodeRefine AI',
  description: 'AI-powered code error detection and optimization tool.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Source+Code+Pro:wght@400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body className={cn('font-body antialiased min-h-screen flex flex-col')}>
        <AppHeader />
        <main className="flex-grow">{children}</main>
        <AppFooter />
        <Toaster />
      </body>
    </html>
  );
}
