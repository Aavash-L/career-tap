'use client';

import { Loader2 } from 'lucide-react';

export default function LoadingPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white dark:bg-[#0e1117] text-gray-900 dark:text-gray-100 transition-colors">
      <Loader2 className="w-10 h-10 text-purple-600 animate-spin mb-4" />
      <p className="text-lg font-medium">Loading your Career Tap dashboard...</p>
    </div>
  );
}
