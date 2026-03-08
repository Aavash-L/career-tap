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
      setStatus('❌ NFC not supported on this device/browser.');
      return;
    }

    try {
      setIsWriting(true);
      setStatus('📲 Hold your phone near an NFC tag…');

      // @ts-ignore — experimental Web NFC API
      const writer = new NDEFWriter();
      await writer.write({ records: [{ recordType: 'url', data: url }] });

      setStatus('✅ NFC tag written successfully!');
      if (analytics) logEvent(analytics, 'nfc_write_success', { url });
      setTimeout(() => setStatus(''), 4000);
    } catch (err) {
      console.error('NFC write failed:', err);
      setStatus('⚠️ Failed to write tag. Try again.');
      if (analytics) logEvent(analytics, 'nfc_write_fail', { message: String(err) });
    } finally {
      setIsWriting(false);
    }
  };

  // --- new Web Share feature ---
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
        alert('🔗 Link copied to clipboard!');
      }
    } catch (err) {
      console.error('Share failed:', err);
    }
  };

  // ---------- iPhone / unsupported NFC fallback ----------
  if (isIOS || !isSupported) {
    return (
      <div className="p-5 bg-gray-100 dark:bg-gray-900 rounded-2xl text-center space-y-3 shadow-md border border-white/10">
        <Wallet className="w-8 h-8 mx-auto text-purple-500" />
        <p className="font-semibold">Add to Apple Wallet</p>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Web NFC isn’t supported on iPhone.<br />
          You can add your Career Tap card to Wallet or share it directly.
        </p>
        <div className="flex flex-col gap-3 items-center justify-center mt-3">
          <button
            onClick={() => alert("Creating a real Apple Wallet pass requires an Apple Developer Account and signed .pkpass certificates. For this web demo, this feature is simulated.")}
            className="w-full px-5 py-3 bg-gray-900 border border-gray-700 text-white rounded-xl font-semibold hover:bg-gray-800 transition-all text-center flex items-center justify-center gap-2"
          >
            <Wallet className="w-5 h-5" /> Add to Apple Wallet
          </button>
          <button
            onClick={handleShare}
            className="w-full px-5 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <Share2 className="w-5 h-5" /> Tap to Share
          </button>
        </div>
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
        <p
          className={`mt-3 text-sm ${status.includes('✅') ? 'text-green-600' : 'text-gray-600'
            }`}
        >
          {status}
        </p>
      )}
    </div>
  );
}
