'use client';

import { useState, useEffect } from 'react';
import { Nfc, UserPlus2 } from 'lucide-react';
import { analytics, logEvent } from '@/lib/firebase';

interface NFCWriterProps {
  url: string;
}

export default function NFCWriter({ url }: NFCWriterProps) {
  const [isWriting, setIsWriting] = useState(false);
  const [status, setStatus] = useState('');
  const [isSupported, setIsSupported] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  // Detect iPhone vs Android + NFC support
  useEffect(() => {
    const ua = navigator.userAgent || navigator.vendor;
    if (/iPad|iPhone|iPod/.test(ua)) setIsIOS(true);
    if ('NDEFWriter' in window || 'NDEFReader' in window) setIsSupported(true);
  }, []);

  // Android NFC writer logic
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

  // iPhone or unsupported browser fallback → Save Contact button
  if (isIOS || !isSupported) {
    return (
      <div className="p-5 bg-gray-100 dark:bg-gray-900 rounded-2xl text-center space-y-3 shadow-md border border-white/10">
        <UserPlus2 className="w-8 h-8 mx-auto text-purple-500" />
        <p className="font-semibold">Save Contact</p>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Web NFC isn’t supported on iPhone.<br />
          You can save your Career Tap card to Contacts instead.
        </p>
        <a
          href="/api/vcard"
          className="inline-block mt-3 px-5 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
        >
          Save Contact
        </a>
      </div>
    );
  }

  // Android NFC writer card
  return (
    <div className="p-6 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-[#1b1f2a] dark:to-[#1b1f2a] rounded-2xl text-center shadow-md border border-white/10">
      <button
        onClick={writeNFC}
        disabled={isWriting}
        className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
      >
        <Nfc className="w-5 h-5" />
        {isWriting ? 'Writing…' : 'Write to NFC Tag'}
      </button>
      {status && (
        <p
          className={`mt-3 text-sm ${
            status.includes('✅') ? 'text-green-600' : 'text-gray-600'
          }`}
        >
          {status}
        </p>
      )}
    </div>
  );
}
