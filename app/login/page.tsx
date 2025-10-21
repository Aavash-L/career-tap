'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Zap } from 'lucide-react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { signIn, signInWithGoogle } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await signIn(email, password);
      router.push('/dashboard');
    } catch {
      setError('Failed to sign in. Check your credentials.');
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    try {
      const result = await signInWithGoogle();

      const user = result?.user;
      if (!user) {
        setError('No user found after Google sign-in.');
        return;
      }

      // Fetch Firestore document to check role
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) {
        const data = userSnap.data();
        console.log('🔍 User role check:', data.role);

        if (data?.role?.toLowerCase().trim() === 'admin') {
          router.push('/admin');
        } else {
          router.push('/dashboard');
        }
      } else {
        console.log('⚠️ No Firestore doc found for user, redirecting to dashboard');
        router.push('/dashboard');
      }
    } catch (err) {
      console.error('Google sign-in failed:', err);
      setError('Failed to sign in with Google.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-[#0e1117] dark:via-[#0e1117] dark:to-[#0e1117] transition-colors duration-300">
      <div className="bg-white dark:bg-[#1b1f2a] p-8 rounded-3xl shadow-2xl max-w-md w-full text-gray-900 dark:text-gray-100 transition-colors duration-300">
        <div className="flex items-center justify-center gap-2 mb-6">
          <Zap className="w-8 h-8 text-blue-600 dark:text-purple-400" />
          <span className="text-2xl font-bold">Career Tap</span>
        </div>
        <h2 className="text-3xl font-bold mb-6 text-center">Welcome Back</h2>

        {error && (
          <div className="mb-4 p-3 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none"
          />
          <button
            type="submit"
            className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
          >
            Sign In
          </button>
        </form>

        <div className="my-6 text-center text-gray-500 dark:text-gray-400">or</div>

        <button
          onClick={handleGoogleSignIn}
          className="w-full py-3 bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 rounded-xl font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-all"
        >
          Continue with Google
        </button>

        <p className="mt-6 text-center text-gray-700 dark:text-gray-300">
          Don&apos;t have an account?{' '}
          <button
            onClick={() => router.push('/signup')}
            className="text-purple-600 dark:text-purple-400 font-semibold hover:underline"
          >
            Sign Up
          </button>
        </p>
      </div>
    </div>
  );
}
