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
import ProfileCard from '../../components/ProfileCard';
import { Zap, ArrowLeft, CheckCircle2 } from 'lucide-react';

export default function PublicProfilePage() {
  const params = useParams();
  const router = useRouter();
  const username = params.username as string;
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    loadProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username]);

  const loadProfile = async () => {
    try {
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('username', '==', username));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const userDoc = querySnapshot.docs[0];
        const profileData = userDoc.data();
        setProfile(profileData);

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
          await updateDoc(doc(db, 'users', userDoc.id), {
            views: increment(1),
            viewTimestamps: arrayUnion(new Date().toISOString()),
          });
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
      <div className="min-h-screen bg-gray-50 dark:bg-[#0e1117] flex flex-col items-center justify-center text-center px-4 transition-colors duration-300">
        <Zap className="w-12 h-12 text-purple-600 dark:text-purple-400 mb-4 animate-pulse" />
        <p className="text-gray-700 dark:text-gray-300 text-lg font-medium">
          Loading profile...
        </p>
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
        <div className="flex items-center justify-center gap-2 sm:gap-3 mb-6 sm:mb-8 text-center">
          <Zap className="w-6 sm:w-7 h-6 sm:h-7 text-blue-600 dark:text-purple-400" />
          <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 dark:from-purple-400 dark:to-pink-400 bg-clip-text text-transparent">
            Career Tap Profile
          </h1>
        </div>

        <div className="bg-white dark:bg-[#1b1f2a] rounded-3xl shadow-2xl p-5 sm:p-6 transition-colors duration-300 space-y-4">
          <div className="flex items-center justify-center gap-2">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              {profile.name}
            </h2>
            {profile.verified && (
              <span className="inline-flex" title="Verified User">
                <CheckCircle2 className="w-5 h-5 text-blue-500" aria-hidden="true" />
              </span>
            )}
          </div>

          <ProfileCard profile={profile} />
        </div>

        <div className="mt-8 sm:mt-10 flex justify-center">
          <button
            onClick={() => router.push('/dashboard')}
            className="flex items-center gap-2 px-5 py-3 sm:px-6 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all text-sm sm:text-base"
          >
            <ArrowLeft className="w-4 sm:w-5 h-4 sm:h-5" />
            Back to Dashboard
          </button>
        </div>
      </div>

      <footer className="text-center mt-10 text-gray-600 dark:text-gray-400 text-sm transition-colors duration-300">
        Powered by <span className="font-semibold text-purple-600 dark:text-purple-400">Career Tap</span>
      </footer>
    </div>
  );
}
