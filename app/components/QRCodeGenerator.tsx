'use client';

import { QrCode } from 'lucide-react';

interface QRCodeGeneratorProps {
  url: string;
}

export default function QRCodeGenerator({ url }: QRCodeGeneratorProps) {
  // Normalize base URL to ensure correct domain display
  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_URL || "https://career-tap.vercel.app";

  // If the incoming prop is missing or not full URL, reconstruct it safely
  const finalUrl = url.startsWith("http")
    ? url
    : `${baseUrl}/profile/${url}`;

  return (
    <div className="flex flex-col items-center gap-4 p-6 bg-white rounded-2xl shadow-lg">
      <div className="p-4 bg-gray-100 rounded-xl">
        <div className="w-48 h-48 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
          <QrCode className="w-32 h-32 text-white" />
        </div>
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
