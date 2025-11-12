// app/components/QRCodeGenerator.tsx
'use client';

import QRCode from 'react-qr-code';

interface QRCodeGeneratorProps {
  url: string;
}

export default function QRCodeGenerator({ url }: QRCodeGeneratorProps) {
  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_URL || 'https://career-tap.vercel.app';
  const finalUrl = url.startsWith('http') ? url : `${baseUrl}/profile/${url}`;

  return (
    <div className="flex flex-col items-center gap-4 p-6 bg-white rounded-2xl shadow-lg">
      <div className="p-4 bg-gray-100 rounded-xl">
        <QRCode value={finalUrl} size={192} />
      </div>
      <p className="text-sm text-gray-600 text-center">Scan to view profile</p>
      <a
        href={finalUrl}
        className="text-xs text-blue-600 hover:underline break-all text-center"
        target="_blank"
        rel="noopener noreferrer"
      >
        {finalUrl}
      </a>
    </div>
  );
}
