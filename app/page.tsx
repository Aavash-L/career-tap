'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Zap, ArrowRight, QrCode } from 'lucide-react';
import QRCode from 'react-qr-code';
import { analytics, logEvent } from '@/lib/firebase'; // ✅ added this line

export default function LandingPage() {
  const router = useRouter();
  const demoLink = 'https://careertap.app/demo'; // you can replace this with your real domain later

  // ✅ Log Firebase Analytics page view
  useEffect(() => {
    if (analytics) logEvent(analytics, 'page_view', { page: 'landing' });
  }, []);

  return (
    <div className="min-h-screen flex flex-col justify-between bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-[#0e1117] dark:via-[#0e1117] dark:to-[#0e1117] text-gray-900 dark:text-gray-100 transition-colors duration-300">
      {/* Hero */}
      <section className="flex flex-col items-center justify-center text-center px-6 py-24 sm:py-32 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.05] bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-purple-400 via-pink-400 to-blue-400"></div>
        <div className="relative z-10 max-w-3xl">
          <div className="flex items-center justify-center gap-2 mb-6">
            <Zap className="w-8 h-8 text-purple-600 dark:text-purple-400" />
            <span className="text-3xl sm:text-4xl font-bold">Career Tap</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold mb-4 leading-tight bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            Connect Smarter. Share Instantly.⚡
          </h1>

          <p className="text-lg sm:text-xl text-gray-700 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
            Your all-in-one digital networking card built for students and professionals.
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <button
              onClick={() => router.push('/login')}
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all flex items-center gap-2"
            >
              Get Started
              <ArrowRight className="w-5 h-5" />
            </button>
            <button
              onClick={() => router.push('/dashboard')}
              className="px-6 py-3 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-xl font-semibold hover:shadow transition-all"
            >
              View Demo
            </button>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="px-6 py-16 sm:py-24 bg-white/60 dark:bg-[#1b1f2a]/60 backdrop-blur-sm transition-colors duration-300">
        <div className="max-w-5xl mx-auto grid sm:grid-cols-3 gap-8 text-center">
          {[
            { title: 'QR & NFC Sharing', desc: 'Instantly connect with recruiters at any event.' },
            { title: 'Live Analytics', desc: 'Track profile views, clicks, and engagement %. 📊' },
            { title: 'Verified Profiles', desc: 'Showcase trust and authenticity ✅' },
          ].map((f) => (
            <div
              key={f.title}
              className="p-6 bg-white dark:bg-[#0e1117] rounded-2xl shadow-md hover:shadow-lg transition-all"
            >
              <h3 className="text-xl font-bold mb-2 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                {f.title}
              </h3>
              <p className="text-gray-700 dark:text-gray-300">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* NEW: Join the Beta Section */}
      <section className="px-6 py-20 bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 dark:from-[#111827] dark:via-[#0e1117] dark:to-[#111827] text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.05] bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-purple-400 via-pink-400 to-blue-400"></div>
        <div className="relative z-10 max-w-4xl mx-auto flex flex-col items-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            Join the Beta 🚀
          </h2>
          <p className="text-gray-700 dark:text-gray-300 mb-8 max-w-2xl">
            Scan the QR code below or click to sign up for early access.  
            Be one of the first to experience the future of digital networking.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-8">
            <div className="bg-white dark:bg-[#1b1f2a] p-6 rounded-2xl shadow-lg">
              <QRCode value={demoLink} size={160} />
            </div>

            <button
              onClick={() => router.push('/signup')}
              className="px-6 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all flex items-center gap-2"
            >
              Join the Beta
              <QrCode className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="text-center py-6 text-gray-600 dark:text-gray-400 text-sm border-t border-gray-200/40 dark:border-white/10">
        © {new Date().getFullYear()} Career Tap · All Rights Reserved ⚡
      </footer>
    </div>
  );
}
