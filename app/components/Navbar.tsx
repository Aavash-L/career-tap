'use client';

import { Zap, LogOut, Sun, Moon } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

export default function Navbar() {
  const { user, signOut } = useAuth();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-lg 
      bg-gradient-to-r from-purple-700 via-pink-600 to-blue-600 
      dark:from-purple-900 dark:via-pink-800 dark:to-blue-900 
      text-white shadow-lg transition-all duration-300">
      <div className="max-w-6xl mx-auto flex justify-between items-center px-6 py-4">
        {/* Logo + Brand */}
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <Zap className="w-7 h-7 text-white" />
            <span className="text-2xl font-extrabold tracking-tight">
              Career Tap
            </span>
          </div>
          <p className="text-xs text-white/80 ml-8 -mt-1 italic">
            Your Digital Networking Card for Career Fairs
          </p>
        </div>

        {/* Right side (Theme toggle + Sign Out) */}
        <div className="flex items-center gap-3">
          {mounted && (
            <button
              onClick={() =>
                setTheme(theme === 'light' ? 'dark' : 'light')
              }
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all"
              aria-label="Toggle Dark Mode"
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
          )}

          {user && (
            <button
              onClick={signOut}
              className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-all duration-200 font-medium"
            >
              <LogOut className="w-5 h-5" />
              Sign Out
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
