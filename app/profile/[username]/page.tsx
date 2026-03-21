// app/profile/[username]/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  updateDoc,
  increment,
  arrayUnion,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/lib/auth-context';
import ProfileCard from '../../components/ProfileCard';
import { motion } from 'framer-motion';
import { Zap, ArrowLeft, CheckCircle2 } from 'lucide-react';

export default function PublicProfilePage() {
  const params = useParams();
  const router = useRouter();
  const username = params.username as string;
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    loadProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username]);

  const loadProfile = async () => {
    try {
      const dbUsername = String(username);
      const lowerUsername = dbUsername.toLowerCase();

      if (lowerUsername === 'demo-user') {
        setProfile({
          name: 'Jane Doe (Demo User)',
          username: 'demo-user',
          school: 'University of Technology',
          major: 'Computer Science',
          graduationYear: '2025',
          bio: 'Aspiring Software Engineer passionate about 3D interfaces and full-stack development. Scan the QR code to connect!',
          email: 'jane.demo@example.com',
          linkedin: 'https://linkedin.com',
          verified: true,
          resumeUrl: '#',
        });
        setLoading(false);
        return;
      }

      const usersRef = collection(db, 'users');

      // Try exact match first
      let q = query(usersRef, where('username', '==', dbUsername));
      let querySnapshot = await getDocs(q);

      // If empty, try fallback to lowercase match (handles new lowercase saves)
      if (querySnapshot.empty) {
        q = query(usersRef, where('username', '==', lowerUsername));
        querySnapshot = await getDocs(q);
      }

      if (!querySnapshot.empty) {
        const userDoc = querySnapshot.docs[0];
        // Include the document ID as `uid` so ProfileCard click tracking works
        const profileData = { ...userDoc.data(), uid: userDoc.id };
        setProfile(profileData);

        // Don't count views from the profile owner themselves
        const isOwner = user && user.uid === userDoc.id;
        if (!isOwner) {
          try {
            const key = `ct_viewed_${username}`;
            const last = Number(localStorage.getItem(key) || 0);
            const now = Date.now();
            if (now - last > 60_000) {
              await updateDoc(doc(db, 'users', userDoc.id), {
                views: increment(1),
                viewTimestamps: arrayUnion(new Date().toISOString()),
              });
              localStorage.setItem(key, String(now));
            }
          } catch {
            // localStorage may be unavailable (e.g. private browsing) — still count
            await updateDoc(doc(db, 'users', userDoc.id), {
              views: increment(1),
              viewTimestamps: arrayUnion(new Date().toISOString()),
            });
          }
        }
      } else {
        setNotFound(true);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  if (loading)
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#0e1117] flex flex-col items-center justify-center p-4 transition-colors duration-300">
        <div className="w-full max-w-[400px] bg-white dark:bg-[#1b1f2a] rounded-[2.5rem] shadow-sm border border-gray-100 dark:border-gray-800 p-8 space-y-6">
          <div className="flex flex-col items-center space-y-4">
            <div className="w-28 h-28 rounded-full bg-gray-200 dark:bg-gray-800/50 animate-pulse" />
            <div className="h-8 bg-gray-200 dark:bg-gray-800/50 rounded-lg animate-pulse w-3/4 mb-2" />
            <div className="h-5 bg-gray-200 dark:bg-gray-800/50 rounded-md animate-pulse w-1/2" />
          </div>
          <div className="h-4 bg-gray-200 dark:bg-gray-800/50 rounded animate-pulse w-full" />
          <div className="h-4 bg-gray-200 dark:bg-gray-800/50 rounded animate-pulse w-5/6" />
          <div className="flex gap-3 pt-4">
            <div className="h-12 bg-gray-200 dark:bg-gray-800/50 rounded-xl animate-pulse w-full" />
            <div className="h-12 bg-gray-200 dark:bg-gray-800/50 rounded-xl animate-pulse w-full" />
          </div>
        </div>
      </div>
    );

  if (notFound || !profile)
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#0e1117] flex flex-col items-center justify-center text-center px-4 transition-colors duration-300">
        <Zap className="w-12 h-12 text-purple-600 dark:text-purple-400 mb-4" />
        <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-3">
          Profile Not Found
        </h1>
        <p className="text-gray-700 dark:text-gray-400 mb-8 text-lg">
          The profile <span className="font-semibold text-purple-600 dark:text-purple-400">@{username}</span> doesn’t exist or may have been removed.
        </p>
        <button
          onClick={() => router.push('/')}
          className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
        >
          Go Home
        </button>
      </div>
    );

  return (
    <div className="min-h-screen px-3 sm:px-4 py-6 sm:py-8 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-[#0e1117] dark:via-[#0e1117] dark:to-[#0e1117] transition-colors duration-300">
      <div className="max-w-3xl mx-auto w-full">
        <div className="flex items-center justify-center gap-2 sm:gap-3 mb-4 sm:mb-6 text-center">
          <Zap className="w-6 sm:w-7 h-6 sm:h-7 text-custom-blue dark:text-purple-400 drop-shadow-glow" />
          <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-custom-blue to-custom-purple dark:from-purple-400 dark:to-pink-400 bg-clip-text text-transparent">
            Career Tap
          </h1>
        </div>

        <div className="mt-4 sm:mt-6 transition-colors duration-300 space-y-4">
          {profile.verified && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-center mb-6"
            >
              <div className="inline-flex items-center justify-center gap-2 bg-white/50 dark:bg-gray-800/50 backdrop-blur-md px-6 py-2 rounded-full border border-gray-200 dark:border-gray-700 shadow-sm">
                <span className="text-sm font-bold text-gray-700 dark:text-gray-300 tracking-wide">Verified Identity</span>
                <CheckCircle2 className="w-4 h-4 text-blue-500" />
              </div>
            </motion.div>
          )}

          <ProfileCard profile={profile} />
        </div>

        <div className="mt-12 sm:mt-16 mb-8 flex flex-col items-center pb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="card p-6 sm:p-8 text-center bg-gradient-to-br from-purple-500/5 to-pink-500/5 border-purple-500/20 max-w-2xl mx-auto w-full sm:w-[95%] md:w-[90%] rounded-3xl"
          >
            <h3 className="text-xl sm:text-2xl font-display font-bold text-gray-900 dark:text-white mb-2">
              Want a digital profile like this?
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm sm:text-base">
              Join Career Tap and start sharing your professional brand instantly at your next networking event.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => router.push('/signup')}
                className="btn-primary"
              >
                Create Your Free Profile
              </button>
              <button
                onClick={() => router.push('/login')}
                className="btn-secondary"
              >
                Log In
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      <footer className="text-center mt-10 text-gray-600 dark:text-gray-400 text-sm transition-colors duration-300">
        Powered by <span className="font-semibold text-purple-600 dark:text-purple-400">Career Tap</span>
      </footer>
    </div>
  );
}
