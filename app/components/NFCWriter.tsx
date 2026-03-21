'use client';

import { useState, useEffect } from 'react';
import { Nfc, Wallet, Share2 } from 'lucide-react';
import { analytics, logEvent } from '@/lib/firebase';

interface NFCWriterProps {
  url: string;
}

export default function NFCWriter({ url }: NFCWriterProps) {
  const [isWriting, setIsWriting] = useState(false);
  const [status, setStatus] = useState('');
  const [isSupported, setIsSupported] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent || navigator.vendor;
    if (/iPad|iPhone|iPod/.test(ua)) setIsIOS(true);
    if ('NDEFWriter' in window || 'NDEFReader' in window) setIsSupported(true);
  }, []);

  const writeNFC = async () => {
    if (!('NDEFWriter' in window)) {
      setStatus('NFC not supported on this device/browser.');
      return;
    }

    try {
      setIsWriting(true);
      setStatus('Hold your phone near an NFC tag…');

      // @ts-ignore — experimental Web NFC API
      const writer = new NDEFWriter();
      await writer.write({ records: [{ recordType: 'url', data: url }] });

      setStatus('NFC tag written successfully!');
      if (analytics) logEvent(analytics, 'nfc_write_success', { url });
      setTimeout(() => setStatus(''), 4000);
    } catch (err) {
      setStatus('Failed to write tag. Try again.');
      if (analytics) logEvent(analytics, 'nfc_write_fail', { message: String(err) });
    } finally {
      setIsWriting(false);
    }
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Career Tap Profile',
          text: 'Check out my Career Tap card!',
          url,
        });
        if (analytics) logEvent(analytics, 'share_profile_tap', { url });
      } else {
        await navigator.clipboard.writeText(url);
        setStatus('Link copied to clipboard!');
        setTimeout(() => setStatus(''), 3000);
      }
    } catch {
      // User cancelled share — no action needed
    }
  };

  // ---------- iPhone / unsupported NFC fallback ----------
  if (isIOS || !isSupported) {
    return (
      <div className="p-5 bg-gray-100 dark:bg-gray-900 rounded-2xl text-center space-y-3 shadow-md border border-white/10">
        <Wallet className="w-8 h-8 mx-auto text-purple-500" />
        <p className="font-semibold text-gray-900 dark:text-white">Share Your Card</p>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Tap the button below to instantly share your Career Tap profile.
        </p>
        <div className="flex flex-col gap-3 items-center justify-center mt-3">
          <button
            onClick={handleShare}
            className="w-full px-5 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <Share2 className="w-5 h-5" /> Tap to Share
          </button>
          <button
            disabled
            className="w-full px-5 py-3 bg-gray-200 dark:bg-gray-800 text-gray-400 dark:text-gray-500 rounded-xl font-semibold cursor-not-allowed flex items-center justify-center gap-2 border border-gray-300 dark:border-gray-700"
          >
            <Wallet className="w-5 h-5" /> Apple Wallet — Coming Soon
          </button>
        </div>
        {status && (
          <p className="text-sm text-green-600 dark:text-green-400 mt-2">{status}</p>
        )}
      </div>
    );
  }

  // ---------- Android NFC writer ----------
  return (
    <div className="p-6 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-[#1b1f2a] dark:to-[#1b1f2a] rounded-2xl text-center shadow-md border border-white/10 space-y-3">
      <button
        onClick={writeNFC}
        disabled={isWriting}
        className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
      >
        <Nfc className="w-5 h-5" />
        {isWriting ? 'Writing…' : 'Write to NFC Tag'}
      </button>

      <button
        onClick={handleShare}
        className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
      >
        <Share2 className="w-5 h-5" /> Tap to Share
      </button>

      {status && (
        <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">{status}</p>
      )}
    </div>
  );
}
