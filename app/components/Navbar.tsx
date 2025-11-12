// app/components/Navbar.tsx
'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';

export default function Navbar() {
  const { user, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-200/50 dark:border-white/10 bg-white/70 dark:bg-gray-900/70 backdrop-blur">
      <nav className="mx-auto max-w-6xl px-4 h-14 flex items-center justify-between">
        <Link href="/" className="font-bold text-lg">Career Tap</Link>
        <div className="flex items-center gap-3 text-sm">
          <Link href="/dashboard" className="hover:underline">Dashboard</Link>
          {user ? (
            <button
              onClick={signOut}
              className="px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-800"
            >
              Sign out
            </button>
          ) : (
            <>
              <Link
                href="/login"
                className="px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-800"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 text-white"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
