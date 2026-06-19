'use client';

import { useState } from 'react';
import { db, analytics, logEvent } from '@/lib/firebase';
import { doc, updateDoc, increment, arrayUnion } from 'firebase/firestore';
import { motion } from 'framer-motion';
import QRCodeGenerator from './QRCodeGenerator';
import {
  User,
  Mail,
  Phone,
  ExternalLink,
  Download,
  Copy,
  Check,
  Linkedin,
  Globe,
  Link as LinkIcon,
} from 'lucide-react';

export default function ProfileCard({ profile, isPreview = false }: any) {
  const [copied, setCopied] = useState(false);

  // 🔹 Unified click tracker with Firestore + Analytics
  const logClick = async (type: string) => {
    if (!profile?.uid) return;
    try {
      await updateDoc(doc(db, 'users', profile.uid), {
        clicks: increment(1),
        clickHistory: arrayUnion({
          type,
          timestamp: new Date().toISOString(),
        }),
      });

      // Optional analytics event
      if (analytics) logEvent(analytics, 'link_click', { type, username: profile.username });
    } catch (err) {
      console.error(`Error tracking ${type} click:`, err);
    }
  };

  const handleCopy = () => {
    const baseUrl =
      process.env.NEXT_PUBLIC_BASE_URL || 'https://career-tap.vercel.app';
    const link = `${baseUrl}/profile/${profile.username}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    logClick('copy_link'); // fire-and-forget
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveContact = () => {
    const vcard = `BEGIN:VCARD
VERSION:3.0
FN:${profile.name || ''}
EMAIL:${profile.email || ''}
TEL:${profile.phone || ''}
URL:${profile.linkedin || ''}
NOTE:${profile.bio || ''}
END:VCARD`;
    const blob = new Blob([vcard], { type: 'text/vcard' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(profile.name || 'contact').replace(/\s+/g, '_')}.vcf`;
    a.click();
    logClick('save_contact');
  };

  const handleResumeClick = () => {
    if (!profile.resumeUrl || profile.resumeUrl === '#') return;
    logClick('resume'); // fire-and-forget
    window.open(profile.resumeUrl, '_blank');
  };

  const handlePortfolioClick = () => {
    if (!profile.portfolioUrl) return;
    logClick('portfolio'); // fire-and-forget
    window.open(profile.portfolioUrl, '_blank');
  };

  const handleCustomLinkClick = (label: string, url: string) => {
    logClick(`custom_${label}`); // fire-and-forget
    window.open(url, '_blank');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, type: "spring", bounce: 0.4 }}
      className="bg-white dark:bg-[#111827] rounded-3xl shadow-2xl overflow-hidden max-w-2xl mx-auto w-full sm:w-[95%] md:w-[90%] border border-gray-100 dark:border-gray-800"
    >
      {/* Banner */}
      <div className="h-28 sm:h-36 bg-gradient-to-r from-purple-600 via-pink-500 to-blue-600 relative overflow-hidden">
        <motion.div
          animate={{ rotate: 360, scale: [1, 1.2, 1] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -top-20 -right-20 w-64 h-64 bg-white/10 rounded-full blur-3xl"
        />
      </div>

      {/* Content */}
      <div className="px-5 sm:px-8 pb-8 -mt-14 sm:-mt-16 relative z-10">
        {/* Profile Picture */}
        <motion.div
          whileHover={{ scale: 1.05, rotate: -3 }}
          className="w-28 h-28 sm:w-32 sm:h-32 rounded-full shadow-2xl mb-5 border-4 border-white dark:border-[#111827] overflow-hidden bg-gray-100 dark:bg-gray-800 mx-auto relative group"
        >
          {profile.photoUrl ? (
            <img
              src={profile.photoUrl}
              alt={profile.name}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
          ) : (
            <User className="w-16 h-16 text-gray-400 dark:text-gray-500 m-auto mt-8 sm:mt-10" />
          )}
        </motion.div>

        {/* Info */}
        <div className="text-center mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-1 break-words">
            {profile.name}
          </h1>
          {(profile.major || profile.school) && (
            <p className="text-base sm:text-lg font-semibold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 mb-2">
              {[profile.major, profile.school].filter(Boolean).join(' • ')}
            </p>
          )}
          {profile.graduationYear && (
            <div className="inline-block px-3 py-1 bg-gray-100 dark:bg-gray-800 rounded-full text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400 mb-4">
              Class of {profile.graduationYear}
            </div>
          )}
          <p className="text-sm sm:text-base text-gray-700 dark:text-gray-300 leading-relaxed px-2 font-medium">
            {profile.bio}
          </p>
        </div>

        {/* Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
          {profile.linkedin && (
            <motion.a
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.97 }}
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => logClick('linkedin')}
              className="flex items-center justify-center gap-2 py-3.5 px-4 bg-[#0a66c2] text-white rounded-xl shadow-md hover:shadow-lg transition-all font-bold"
            >
              <Linkedin className="w-5 h-5" /> Connect via LinkedIn
            </motion.a>
          )}
          {profile.portfolioUrl && (
            <motion.button
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={handlePortfolioClick}
              className="flex items-center justify-center gap-2 py-3.5 px-4 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-xl shadow-md hover:shadow-lg transition-all font-bold"
            >
              <Globe className="w-5 h-5" /> Portfolio
            </motion.button>
          )}
          <motion.button
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleSaveContact}
            className="flex items-center justify-center gap-2 py-3.5 px-4 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 rounded-xl shadow-md hover:shadow-lg transition-all font-bold"
          >
            <Download className="w-5 h-5" /> Save Contact
          </motion.button>
        </div>

        {/* Custom Links */}
        {profile.customLinks?.length > 0 && (
          <div className="space-y-3 mb-8">
            {profile.customLinks.map((link: { label: string; url: string }, i: number) => (
              link.url && (
                <motion.button
                  key={i}
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleCustomLinkClick(link.label, link.url)}
                  className="w-full flex items-center justify-between gap-3 py-3.5 px-4 bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white rounded-xl shadow-sm hover:shadow-md transition-all font-semibold"
                >
                  <div className="flex items-center gap-2">
                    <LinkIcon className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
                    <span>{link.label || 'Link'}</span>
                  </div>
                  <ExternalLink className="w-4 h-4 text-gray-400 shrink-0" />
                </motion.button>
              )
            ))}
          </div>
        )}

        {/* Resume */}
        {profile.resumeUrl && profile.resumeUrl !== '#' && (
          <motion.button
            whileHover={{ scale: 1.02, boxShadow: "0px 10px 30px -10px rgba(147, 51, 234, 0.5)" }}
            whileTap={{ scale: 0.98 }}
            onClick={handleResumeClick}
            className="w-full mb-8 py-4 px-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-bold text-lg hover:shadow-glow transition-all flex items-center justify-center gap-2"
          >
            <ExternalLink className="w-5 h-5" />
            View Full Resume
          </motion.button>
        )}

        {/* Contact Info */}
        <div className="space-y-4 mb-8 bg-gray-50 dark:bg-gray-800/50 p-5 rounded-2xl border border-gray-100 dark:border-gray-800">
          <a
            href={`mailto:${profile.email}`}
            onClick={() => logClick('email')}
            className="flex items-center gap-4 text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition-colors break-all group"
          >
            <div className="p-2.5 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 group-hover:scale-110 transition-transform">
              <Mail className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <span className="font-medium">{profile.email}</span>
          </a>
          {profile.phone && (
            <a
              href={`tel:${profile.phone}`}
              onClick={() => logClick('phone')}
              className="flex items-center gap-4 text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition-colors group"
            >
              <div className="p-2.5 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 group-hover:scale-110 transition-transform">
                <Phone className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <span className="font-medium">{profile.phone}</span>
            </a>
          )}
        </div>

        {/* Copy + QR Code */}
        {!isPreview && (
          <>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleCopy}
              className="w-full py-4 px-4 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors font-bold flex items-center justify-center gap-2 border border-gray-200 dark:border-gray-700"
            >
              {copied ? (
                <Check className="w-5 h-5 text-green-600 dark:text-green-400" />
              ) : (
                <Copy className="w-5 h-5" />
              )}
              {copied ? 'Link Copied Successfully!' : 'Copy Profile Link'}
            </motion.button>

            <motion.div
              whileHover={{ scale: 1.02 }}
              className="mt-8 flex flex-col items-center p-6 bg-white dark:bg-[#1b1f2a] rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm transition-all hover:shadow-md cursor-pointer"
              onClick={() => logClick('qr')}
            >
              <p className="text-gray-900 dark:text-white font-bold mb-4 text-lg">Scan to Connect</p>
              <div className="p-4 bg-white rounded-2xl shadow-inner border border-gray-100">
                <QRCodeGenerator
                  url={`${process.env.NEXT_PUBLIC_BASE_URL ||
                    'https://career-tap.vercel.app'
                    }/profile/${profile.username}`}
                />
              </div>
            </motion.div>
          </>
        )}
      </div>

      {/* Sticky Mobile Action Bar */}
      {!isPreview && (
        <div className="fixed bottom-0 left-0 right-0 p-4 pb-safe bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-t border-gray-200 dark:border-gray-800 sm:hidden z-[100] animate-in slide-in-from-bottom-6">
          <div className="flex gap-3 max-w-md mx-auto">
            {profile.linkedin && (
              <button
                onClick={() => {
                  logClick('linkedin');
                  window.open(profile.linkedin, '_blank');
                }}
                className="flex-1 flex items-center justify-center gap-2 py-3.5 px-3 bg-[#0a66c2] text-white rounded-xl shadow-md font-bold text-sm transition-all active:scale-95"
              >
                <Linkedin className="w-5 h-5" /> Connect
              </button>
            )}
            {profile.portfolioUrl && (
              <button
                onClick={handlePortfolioClick}
                className="flex-1 flex items-center justify-center gap-2 py-3.5 px-3 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-xl shadow-md font-bold text-sm transition-all active:scale-95"
              >
                <Globe className="w-5 h-5" /> Portfolio
              </button>
            )}
            <button
              onClick={handleSaveContact}
              className="flex-1 flex items-center justify-center gap-2 py-3.5 px-3 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 rounded-xl shadow-md font-bold text-sm transition-all active:scale-95"
            >
              <Download className="w-5 h-5" /> Save Contact
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
}
