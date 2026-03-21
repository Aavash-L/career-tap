import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/lib/auth-context';
import { ThemeProvider } from './providers/ThemeProvider';
import Navbar from './components/Navbar';
import Link from 'next/link';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta'
});

export const metadata: Metadata = {
  metadataBase:
    process.env.NODE_ENV === 'production'
      ? new URL('https://career-tap.vercel.app') // temporary default until you get your domain
      : new URL('http://localhost:3000'),

  title: 'Career Tap — Your Digital Networking Card for Career Fairs',
  description:
    'Turn introductions into opportunities. Instantly share your professional profile with recruiters using Career Tap.',
  keywords: [
    'Career Tap',
    'Digital Business Card',
    'Career Fairs',
    'Student Networking',
    'Rutgers',
    'Professional Profile',
    'QR Code Resume',
  ],
  authors: [{ name: 'Career Tap Team' }],
  openGraph: {
    title: 'Career Tap — Your Digital Networking Card',
    description:
      'Instantly share your professional profile with recruiters at career fairs.',
    url:
      process.env.NODE_ENV === 'production'
        ? 'https://career-tap.vercel.app'
        : 'http://localhost:3000',
    siteName: 'Career Tap',
    images: [
      {
        url: '/og-image.png', // optional social preview image
        width: 1200,
        height: 630,
        alt: 'Career Tap — Your Digital Networking Card',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Career Tap — Your Digital Networking Card',
    description:
      'Tap. Connect. Grow. Share your professional profile instantly.',
    images: ['/og-image.png'],
    creator: '@careertap',
  },
  icons: {
    icon: '/icon.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  themeColor: '#9333ea',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={jakarta.variable}>
      <body
        className={`${jakarta.className} bg-white text-black dark:bg-gray-900 dark:text-white transition-colors duration-300 font-body`}
      >
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <AuthProvider>
            <Navbar />
            <main className="min-h-screen">{children}</main>

            <footer className="py-6 border-t border-gray-200 dark:border-gray-800">
              <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-gray-500 dark:text-gray-400">
                <span>© {new Date().getFullYear()} Career Tap. All rights reserved.</span>
                <div className="flex items-center gap-5">
                  <Link href="/privacy" className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                    Privacy Policy
                  </Link>
                  <Link href="/terms" className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                    Terms of Service
                  </Link>
                  <a href="mailto:support@career-tap.app" className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                    Contact
                  </a>
                </div>
              </div>
            </footer>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
