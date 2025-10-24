'use client';

import { useState } from 'react';
import { db, analytics, logEvent } from '@/lib/firebase';
import { doc, updateDoc, increment, arrayUnion } from 'firebase/firestore';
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

  const handleCopy = async () => {
    const baseUrl =
      process.env.NEXT_PUBLIC_BASE_URL || 'https://career-tap.vercel.app';
    const link = `${baseUrl}/profile/${profile.username}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    await logClick('copy_link');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveContact = () => {
    const vcard = `BEGIN:VCARD
VERSION:3.0
FN:${profile.name}
EMAIL:${profile.email}
TEL:${profile.phone || ''}
URL:${profile.linkedin || ''}
NOTE:${profile.bio}
END:VCARD`;
    const blob = new Blob([vcard], { type: 'text/vcard' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${profile.name.replace(/\s+/g, '_')}.vcf`;
    a.click();
    logClick('save_contact');
  };

  const handleResumeClick = async () => {
    if (!profile.resumeUrl) return;
    await logClick('resume');
    window.open(profile.resumeUrl, '_blank');
  };

  return (
    <div className="bg-white rounded-3xl shadow-2xl overflow-hidden max-w-2xl mx-auto w-full sm:w-[95%] md:w-[90%] transition-all">
      {/* Banner */}
      <div className="h-28 sm:h-32 bg-gradient-to-r from-purple-600 via-pink-500 to-blue-600" />

      {/* Content */}
      <div className="px-4 sm:px-6 pb-6 -mt-14 sm:-mt-16">
        {/* Profile Picture */}
        <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full shadow-xl mb-4 border-4 border-white overflow-hidden bg-gray-100 mx-auto">
          {profile.photoUrl ? (
            <img
              src={profile.photoUrl}
              alt={profile.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <User className="w-16 h-16 text-gray-400 m-auto mt-8" />
          )}
        </div>

        {/* Info */}
        <div className="text-center">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1 break-words">
            {profile.name}
          </h1>
          <p className="text-base sm:text-lg text-gray-700 mb-2">
            {profile.major} • {profile.school}
          </p>
          <p className="text-xs sm:text-sm text-gray-600 mb-4">
            Class of {profile.graduationYear}
          </p>
          <p className="text-sm sm:text-base text-gray-800 mb-6 leading-relaxed px-1">
            {profile.bio}
          </p>
        </div>

        {/* Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          {profile.linkedin && (
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => logClick('linkedin')}
              className="flex items-center justify-center gap-2 py-3 px-4 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-colors font-semibold"
            >
              <Linkedin className="w-5 h-5" /> Connect
            </a>
          )}
          <button
            onClick={handleSaveContact}
            className="flex items-center justify-center gap-2 py-3 px-4 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors font-semibold"
          >
            <Download className="w-5 h-5" /> Save Contact
          </button>
        </div>

        {/* Resume */}
        {profile.resumeUrl && (
          <button
            onClick={handleResumeClick}
            className="w-full mb-6 py-3 px-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <Download className="w-5 h-5" />
            View / Download Resume
          </button>
        )}

        {/* Contact Info */}
        <div className="space-y-3 mb-6">
          <a
            href={`mailto:${profile.email}`}
            onClick={() => logClick('email')}
            className="flex items-center gap-3 text-gray-800 hover:text-purple-600 transition-colors break-all"
          >
            <Mail className="w-5 h-5" /> <span>{profile.email}</span>
          </a>
          {profile.phone && (
            <a
              href={`tel:${profile.phone}`}
              onClick={() => logClick('phone')}
              className="flex items-center gap-3 text-gray-800 hover:text-purple-600 transition-colors"
            >
              <Phone className="w-5 h-5" /> <span>{profile.phone}</span>
            </a>
          )}
        </div>

        {/* Copy + QR Code */}
        {!isPreview && (
          <>
            <button
              onClick={handleCopy}
              className="w-full py-3 px-4 bg-gray-100 text-gray-800 rounded-xl hover:bg-gray-200 transition-colors font-semibold flex items-center justify-center gap-2"
            >
              {copied ? (
                <Check className="w-5 h-5 text-green-600" />
              ) : (
                <Copy className="w-5 h-5" />
              )}
              {copied ? 'Link Copied!' : 'Copy Profile Link'}
            </button>

            <div
              className="mt-6 flex flex-col items-center"
              onClick={() => logClick('qr')}
            >
              <p className="text-gray-700 font-medium mb-3">Share via QR Code</p>
              <QRCodeGenerator
                url={`${
                  process.env.NEXT_PUBLIC_BASE_URL ||
                  'https://career-tap.vercel.app'
                }/profile/${profile.username}`}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
