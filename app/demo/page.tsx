// app/demo/page.tsx
'use client';

import { useRouter } from 'next/navigation';
import QRCode from 'react-qr-code';

export default function DemoPage() {
  const router = useRouter();
  const exampleUsername = 'demo-user';
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://career-tap.vercel.app';
  const profileUrl = `${baseUrl}/profile/${exampleUsername}`;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-8 px-6 py-16 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-[#0e1117] dark:via-[#0e1117] dark:to-[#0e1117]">
      <div className="text-center">
        <h1 className="text-4xl font-extrabold mb-3">Career Tap Demo</h1>
        <p className="text-gray-600 dark:text-gray-300 max-w-xl">
          Scan or click below to preview a public profile. Then create your own.
        </p>
      </div>

      <div className="bg-white dark:bg-[#1b1f2a] p-6 rounded-2xl shadow-lg">
        <QRCode value={profileUrl} size={180} />
      </div>

      <div className="flex gap-3">
        <a
          href={profileUrl}
          className="px-5 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold"
          target="_blank"
          rel="noopener noreferrer"
        >
          Open Demo Profile
        </a>
        <button
          onClick={() => router.push('/signup')}
          className="px-5 py-3 border dark:border-gray-700 rounded-xl font-semibold"
        >
          Create My Profile
        </button>
      </div>
    </div>
  );
}
