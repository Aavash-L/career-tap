// app/page.tsx
'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Zap, ArrowRight, QrCode } from 'lucide-react';
import QRCode from 'react-qr-code';
import { motion, Variants, useReducedMotion, useInView } from 'framer-motion';
import { analytics, logEvent } from '@/lib/firebase';
import { cn } from '@/lib/utils';
import ProfileCard from './components/ProfileCard';

const MOCK_PROFILE = {
  name: 'Jane Doe',
  username: 'jane',
  school: 'University of Technology',
  major: 'Computer Science',
  graduationYear: '2025',
  bio: 'Aspiring Software Engineer passionate about 3D interfaces and full-stack development. Scan the QR code to connect!',
  email: 'jane.demo@example.com',
  linkedin: 'https://linkedin.com',
  verified: true,
  resumeUrl: '#',
};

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
  const prefersReducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const cardInView = useInView(cardRef, { once: false });
  const demoLink = `${process.env.NEXT_PUBLIC_BASE_URL || 'https://career-tap.vercel.app'}/demo`;
  const signupLink = `${process.env.NEXT_PUBLIC_BASE_URL || 'https://career-tap.vercel.app'}/signup`;

  useEffect(() => {
    if (analytics) logEvent(analytics, 'page_view', { page: 'landing' });
  }, []);

  return (
    <div className="min-h-screen flex flex-col justify-between bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-[#0e1117] dark:via-[#0e1117] dark:to-[#0e1117] text-gray-900 dark:text-gray-100 transition-colors duration-300">
      <motion.section
        variants={staggerContainer}
        initial={prefersReducedMotion ? 'show' : 'hidden'}
        animate="show"
        className="flex flex-col items-center justify-center px-6 py-20 sm:py-32 relative overflow-hidden flex-grow"
      >
        <div className="absolute inset-0 opacity-[0.05] bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-purple-400 via-custom-pink to-custom-blue"></div>

        <div className="relative z-10 max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 lg:gap-8 items-center w-full">
          {/* Left Text Content */}
          <motion.div className="flex flex-col items-center lg:items-start text-center lg:text-left" variants={staggerContainer}>
            <motion.div variants={fadeInUp} className="flex items-center gap-2 mb-6 cursor-default bg-white/50 dark:bg-gray-800/50 backdrop-blur-md px-4 py-2 rounded-full border border-purple-100 dark:border-purple-900/30">
              <motion.div whileHover={{ rotate: 15, scale: 1.1 }} transition={{ type: "spring", stiffness: 300 }}>
                <Zap className="w-5 h-5 text-custom-purple dark:text-purple-400 drop-shadow-glow" />
              </motion.div>
              <span className="font-bold tracking-wide text-sm text-gray-800 dark:text-gray-200 uppercase">Career Tap</span>
            </motion.div>

            <motion.h1 variants={fadeInUp} className="text-5xl sm:text-6xl md:text-7xl font-extrabold mb-6 leading-[1.1] bg-gradient-to-r from-custom-purple to-custom-pink bg-clip-text text-transparent drop-shadow-sm">
              Your Digital<br />Networking Card. ⚡
            </motion.h1>

            <motion.p variants={fadeInUp} className="text-lg sm:text-xl text-gray-600 dark:text-gray-400 mb-10 max-w-xl font-medium leading-relaxed">
              Create a digital networking card and share it instantly at career fairs — no paper, no fumbling, just one tap or scan.
            </motion.p>

            <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
              <motion.button
                whileHover={{ scale: 1.05, boxShadow: "0px 10px 30px -10px rgba(147, 51, 234, 0.5)" }}
                whileTap={{ scale: 0.95 }}
                onClick={() => router.push('/signup')}
                className="px-8 py-4 bg-gradient-to-r from-custom-purple to-custom-pink text-white rounded-2xl font-bold text-lg hover:shadow-glow transition-all flex items-center justify-center gap-2 relative overflow-hidden group w-full sm:w-auto"
              >
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out" />
                <span className="relative z-10">Get Started Free</span>
                <ArrowRight className="w-5 h-5 relative z-10" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => router.push('/demo')}
                className="px-8 py-4 bg-white/60 dark:bg-gray-800/60 backdrop-blur-md border border-gray-200/50 dark:border-gray-700/50 text-gray-900 dark:text-white rounded-2xl font-bold text-lg shadow-sm hover:shadow-lg transition-all w-full sm:w-auto flex justify-center"
              >
                View Demo
              </motion.button>
            </motion.div>
          </motion.div>

          {/* Right 3D Visual Anchor */}
          <motion.div
            ref={cardRef}
            variants={fadeInUp}
            className="hidden lg:flex justify-center items-center perspective-[2000px] relative w-full h-full min-h-[500px]"
          >
            {/* Ambient Background Glow for the Card */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-full blur-[100px] pointer-events-none" />

            <motion.div
              animate={(!prefersReducedMotion && cardInView) ? {
                rotateY: [-5, 5, -5],
                rotateX: [2, 8, 2],
                y: [-15, 15, -15]
              } : {}}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="relative z-10 w-full max-w-[400px] pointer-events-none transform-style-preserve-3d"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <div
                className="absolute inset-0 bg-gradient-to-br from-white/40 to-white/10 dark:from-white/10 dark:to-white/5 rounded-[2.5rem] blur-xl opacity-50 -z-10"
                style={{ transform: 'translateZ(-20px)' }}
              />
              <ProfileCard profile={MOCK_PROFILE} isPreview={true} />
            </motion.div>
          </motion.div>
        </div>

        {/* Floating background elements for 3D feel */}
        <motion.div
          animate={prefersReducedMotion ? {} : { y: [0, -20, 0], rotate: [0, 5, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-20 left-[10%] w-32 h-32 bg-purple-500/10 rounded-full blur-3xl"
        />
        <motion.div
          animate={prefersReducedMotion ? {} : { y: [0, 20, 0], rotate: [0, -5, 0] }}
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

      {/* How It Works */}
      <section className="px-6 py-20 sm:py-28 bg-white/60 dark:bg-[#111827]/60 backdrop-blur-xl border-y border-white/20 dark:border-gray-800/30 transition-colors duration-300">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="text-center mb-14"
          >
            <motion.h2 variants={fadeInUp} className="text-4xl sm:text-5xl font-extrabold mb-4 bg-gradient-to-r from-custom-purple to-custom-pink bg-clip-text text-transparent">
              How It Works
            </motion.h2>
            <motion.p variants={fadeInUp} className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              From setup to share in under two minutes.
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="grid sm:grid-cols-5 gap-6 items-start"
          >
            {[
              { step: '1', title: 'Create a Profile', desc: 'Sign up and fill in your name, school, major, and bio.', icon: '✍️' },
              { step: '2', title: 'Add Your Links', desc: 'Connect your LinkedIn, resume, portfolio, and any other professional links.', icon: '🔗' },
              { step: '3', title: 'Get Your QR Code', desc: 'Your unique QR code and shareable link are instantly generated.', icon: '📲' },
              { step: '4', title: 'Share at Events', desc: 'Let recruiters scan your code or tap your phone at career fairs.', icon: '🤝' },
              { step: '5', title: 'Track Engagement', desc: 'See who viewed your profile and which links they clicked.', icon: '📈' },
            ].map((item, i) => (
              <motion.div
                key={item.step}
                variants={fadeInUp}
                whileHover={{ y: -6 }}
                className="flex flex-col items-center text-center relative"
              >
                {i < 4 && (
                  <div className="hidden sm:block absolute top-8 left-[60%] w-full h-px border-t-2 border-dashed border-purple-200 dark:border-purple-800/50 z-0" />
                )}
                <div className="relative z-10 w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center shadow-lg mb-4 text-2xl">
                  {item.icon}
                </div>
                <span className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase tracking-widest mb-1">Step {item.step}</span>
                <h3 className="font-bold text-gray-900 dark:text-white mb-2">{item.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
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
              className="bg-white p-6 sm:p-8 rounded-3xl shadow-3d border border-purple-100 dark:border-purple-900/30 relative group flex items-center justify-center"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-custom-purple to-custom-pink opacity-0 group-hover:opacity-10 rounded-3xl transition-opacity duration-300" />
              <QRCode value={signupLink} size={180} />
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
