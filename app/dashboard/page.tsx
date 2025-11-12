// app/dashboard/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db, storage } from '@/lib/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import QRCodeGenerator from '../components/QRCodeGenerator';
import NFCWriter from '../components/NFCWriter';
import { analytics, logEvent } from '@/lib/firebase';
import {
  Eye,
  Share2,
  TrendingUp,
  Edit,
  Upload,
  FileText,
  Loader2,
} from 'lucide-react';
import Select, { SingleValue } from 'react-select';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import universities from '@/lib/universities.json';
import majors from '@/lib/majors.json';
import { reserveUsername } from '@/lib/username'; // ✅ NEW

type Option = { value: string; label: string };

const schoolOptions: Option[] = (universities as string[]).map((name) => ({
  value: name,
  label: name,
}));

const majorOptions: Option[] = (majors as string[]).map((name) => ({
  value: name,
  label: name,
}));

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [profileData, setProfileData] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [resumeUploading, setResumeUploading] = useState(false);
  const [mounted, setMounted] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    username: '',
    school: '',
    major: '',
    graduationYear: '',
    email: '',
    phone: '',
    linkedin: '',
    bio: '',
    resumeUrl: '',
    photoUrl: '',
  });

  useEffect(() => setMounted(true), []);

  // ✅ Track dashboard visits
  useEffect(() => {
    if (analytics) logEvent(analytics, 'page_view', { page: 'dashboard' });
  }, []);

  useEffect(() => {
    if (!loading && user) loadProfile();
    else if (!loading && !user) router.push('/login');
  }, [user, loading]);

  const loadProfile = async () => {
    if (!user) return;
    try {
      const docRef = doc(db, 'users', user.uid);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const data = snap.data() as any;
        setProfileData(data);
        setFormData((p) => ({ ...p, ...data }));
      } else {
        setIsEditing(true);
        setFormData((p) => ({ ...p, email: user.email || '' }));
      }
    } catch (e) {
      console.error('loadProfile', e);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!user || !e.target.files?.[0]) return;
    const file = e.target.files[0];
    setUploading(true);
    try {
      const storageRef = ref(storage, `profilePictures/${user.uid}_${file.name}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      await setDoc(doc(db, 'users', user.uid), { photoUrl: url }, { merge: true });
      setFormData((p) => ({ ...p, photoUrl: url }));
      setProfileData((p: any) => ({ ...p, photoUrl: url }));
      showToast('✅ Profile picture uploaded!');
    } catch {
      showToast('❌ Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!user || !e.target.files?.[0]) return;
    const file = e.target.files[0];
    if (file.type !== 'application/pdf') {
      showToast('⚠️ Please upload a PDF only.');
      return;
    }
    setResumeUploading(true);
    try {
      const storageRef = ref(storage, `resumes/${user.uid}_${file.name}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      await setDoc(doc(db, 'users', user.uid), { resumeUrl: url }, { merge: true });
      setFormData((p) => ({ ...p, resumeUrl: url }));
      setProfileData((p: any) => ({ ...p, resumeUrl: url }));
      showToast('✅ Resume uploaded!');
    } catch {
      showToast('❌ Resume upload failed.');
    } finally {
      setResumeUploading(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    if (!formData.name || !formData.username || !formData.school || !formData.major || !formData.bio) {
      showToast('⚠️ Please fill in all required fields.');
      return;
    }
    setSaving(true);
    try {
      // ✅ Reserve unique username atomically
      const reserved = await reserveUsername({
        uid: user.uid,
        newUsername: formData.username,
        oldUsername: profileData?.username,
      });
      setFormData((p) => ({ ...p, username: reserved }));

      const profileWithStats = {
        ...formData,
        username: reserved, // ensure saved
        views: profileData?.views || 0,
        clicks: profileData?.clicks || 0,
        createdAt: profileData?.createdAt || new Date().toISOString(),
      };
      await setDoc(doc(db, 'users', user.uid), profileWithStats);
      setProfileData(profileWithStats);
      setIsEditing(false);
      showToast('✅ Profile saved!');
    } catch (err: any) {
      showToast(err?.message || '❌ Error saving profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleShareProfile = async () => {
    if (!profileData?.username) return;

    if (analytics) logEvent(analytics, 'share_profile_click', { user: user?.uid || 'anonymous' });

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://career-tap.vercel.app";
    const profileUrl = `${baseUrl}/profile/${profileData.username}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${profileData.name}'s Career Tap Profile`,
          text: 'Check out my Career Tap profile!',
          url: profileUrl,
        });
      } catch {}
    } else {
      await navigator.clipboard.writeText(profileUrl);
      showToast('🔗 Profile link copied!');
    }
  };

  const showToast = (msg: string) => {
    if (!mounted) return;
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('opacity-0', 'translate-y-4');
    el.classList.add('opacity-100', 'translate-y-0');
    setTimeout(() => {
      el.classList.remove('opacity-100', 'translate-y-0');
      el.classList.add('opacity-0', 'translate-y-4');
    }, 2500);
  };

  if (loading || (user && !profileData && !isEditing)) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-100 dark:bg-[#0e1117]">
        Loading your dashboard...
      </div>
    );
  }

  const required = ['name', 'username', 'school', 'major', 'bio', 'email', 'photoUrl', 'resumeUrl'];
  const done = required.filter((f) => (formData as any)[f]);
  const completion = Math.round((done.length / required.length) * 100);

  // Build profile URL dynamically
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://career-tap.vercel.app";
  const profileUrl = profileData?.username ? `${baseUrl}/profile/${profileData.username}` : '';

  // --- Edit view ---
  if (isEditing) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#0e1117] text-gray-900 dark:text-gray-100 transition-colors">
        <div
          id="toast"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#1b1f2a] text-white px-5 py-3 rounded-xl shadow-lg opacity-0 translate-y-4 transition-all z-50 text-sm"
        />
        <div className="max-w-2xl mx-auto p-6 sm:p-8 space-y-8">
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-r from-purple-600/10 via-pink-600/10 to-blue-600/10 p-6">
            <h1 className="text-3xl font-bold mb-1">Edit Profile</h1>
            <p className="text-gray-500 dark:text-gray-400">
              Update your details and click <span className="font-semibold">Save Profile</span>.
            </p>
            <span className="absolute right-4 bottom-2 text-6xl font-extrabold text-purple-500/10 select-none">
              Edit
            </span>
          </div>

          <div className="bg-white dark:bg-[#1b1f2a] p-6 sm:p-8 rounded-3xl shadow space-y-7">
            <div className="flex flex-col items-center mb-4">
              {formData.photoUrl ? (
                <img
                  src={formData.photoUrl}
                  alt="Profile"
                  className="w-28 h-28 sm:w-32 sm:h-32 rounded-full object-cover border-4 border-white dark:border-gray-700 shadow mb-3"
                />
              ) : (
                <div className="w-28 h-28 sm:w-32 sm:h-32 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700 mb-3">
                  <Upload className="w-8 h-8 text-gray-400" />
                </div>
              )}
              <label className="cursor-pointer bg-purple-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-purple-700 flex items-center gap-2">
                {uploading ? (
                  <>
                    <Loader2 className="animate-spin w-5 h-5" /> Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-5 h-5" /> Upload Picture
                  </>
                )}
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              <input
                type="text"
                placeholder="Full Name *"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="px-4 py-3 border rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-purple-600"
              />
              <input
                type="text"
                placeholder="Username * (no spaces)"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value.replace(/\s/g, '') })}
                className="px-4 py-3 border rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-purple-600"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <label className="block mb-1 text-sm">School *</label>
                <Select
                  options={schoolOptions}
                  value={schoolOptions.find((o) => o.value === formData.school) || null}
                  onChange={(o: SingleValue<Option>) => setFormData({ ...formData, school: o?.value || '' })}
                  styles={customSelectStyles}
                />
              </div>
              <div>
                <label className="block mb-1 text-sm">Major *</label>
                <Select
                  options={majorOptions}
                  value={majorOptions.find((o) => o.value === formData.major) || null}
                  onChange={(o: SingleValue<Option>) => setFormData({ ...formData, major: o?.value || '' })}
                  styles={customSelectStyles}
                />
              </div>
            </div>

            <input
              type="text"
              placeholder="Graduation Year (e.g. 2026)"
              value={formData.graduationYear}
              onChange={(e) => setFormData({ ...formData, graduationYear: e.target.value })}
              className="w-full px-4 py-3 border rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-purple-600"
            />

            <input
              type="email"
              placeholder="Email *"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-3 border rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-purple-600"
            />

            <input
              type="url"
              placeholder="LinkedIn URL (optional)"
              value={formData.linkedin || ''}
              onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
              className="w-full px-4 py-3 border rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-purple-600"
            />

            {/* Resume upload */}
            <div className="flex flex-col items-start space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Upload Resume (PDF)
              </label>
              <label className="cursor-pointer bg-purple-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-purple-700 transition-all flex items-center gap-2 text-sm sm:text-base">
                {resumeUploading ? (
                  <>
                    <Loader2 className="animate-spin w-5 h-5 text-white" /> Uploading...
                  </>
                ) : (
                  <>
                    <FileText className="w-5 h-5" />
                    {formData.resumeUrl ? 'Replace Resume' : 'Upload Resume'}
                  </>
                )}
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={handleResumeUpload}
                  className="hidden"
                />
              </label>

              {formData.resumeUrl && (
                <a
                  href={formData.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-purple-600 dark:text-purple-400 text-sm font-medium hover:underline"
                >
                  View Uploaded Resume
                </a>
              )}
            </div>

            <textarea
              placeholder="Bio / Tagline *"
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              rows={4}
              className="w-full px-4 py-3 border rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-purple-600 resize-none"
            />

            <div className="flex justify-between gap-3">
              <button
                onClick={() => setIsEditing(false)}
                className="px-4 py-3 bg-gray-100 dark:bg-gray-800 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveProfile}
                disabled={saving}
                className={`px-6 py-3 rounded-xl text-white font-semibold ${
                  saving ? 'bg-gray-400' : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:shadow-lg'
                }`}
              >
                {saving ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Dashboard view ---
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0e1117] text-gray-900 dark:text-gray-100 transition-colors">
      <div
        id="toast"
        className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#1b1f2a] text-white px-5 py-3 rounded-xl shadow-lg opacity-0 translate-y-4 transition-all z-50 text-sm"
      />
      <div className="max-w-6xl mx-auto p-6 sm:p-8 space-y-8">
        {/* Hero */}
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-r from-purple-600/10 via-pink-600/10 to-blue-600/10 p-8 sm:p-10 shadow">
          <h1 className="text-3xl font-bold mb-2">
            Welcome back,{' '}
            <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              {profileData?.name}
            </span>
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Connect smarter. <span className="font-semibold">Share instantly.</span> ⚡
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setIsEditing(true)}
              className="px-5 py-2.5 bg-white dark:bg-gray-900 rounded-xl font-semibold hover:shadow"
            >
              <Edit className="inline w-4 h-4 mr-1" />
              Edit Profile
            </button>
            <button
              onClick={handleShareProfile}
              className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg flex items-center gap-2"
            >
              <Share2 className="w-4 h-4" /> Share Profile
            </button>
          </div>
          <span className="absolute right-6 bottom-2 text-8xl font-extrabold text-purple-500/10 select-none">
            Career Tap
          </span>
        </div>

        {completion < 100 && (
          <div className="flex items-center gap-6 bg-white dark:bg-[#1b1f2a] rounded-2xl p-6 shadow">
            <div className="w-20 h-20">
              <CircularProgressbar
                value={completion}
                text={`${completion}%`}
                styles={buildStyles({
                  pathColor: '#9333ea',
                  textColor: '#9333ea',
                  trailColor: '#e5e7eb',
                })}
              />
            </div>
            <div>
              <h3 className="text-lg font-semibold">Profile Completion</h3>
              <p className="text-gray-500 dark:text-gray-400">Fill in more details to reach 100%!</p>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid sm:grid-cols-3 gap-6">
          {[
            { icon: Eye, label: 'Profile Views', value: profileData?.views || 0 },
            { icon: Share2, label: 'Link Clicks', value: profileData?.clicks || 0 },
            {
              icon: TrendingUp,
              label: 'Engagement %',
              value:
                profileData?.views > 0 ? Math.round((profileData?.clicks / profileData?.views) * 100) : 0,
            },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="bg-white dark:bg-[#1b1f2a] p-6 rounded-2xl shadow hover:shadow-lg">
              <div className="flex items-center justify-between">
                <Icon className="w-7 h-7 text-purple-600" />
                <span className="text-3xl font-bold">{value}</span>
              </div>
              <p className="text-gray-600 dark:text-gray-400 mt-2 font-medium">{label}</p>
            </div>
          ))}
        </div>

        {/* Main cards */}
        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-white dark:bg-[#1b1f2a] p-6 sm:p-8 rounded-2xl shadow space-y-5">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-semibold">Your Profile</h2>
              <button
                onClick={() => setIsEditing(true)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
              >
                <Edit className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {profileData?.photoUrl && (
              <img
                src={profileData.photoUrl}
                className="w-24 h-24 rounded-full object-cover border-2 border-gray-200 dark:border-gray-700"
                alt=""
              />
            )}
            <p className="font-semibold">{profileData?.name}</p>
            <p className="text-gray-500">@{profileData?.username}</p>
            <p className="text-gray-500">
              {profileData?.major} at {profileData?.school}
            </p>
            <p className="text-gray-500">Class of {profileData?.graduationYear}</p>

            <div className="grid grid-cols-2 gap-3 pt-3">
              <button
                onClick={() => router.push(`/profile/${profileData.username}`)}
                className="py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:shadow-lg"
              >
                View Profile
              </button>
              <button
                onClick={handleShareProfile}
                className="py-3 border dark:border-gray-700 rounded-xl font-semibold hover:shadow"
              >
                <Share2 className="inline w-4 h-4 mr-1" />
                Share
              </button>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white dark:bg-[#1b1f2a] p-6 sm:p-8 rounded-2xl shadow">
              <h2 className="text-2xl font-semibold mb-6">Share Your Profile</h2>
              <QRCodeGenerator url={profileUrl} />
              <button
                onClick={handleShareProfile}
                className="mt-6 w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg flex items-center justify-center gap-2"
              >
                <Share2 className="w-5 h-5" /> Share Profile
              </button>
            </div>
            <NFCWriter url={profileUrl} />

            {/* 💼 Career Tap Pro — Coming Soon */}
            <div className="bg-white dark:bg-[#1b1f2a] p-6 sm:p-8 rounded-2xl shadow-lg text-center border border-purple-200/30 dark:border-white/5 transition-all hover:shadow-xl hover:scale-[1.01] duration-300">
              <h2 className="text-2xl font-bold mb-2 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Career Tap Pro — Coming Soon
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Unlock advanced analytics, recruiter insights, and custom branding for your profile.
              </p>
              <button
                disabled
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold cursor-not-allowed opacity-80"
              >
                Join the Waitlist 🚀
              </button>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

const customSelectStyles = {
  control: (base: any, state: any) => ({
    ...base,
    minHeight: 48,
    borderRadius: 12,
    borderColor: state.isFocused ? '#9333ea' : '#d1d5db',
    boxShadow: state.isFocused ? '0 0 0 2px rgba(147,51,234,0.2)' : undefined,
  }),
};
