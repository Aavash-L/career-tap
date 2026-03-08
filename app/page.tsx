// app/page.tsx
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Zap, ArrowRight, QrCode } from 'lucide-react';
import QRCode from 'react-qr-code';
import { motion, Variants } from 'framer-motion';
import { analytics, logEvent } from '@/lib/firebase';
import { cn } from '@/lib/utils';

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.15 }
  }
};

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } }
};

export default function LandingPage() {
  const router = useRouter();
  const demoLink = `${process.env.NEXT_PUBLIC_BASE_URL || 'https://career-tap.vercel.app'}/demo`;
  const signupLink = `${process.env.NEXT_PUBLIC_BASE_URL || 'https://career-tap.vercel.app'}/signup`;

  useEffect(() => {
    if (analytics) logEvent(analytics, 'page_view', { page: 'landing' });
  }, []);

  return (
    <div className="min-h-screen flex flex-col justify-between bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-[#0e1117] dark:via-[#0e1117] dark:to-[#0e1117] text-gray-900 dark:text-gray-100 transition-colors duration-300">
      <motion.section
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="flex flex-col items-center justify-center text-center px-6 py-24 sm:py-32 relative overflow-hidden flex-grow"
      >
        <div className="absolute inset-0 opacity-[0.05] bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-purple-400 via-custom-pink to-custom-blue"></div>
        <motion.div className="relative z-10 max-w-3xl" variants={staggerContainer}>
          <motion.div variants={fadeInUp} className="flex items-center justify-center gap-2 mb-6 cursor-default">
            <motion.div whileHover={{ rotate: 15, scale: 1.1 }} transition={{ type: "spring", stiffness: 300 }}>
              <Zap className="w-8 h-8 text-custom-purple dark:text-purple-400 drop-shadow-glow" />
            </motion.div>
            <span className="text-3xl sm:text-4xl font-bold tracking-tight">Career Tap</span>
          </motion.div>

          <motion.h1 variants={fadeInUp} className="text-4xl sm:text-6xl md:text-7xl font-extrabold mb-6 leading-tight bg-gradient-to-r from-custom-purple to-custom-pink bg-clip-text text-transparent drop-shadow-sm">
            Connect Smarter.<br />Share Instantly. ⚡
          </motion.h1>

          <motion.p variants={fadeInUp} className="text-lg sm:text-xl md:text-2xl text-gray-700 dark:text-gray-300 mb-10 max-w-2xl mx-auto font-medium">
            Your all-in-one digital networking card built for modern students and professionals.
          </motion.p>

          <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row justify-center gap-4">
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: "0px 10px 30px -10px rgba(147, 51, 234, 0.5)" }}
              whileTap={{ scale: 0.95 }}
              onClick={() => router.push('/login')}
              className="px-8 py-4 bg-gradient-to-r from-custom-purple to-custom-pink text-white rounded-2xl font-bold text-lg hover:shadow-glow transition-all flex items-center justify-center gap-2 relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out" />
              <span className="relative z-10">Get Started</span>
              <ArrowRight className="w-5 h-5 relative z-10" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => router.push('/demo')}
              className="px-8 py-4 bg-white/50 dark:bg-gray-900/50 backdrop-blur-md border border-gray-200/50 dark:border-gray-700/50 rounded-2xl font-bold text-lg shadow-sm hover:shadow-3d transition-all"
            >
              View Demo
            </motion.button>
          </motion.div>
        </motion.div>

        {/* Floating background elements for 3D feel */}
        <motion.div
          animate={{ y: [0, -20, 0], rotate: [0, 5, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-20 left-[10%] w-32 h-32 bg-purple-500/10 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ y: [0, 20, 0], rotate: [0, -5, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-20 right-[10%] w-40 h-40 bg-pink-500/10 rounded-full blur-3xl"
        />
      </motion.section>

      <section className="px-6 py-20 sm:py-32 bg-white/40 dark:bg-[#1b1f2a]/40 backdrop-blur-xl border-y border-white/20 dark:border-gray-800/30 transition-colors duration-300">
        <div className="max-w-5xl mx-auto grid sm:grid-cols-3 gap-8 text-center">
          {[
            { title: 'QR & NFC', desc: 'Instantly connect with recruiters at any event without hassle.', icon: '📱' },
            { title: 'Live Analytics', desc: 'Track profile views, clicks, and engagement seamlessly.', icon: '📈' },
            { title: 'Verified Profiles', desc: 'Showcase trust and authenticity to stand out.', icon: '✅' },
          ].map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.15 }}
              whileHover={{ y: -10, scale: 1.02 }}
              className="p-8 bg-white/80 dark:bg-[#111827]/80 backdrop-blur-md rounded-3xl shadow-lg border border-white/30 dark:border-gray-700/30 transition-all hover:shadow-3d"
            >
              <div className="text-4xl mb-4">{f.icon}</div>
              <h3 className="text-2xl font-bold mb-3 bg-gradient-to-r from-custom-purple to-custom-pink bg-clip-text text-transparent">
                {f.title}
              </h3>
              <p className="text-gray-700 dark:text-gray-300 font-medium">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="px-6 py-24 sm:py-32 bg-gradient-to-br from-purple-50/50 via-pink-50/50 to-blue-50/50 dark:from-[#111827] dark:via-[#0e1117] dark:to-[#111827] text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.05] bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-custom-purple via-custom-pink to-custom-blue"></div>
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          variants={staggerContainer}
          className="relative z-10 max-w-4xl mx-auto flex flex-col items-center"
        >
          <motion.h2 variants={fadeInUp} className="text-4xl sm:text-5xl font-extrabold mb-6 bg-gradient-to-r from-custom-purple to-custom-pink bg-clip-text text-transparent">
            Join the Beta 🚀
          </motion.h2>
          <motion.p variants={fadeInUp} className="text-lg text-gray-700 dark:text-gray-300 mb-12 max-w-2xl font-medium">
            Scan the QR code below or click the button to claim your professional digital identity.
          </motion.p>

          <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row items-center justify-center gap-10">
            <motion.div
              whileHover={{ scale: 1.05, rotateY: 10, rotateX: 5 }}
              className="bg-white dark:bg-[#1b1f2a] p-8 rounded-3xl shadow-3d border border-purple-100 dark:border-purple-900/30 relative group"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-custom-purple to-custom-pink opacity-0 group-hover:opacity-10 rounded-3xl transition-opacity duration-300" />
              <QRCode value={signupLink} size={180} fgColor="currentColor" className="text-gray-900 dark:text-white" />
            </motion.div>

            <motion.button
              whileHover={{ scale: 1.05, boxShadow: "0px 10px 30px -10px rgba(147, 51, 234, 0.5)" }}
              whileTap={{ scale: 0.95 }}
              onClick={() => router.push('/signup')}
              className="px-8 py-5 bg-gradient-to-r from-custom-purple to-custom-pink text-white rounded-2xl font-bold text-xl hover:shadow-glow transition-all flex items-center gap-3 relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out" />
              <span className="relative z-10">Join the Beta</span>
              <QrCode className="w-6 h-6 relative z-10" />
            </motion.button>
          </motion.div>
        </motion.div>
      </section>

      <footer className="text-center py-8 text-gray-500 dark:text-gray-500 font-medium text-sm border-t border-gray-200/40 dark:border-white/5 backdrop-blur-md">
        © {new Date().getFullYear()} Career Tap · Crafted for the Future ⚡
      </footer>
    </div>
  );
}
