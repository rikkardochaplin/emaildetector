import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'XP MailShield 2006 - AI Phishing, Spam & Malware Inspector',
  description: 'Deteksi email phishing, spam, dan malware bertenaga AI dengan tampilan retro Windows XP yang responsif.',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
