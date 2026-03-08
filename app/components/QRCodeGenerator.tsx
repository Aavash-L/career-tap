// app/components/QRCodeGenerator.tsx
'use client';

import { useEffect, useRef } from 'react';
import { Download } from 'lucide-react';
import { motion } from 'framer-motion';

interface QRCodeGeneratorProps {
  url: string;
}

export default function QRCodeGenerator({ url }: QRCodeGeneratorProps) {
  const qrRef = useRef<HTMLDivElement>(null);
  const qrCode = useRef<any>(null); // use any since we dynamically import

  const logoUrl = '/icon.png';
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://career-tap.vercel.app';
  const finalUrl = url.startsWith('http') ? url : `${baseUrl}/profile/${url}`;

  useEffect(() => {
    let isMounted = true;
    import('qr-code-styling').then((module) => {
      if (!isMounted) return;
      const QRCodeStyling = module.default;

      if (!qrCode.current) {
        qrCode.current = new QRCodeStyling({
          width: 220,
          height: 220,
          type: "svg",
          data: finalUrl,
          image: logoUrl,
          dotsOptions: {
            color: "#7C3AED", // custom-purple
            type: "rounded"
          },
          backgroundOptions: {
            color: "transparent",
          },
          imageOptions: {
            crossOrigin: "anonymous",
            margin: 8,
            imageSize: 0.35,
          },
          cornersSquareOptions: {
            color: "#EC4899", // custom-pink
            type: "extra-rounded"
          },
          cornersDotOptions: {
            color: "#7C3AED",
            type: "dot"
          }
        });

        if (qrRef.current && qrRef.current.children.length === 0) {
          qrCode.current.append(qrRef.current);
        }
      } else {
        qrCode.current.update({ data: finalUrl });
      }
    });

    return () => { isMounted = false; };
  }, [finalUrl]);

  const onDownloadClick = () => {
    if (qrCode.current) {
      qrCode.current.download({
        name: "career-tap-qr",
        extension: "png"
      });
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        ref={qrRef}
        className="p-3 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center relative overflow-hidden"
      >
        {/* Placeholder while loading */}
        {!qrCode.current && (
          <div className="w-[220px] h-[220px] bg-gray-50 animate-pulse rounded-xl" />
        )}
      </div>

      <p className="text-sm font-medium text-gray-600 dark:text-gray-400 text-center">Scan to connect instantly</p>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onDownloadClick}
        className="flex items-center gap-2 px-5 py-2.5 mt-2 bg-gradient-to-r from-gray-100 to-gray-200 dark:from-white/5 dark:to-white/10 hover:shadow-md text-gray-800 dark:text-white rounded-xl text-sm font-bold transition-all border border-gray-200 dark:border-white/10"
      >
        <Download className="w-4 h-4" /> Download QR
      </motion.button>
    </div>
  );
}
