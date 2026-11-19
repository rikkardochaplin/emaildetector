import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'XP MailShield 2006 - AI Phishing, Spam & Malware Inspector',
  description: 'Deteksi email phishing, spam, dan malware bertenaga AI dengan tampilan retro Windows XP yang responsif.',
  icons: {
    icon: '/favicon.ico',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#0055eb',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="antialiased min-h-[100dvh]">
        {children}
      </body>
    </html>
  );
}
