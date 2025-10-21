'use client';

import { useState, useEffect } from 'react';
import { Nfc } from 'lucide-react';

interface NFCWriterProps {
  url: string;
}

export default function NFCWriter({ url }: NFCWriterProps) {
  const [isWriting, setIsWriting] = useState(false);
  const [status, setStatus] = useState('');
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    if ('NDEFReader' in window) {
      setIsSupported(true);
    }
  }, []);

  const writeNFC = async () => {
    if (!('NDEFReader' in window)) {
      setStatus('NFC not supported on this device');
      return;
    }

    try {
      setIsWriting(true);
      setStatus('Hold your phone near an NFC tag...');
      
      // @ts-ignore - Web NFC API
      const ndef = new NDEFReader();
      await ndef.write({
        records: [{ recordType: "url", data: url }]
      });
      
      setStatus('✓ Successfully written to NFC tag!');
      setTimeout(() => setStatus(''), 3000);
    } catch (error) {
      setStatus('Failed to write. Please try again.');
    } finally {
      setIsWriting(false);
    }
  };

  if (!isSupported) {
    return (
      <div className="p-4 bg-gray-100 rounded-xl text-center">
        <Nfc className="w-8 h-8 mx-auto mb-2 text-gray-400" />
        <p className="text-sm text-gray-600">NFC not available on this device</p>
        <p className="text-xs text-gray-500 mt-1">Use QR code instead</p>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl">
      <button
        onClick={writeNFC}
        disabled={isWriting}
        className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
      >
        <Nfc className="w-5 h-5" />
        {isWriting ? 'Writing...' : 'Write to NFC Tag'}
      </button>
      {status && (
        <p className={`mt-3 text-sm text-center ${status.includes('✓') ? 'text-green-600' : 'text-gray-600'}`}>
          {status}
        </p>
      )}
    </div>
  );
}