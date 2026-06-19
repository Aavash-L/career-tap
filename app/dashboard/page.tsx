// app/dashboard/page.tsx
'use client';

import { useEffect, useState, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db, storage } from '@/lib/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import QRCodeGenerator from '../components/QRCodeGenerator';
import NFCWriter from '../components/NFCWriter';
import ProfileCard from '../components/ProfileCard'; // ✅ Added
import OnboardingModal from '../components/OnboardingModal'; // ✅ Added
import { analytics, logEvent } from '@/lib/firebase';
import {
  Eye,
  Share2,
  TrendingUp,
  Edit,
  Upload,
  FileText,
  Loader2,
  PlusCircle,
} from 'lucide-react';
import Select, { SingleValue } from 'react-select';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import { LineChart, Line, ResponsiveContainer } from 'recharts'; // ✅ Added Recharts
import universities from '@/lib/universities.json';
import majors from '@/lib/majors.json';
import { reserveUsername } from '@/lib/username'; // ✅ NEW
import { motion, Variants, useMotionValue, useSpring, useTransform, useReducedMotion, useInView } from 'framer-motion';

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }
};

function AnimatedNumber({ value }: { value: number }) {
  const prefersReduced = useReducedMotion();
  const motionValue = useMotionValue(0);
  const springValue = useSpring(motionValue, { stiffness: 50, damping: 20 });
  const rounded = useTransform(springValue, (latest) => Math.round(latest));

  useEffect(() => {
    if (!prefersReduced) motionValue.set(value);
  }, [value, motionValue, prefersReduced]);

  if (prefersReduced) return <span>{value}</span>;
  return <motion.span>{rounded}</motion.span>;
}

type Option = { value: string; label: string };

// Raw lists — options are built on demand inside the component, never upfront
const universityList = universities as string[];
const majorList = majors as string[];

// Module-level cache: survives route changes within the same session
const profileCache = new Map<string, any>();

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [profileData, setProfileData] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [resumeUploading, setResumeUploading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Dropdown search state — renders zero options until 2+ chars typed
  const [schoolInput, setSchoolInput] = useState('');
  const [majorInput, setMajorInput] = useState('');
  const [debouncedSchool, setDebouncedSchool] = useState('');
  const [debouncedMajor, setDebouncedMajor] = useState('');

  const prefersReducedMotion = useReducedMotion();
  const statsRef = useRef<HTMLDivElement>(null);
  const statsInView = useInView(statsRef, { once: true });

  const [formData, setFormData] = useState({
    name: '',
    username: '',
    school: '',
    major: '',
    graduationYear: '',
    email: '',
    phone: '',
    linkedin: '',
    portfolioUrl: '',
    customLinks: [] as { label: string; url: string }[],
    bio: '',
    resumeUrl: '',
    photoUrl: '',
  });

  useEffect(() => setMounted(true), []);

  // 150ms debounce for dropdown searches
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSchool(schoolInput), 150);
    return () => clearTimeout(t);
  }, [schoolInput]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedMajor(majorInput), 150);
    return () => clearTimeout(t);
  }, [majorInput]);

  const filteredSchoolOptions = useMemo((): Option[] => {
    if (debouncedSchool.length < 2) return [];
    const q = debouncedSchool.toLowerCase();
    return universityList
      .filter(n => n.toLowerCase().includes(q))
      .slice(0, 50)
      .map(name => ({ value: name, label: name }));
  }, [debouncedSchool]);

  const filteredMajorOptions = useMemo((): Option[] => {
    if (debouncedMajor.length < 2) return [];
    const q = debouncedMajor.toLowerCase();
    return majorList
      .filter(n => n.toLowerCase().includes(q))
      .slice(0, 50)
      .map(name => ({ value: name, label: name }));
  }, [debouncedMajor]);

  // ✅ Track dashboard visits
  useEffect(() => {
    if (analytics) logEvent(analytics, 'page_view', { page: 'dashboard' });
  }, []);

  useEffect(() => {
    if (!loading && user) loadProfile();
    else if (!loading && !user) router.push('/login');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, loading]);

  const loadProfile = async () => {
    if (!user) return;
    try {
      const cached = profileCache.get(user.uid);
      if (cached) {
        setProfileData(cached);
        setFormData((p) => ({ ...p, ...cached }));
        if (cached.hasCompletedOnboarding === false) setShowOnboarding(true);
        return;
      }

      const docRef = doc(db, 'users', user.uid);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const data = snap.data() as any;
        profileCache.set(user.uid, data);
        setProfileData(data);
        setFormData((p) => ({ ...p, ...data }));
        if (data.hasCompletedOnboarding === false) setShowOnboarding(true);
      } else {
        setIsEditing(true);
        setFormData((p) => ({ ...p, email: user.email || '' }));
        setShowOnboarding(true);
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
      // 1. Image Optimization: Resize and convert to WebP
      const img = new Image();
      img.src = URL.createObjectURL(file);
      await new Promise((resolve) => { img.onload = resolve; });

      const canvas = document.createElement('canvas');
      const MAX_SIZE = 400; // Profile pictures don't need to be huge
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > MAX_SIZE) {
          height *= MAX_SIZE / width;
          width = MAX_SIZE;
        }
      } else {
        if (height > MAX_SIZE) {
          width *= MAX_SIZE / height;
          height = MAX_SIZE;
        }
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0, width, height);

      // Convert to WebP blob
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', 0.85));
      if (!blob) throw new Error("Canvas toBlob failed");

      // 2. Upload to Firebase
      const storageRef = ref(storage, `profilePictures/${user.uid}_optimized.webp`);
      await uploadBytes(storageRef, blob);
      const url = await getDownloadURL(storageRef);

      await setDoc(doc(db, 'users', user.uid), { photoUrl: url }, { merge: true });
      setFormData((p) => ({ ...p, photoUrl: url }));
      setProfileData((p: any) => ({ ...p, photoUrl: url }));
      showToast('✅ Profile picture optimally uploaded!');
    } catch (e) {
      console.error('Image upload error:', e);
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
    } catch (e) {
      console.error('Resume upload error:', e);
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
    if (formData.username.length < 3) {
      showToast('⚠️ Username must be at least 3 characters.');
      return;
    }
    if (formData.graduationYear) {
      const year = Number(formData.graduationYear);
      if (isNaN(year) || year < 2020 || year > 2035) {
        showToast('⚠️ Enter a valid graduation year (2020–2035).');
        return;
      }
    }
    if (formData.linkedin && !/^https?:\/\/(www\.)?linkedin\.com\//i.test(formData.linkedin)) {
      showToast('⚠️ LinkedIn URL must start with https://linkedin.com/');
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
      // Use merge:true to avoid wiping server-controlled fields
      // (verified, role, viewTimestamps, clickHistory, hasCompletedOnboarding)
      await setDoc(doc(db, 'users', user.uid), profileWithStats, { merge: true });
      const merged = { ...profileData, ...profileWithStats };
      profileCache.set(user.uid, merged);
      setProfileData(merged);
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
      } catch { }
    } else {
      await navigator.clipboard.writeText(profileUrl);
      showToast('🔗 Profile link copied!');
    }
  };

  const addCustomLink = () => {
    if (formData.customLinks.length >= 5) return;
    setFormData(p => ({ ...p, customLinks: [...p.customLinks, { label: '', url: '' }] }));
  };

  const removeCustomLink = (idx: number) => {
    setFormData(p => ({ ...p, customLinks: p.customLinks.filter((_, i) => i !== idx) }));
  };

  const updateCustomLink = (idx: number, field: 'label' | 'url', value: string) => {
    setFormData(p => ({
      ...p,
      customLinks: p.customLinks.map((link, i) => i === idx ? { ...link, [field]: value } : link),
    }));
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
      <div className="min-h-screen bg-gray-50 dark:bg-[#0e1117] p-6 sm:p-10 transition-colors duration-300">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Hero Skeleton */}
          <div className="w-full h-[220px] bg-gray-200 dark:bg-gray-800/60 animate-pulse rounded-3xl" />

          {/* Completion Skeleton */}
          <div className="w-full h-[120px] bg-gray-200 dark:bg-gray-800/60 animate-pulse rounded-2xl" />

          {/* Stats Skeletons */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="w-full h-[140px] bg-gray-200 dark:bg-gray-800/60 animate-pulse rounded-2xl" />
            <div className="w-full h-[140px] bg-gray-200 dark:bg-gray-800/60 animate-pulse rounded-2xl" />
            <div className="w-full h-[140px] bg-gray-200 dark:bg-gray-800/60 animate-pulse rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  const required = ['name', 'username', 'school', 'major', 'bio', 'email', 'photoUrl', 'resumeUrl'];
  const done = required.filter((f) => (formData as any)[f]);
  const completion = Math.round((done.length / required.length) * 100);

  // Helper for generating visual chart curve based on the real stat value
  const generateSparkline = (val: number) => {
    if (!val || val === 0) return Array(6).fill({ value: 0 });
    return Array.from({ length: 5 }).map((_, i) => ({
      value: Math.max(0, val * (0.4 + (i * 0.1) + (Math.random() * 0.3 - 0.15)))
    })).concat([{ value: val }]);
  };

  // Build profile URL dynamically
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://career-tap.vercel.app";
  const profileUrl = profileData?.username ? `${baseUrl}/profile/${profileData.username}` : '';

  // --- Edit view (Split Screen) ---
  if (isEditing) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#0e1117] text-gray-900 dark:text-gray-100 transition-colors">
        {showOnboarding && (
          <OnboardingModal
            onClose={() => setShowOnboarding(false)}
            onComplete={() => setShowOnboarding(false)}
          />
        )}
        <div
          id="toast"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#1b1f2a] text-white px-5 py-3 rounded-xl shadow-lg opacity-0 translate-y-4 transition-all z-50 text-sm"
        />
        <div className="max-w-[1400px] mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-r from-purple-600/10 via-pink-600/10 to-blue-600/10 p-6">
            <h1 className="text-3xl font-display font-bold mb-1">Edit Profile</h1>
            <p className="text-gray-500 dark:text-gray-400">
              Update your details and see them change in <span className="font-semibold text-purple-600 dark:text-pink-500">real-time</span>.
            </p>
            <span className="absolute right-4 bottom-2 text-6xl font-extrabold text-purple-500/10 select-none">
              Live
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
            {/* LEFT: Editor Form */}
            <div className="order-2 lg:order-1 bg-white dark:bg-[#1b1f2a] p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-800 space-y-7">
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
                <label className="cursor-pointer btn-secondary">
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
                  className="px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800/50 focus:ring-2 focus:ring-purple-600 outline-none transition-all"
                />
                <div>
                  <input
                    type="text"
                    placeholder="Username * (letters, numbers, - _)"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '') })}
                    className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800/50 focus:ring-2 focus:ring-purple-600 outline-none transition-all"
                  />
                  <p className="mt-1 text-xs text-gray-400">Only lowercase letters, numbers, hyphens, underscores</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                <div>
                  <label className="block mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">School *</label>
                  <Select
                    options={filteredSchoolOptions}
                    value={formData.school ? { value: formData.school, label: formData.school } : null}
                    inputValue={schoolInput}
                    onInputChange={(v, { action }) => { if (action === 'input-change') setSchoolInput(v); }}
                    onChange={(o: SingleValue<Option>) => setFormData({ ...formData, school: o?.value || '' })}
                    filterOption={() => true}
                    noOptionsMessage={({ inputValue }) =>
                      inputValue.length < 2 ? 'Type 2+ characters to search…' : 'No matches'
                    }
                    styles={customSelectStyles}
                  />
                </div>
                <div>
                  <label className="block mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">Major *</label>
                  <Select
                    options={filteredMajorOptions}
                    value={formData.major ? { value: formData.major, label: formData.major } : null}
                    inputValue={majorInput}
                    onInputChange={(v, { action }) => { if (action === 'input-change') setMajorInput(v); }}
                    onChange={(o: SingleValue<Option>) => setFormData({ ...formData, major: o?.value || '' })}
                    filterOption={() => true}
                    noOptionsMessage={({ inputValue }) =>
                      inputValue.length < 2 ? 'Type 2+ characters to search…' : 'No matches'
                    }
                    styles={customSelectStyles}
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                <input
                  type="text"
                  placeholder="Graduation Year (e.g. 2026)"
                  value={formData.graduationYear}
                  onChange={(e) => setFormData({ ...formData, graduationYear: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800/50 focus:ring-2 focus:ring-purple-600 outline-none transition-all"
                />
                <input
                  type="email"
                  placeholder="Email *"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800/50 focus:ring-2 focus:ring-purple-600 outline-none transition-all"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                <input
                  type="tel"
                  placeholder="Phone (optional)"
                  value={formData.phone || ''}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800/50 focus:ring-2 focus:ring-purple-600 outline-none transition-all"
                />
                <input
                  type="url"
                  placeholder="LinkedIn URL (optional)"
                  value={formData.linkedin || ''}
                  onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800/50 focus:ring-2 focus:ring-purple-600 outline-none transition-all"
                />
              </div>

              {/* Portfolio URL */}
              <input
                type="url"
                placeholder="Portfolio / Website URL (optional)"
                value={formData.portfolioUrl || ''}
                onChange={(e) => setFormData({ ...formData, portfolioUrl: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800/50 focus:ring-2 focus:ring-purple-600 outline-none transition-all"
              />

              {/* Custom Links */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Custom Links (optional, up to 5)</label>
                  {formData.customLinks.length < 5 && (
                    <button
                      type="button"
                      onClick={addCustomLink}
                      className="flex items-center gap-1 text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline"
                    >
                      <PlusCircle className="w-3.5 h-3.5" /> Add Link
                    </button>
                  )}
                </div>
                {formData.customLinks.map((link, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Label (e.g. GitHub)"
                      value={link.label}
                      onChange={(e) => updateCustomLink(idx, 'label', e.target.value)}
                      className="w-1/3 px-3 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800/50 focus:ring-2 focus:ring-purple-600 outline-none text-sm transition-all"
                    />
                    <input
                      type="url"
                      placeholder="https://..."
                      value={link.url}
                      onChange={(e) => updateCustomLink(idx, 'url', e.target.value)}
                      className="flex-1 px-3 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800/50 focus:ring-2 focus:ring-purple-600 outline-none text-sm transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => removeCustomLink(idx)}
                      className="px-3 py-2.5 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors text-sm font-bold"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>

              {/* Resume upload */}
              <div className="flex flex-col items-start space-y-2 p-4 bg-gray-50 dark:bg-gray-800/30 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Resumé (PDF strictly)
                </label>
                <div className="flex items-center gap-4">
                  <label className="cursor-pointer btn-secondary text-sm">
                    {resumeUploading ? (
                      <>
                        <Loader2 className="animate-spin w-4 h-4" /> Uploading...
                      </>
                    ) : (
                      <>
                        <FileText className="w-4 h-4" />
                        {formData.resumeUrl ? 'Replace Base Resumé' : 'Upload Standard Resumé'}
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
                      className="text-purple-600 dark:text-purple-400 text-sm font-medium hover:underline flex items-center gap-1"
                    >
                      <Eye className="w-4 h-4" /> View Current
                    </a>
                  )}
                </div>
              </div>

              <textarea
                placeholder="Your short professional bio... *"
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                rows={4}
                className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800/50 focus:ring-2 focus:ring-purple-600 outline-none transition-all resize-none"
              />

              <div className="flex justify-between gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
                <button
                  onClick={() => {
                    // Reset draft to actual saved profile
                    if (profileData) setFormData(profileData);
                    setIsEditing(false);
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveProfile}
                  disabled={saving}
                  className="btn-primary"
                >
                  {saving ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </div>

            {/* RIGHT: Live Preview (Sticky on Desktop) */}
            <div className="order-1 lg:order-2">
              <div className="lg:sticky lg:top-8 pointer-events-none opacity-90 scale-95 lg:scale-100 transform origin-top transition-all">
                <div className="mb-4 text-center">
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400 text-xs font-bold tracking-wide uppercase">
                    <div className="w-2 h-2 rounded-full bg-pink-500 animate-pulse" />
                    Live Preview
                  </span>
                </div>
                <ProfileCard profile={{ ...formData }} isPreview={true} />
              </div>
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
      <motion.div
        variants={staggerContainer}
        initial={prefersReducedMotion ? 'show' : 'hidden'}
        animate="show"
        className="max-w-6xl mx-auto p-6 sm:p-8 space-y-8"
      >
        {/* Hero */}
        <motion.div variants={fadeInUp} className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-r from-purple-600/10 via-pink-600/10 to-blue-600/10 p-8 sm:p-10 shadow transition-all hover:shadow-glow">
          <h1 className="text-3xl font-bold mb-2">
            Welcome back,{' '}
            <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent drop-shadow-sm">
              {profileData?.name}
            </span>
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Connect smarter. <span className="font-semibold text-purple-600 dark:text-purple-400">Share instantly.</span> ⚡
          </p>
          <div className="flex flex-wrap gap-4">
            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsEditing(true)}
              className="px-6 py-3 bg-white dark:bg-gray-900 rounded-xl font-semibold shadow hover:shadow-md transition-all flex items-center gap-2 border border-gray-100 dark:border-gray-800"
            >
              <Edit className="w-4 h-4" />
              Edit Profile
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: "0px 10px 30px -10px rgba(147, 51, 234, 0.5)" }}
              whileTap={{ scale: 0.95 }}
              onClick={handleShareProfile}
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold shadow hover:shadow-glow transition-all flex items-center gap-2"
            >
              <Share2 className="w-4 h-4" /> Share Profile
            </motion.button>
          </div>
          <span className="absolute right-6 bottom-2 text-8xl font-extrabold text-purple-600/5 dark:text-purple-500/10 select-none hidden sm:block">
            Career Tap
          </span>
        </motion.div>

        {completion < 100 && (
          <motion.div variants={fadeInUp} className="bg-gradient-to-br from-orange-50 to-amber-50 dark:from-[#2a1a10] dark:to-[#1a1510] rounded-2xl p-6 sm:p-8 shadow-sm border border-orange-100 dark:border-orange-500/20 transition-all hover:shadow-md">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
              <div className="w-20 h-20 shrink-0">
                <CircularProgressbar
                  value={completion}
                  text={`${completion}%`}
                  styles={buildStyles({
                    pathColor: '#f97316',
                    textColor: '#f97316',
                    trailColor: 'rgba(249, 115, 22, 0.15)',
                  })}
                />
              </div>
              <div className="flex-1 text-center sm:text-left">
                <h3 className="text-xl font-bold mb-2 text-orange-900 dark:text-orange-400">Profile Incomplete</h3>
                <p className="text-orange-800/80 dark:text-orange-300/80 text-sm mb-4 font-medium">
                  Stand out to recruiters! Add these missing details to reach 100%:
                </p>
                <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                  {required.filter(f => !(formData as any)[f]).map(field => {
                    const label = field === 'photoUrl' ? 'Profile Picture' : field === 'resumeUrl' ? 'Resume' : field.charAt(0).toUpperCase() + field.slice(1);
                    return (
                      <button
                        key={field}
                        onClick={() => setIsEditing(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-orange-100 dark:bg-orange-500/20 text-orange-700 dark:text-orange-400 text-xs font-bold rounded-lg hover:bg-orange-200 dark:hover:bg-orange-500/30 transition-colors shadow-sm"
                      >
                        <PlusCircle className="w-3.5 h-3.5" /> Add {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Stats */}
        <motion.div ref={statsRef} variants={staggerContainer} className="grid sm:grid-cols-3 gap-6">
          {[
            {
              icon: Eye, label: 'Profile Views', value: profileData?.views || 0,
              color: '#8b5cf6', data: generateSparkline(profileData?.views || 0)
            },
            {
              icon: Share2, label: 'Link Clicks', value: profileData?.clicks || 0,
              color: '#ec4899', data: generateSparkline(profileData?.clicks || 0)
            },
            {
              icon: TrendingUp, label: 'Engagement %',
              value: profileData?.views > 0 ? Math.round((profileData?.clicks / profileData?.views) * 100) : 0,
              color: '#10b981', data: generateSparkline(profileData?.views > 0 ? Math.round((profileData?.clicks / profileData?.views) * 100) : 0)
            },
          ].map(({ icon: Icon, label, value, color, data }) => (
            <motion.div
              variants={fadeInUp}
              whileHover={{ y: -5, scale: 1.02 }}
              key={label}
              className="bg-white dark:bg-[#1b1f2a] p-6 rounded-2xl shadow hover:shadow-3d transition-all border border-gray-100 dark:border-gray-800 relative overflow-hidden group flex flex-col justify-between min-h-[160px]"
            >
              <div className="flex items-center justify-between mb-4 relative z-10">
                <div className="p-2.5 rounded-xl transition-colors duration-300" style={{ backgroundColor: `${color}15`, color: color }}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
              <div className="relative z-10">
                <span className="text-3xl font-extrabold text-gray-900 dark:text-white">
                  <AnimatedNumber value={value} />
                  {label.includes('%') ? '%' : ''}
                </span>
                <p className="text-gray-500 dark:text-gray-400 font-medium text-sm mt-1">{label}</p>
              </div>

              <div className="absolute bottom-0 left-0 right-0 h-20 opacity-20 group-hover:opacity-40 transition-opacity duration-500 pointer-events-none">
                {statsInView && (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data}>
                      <Line
                        type="monotone"
                        dataKey="value"
                        stroke={color}
                        strokeWidth={3}
                        dot={false}
                        isAnimationActive={!prefersReducedMotion}
                        animationDuration={1500}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Main cards */}
        <motion.div variants={staggerContainer} className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <motion.div variants={fadeInUp} className="card p-6 sm:p-8 space-y-6 card-hover flex flex-col h-full justify-between">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-display font-bold gradient-text">Your Profile</h2>
              <motion.button
                whileHover={{ scale: 1.1, rotate: 15 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsEditing(true)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded-xl transition-colors"
                title="Edit Profile"
              >
                <Edit className="w-5 h-5 text-gray-500 dark:text-gray-400" />
              </motion.button>
            </div>

            <div className="flex flex-col items-center text-center pb-4 border-b border-gray-100 dark:border-white/10 flex-grow">
              {profileData?.photoUrl ? (
                <img
                  src={profileData.photoUrl}
                  className="w-28 h-28 rounded-full object-cover border-4 border-purple-100 dark:border-purple-900/50 shadow-md mb-4"
                  alt="Profile Photo"
                />
              ) : (
                <div className="w-28 h-28 rounded-full bg-gray-100 dark:bg-white/5 flex items-center justify-center border-4 border-gray-200 dark:border-gray-700 mb-4">
                  <span className="text-3xl text-gray-400 font-display">{profileData?.name?.[0]?.toUpperCase()}</span>
                </div>
              )}
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">{profileData?.name}</h3>
              <p className="text-purple-600 dark:text-pink-500 font-medium mb-2">@{profileData?.username}</p>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                {profileData?.major} at {profileData?.school}
              </p>
              <p className="text-gray-500 dark:text-gray-500 text-xs mt-2 font-medium bg-gray-100 dark:bg-white/5 px-3 py-1 rounded-full inline-block">Class of {profileData?.graduationYear}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-auto pt-2">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => router.push(`/profile/${profileData.username}`)}
                className="btn-primary py-3 text-sm"
              >
                View Live
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleShareProfile}
                className="btn-secondary py-3 text-sm"
              >
                <Share2 className="w-4 h-4 mr-2" /> Share
              </motion.button>
            </div>
          </motion.div>

          {/* Share Block & PRO CTA Column */}
          <motion.div variants={fadeInUp} className="flex flex-col gap-6">
            <div className="card p-6 sm:p-8 card-hover flex flex-col items-center flex-grow justify-center">
              <h2 className="text-2xl font-display font-bold mb-6 self-start text-gray-900 dark:text-white">Share App</h2>
              <div className="p-4 bg-white rounded-2xl shadow-sm border border-gray-100 mb-6 group transition-all hover:scale-[1.02] hover:shadow-glow">
                <QRCodeGenerator url={profileUrl} />
              </div>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleShareProfile}
                className="w-full py-4 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl font-bold text-lg shadow hover:shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <Share2 className="w-5 h-5" /> Copy Link
              </motion.button>
            </div>

            <div className="transform transition-all hover:scale-[1.01]">
              <NFCWriter url={profileUrl} />
            </div>

            {/* 💼 Career Tap Pro — Coming Soon */}
            <div className="card p-6 sm:p-8 text-center overflow-hidden relative border-purple-500/30 transition-all hover:shadow-[0_0_30px_rgba(147,51,234,0.3)] hover:-translate-y-1 duration-300">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-600/10 via-transparent to-pink-600/10" />
              <div className="relative z-10">
                <h2 className="text-2xl font-display font-extrabold mb-3 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  Career Tap <span className="text-white bg-purple-600 px-2 py-0.5 rounded-lg text-lg align-middle shadow-lg font-black italic ml-1">PRO</span>
                </h2>
                <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm font-medium leading-relaxed">
                  Unlock advanced analytics, recruiter insights, and custom branding templates.
                </p>
                <button
                  disabled
                  className="px-8 py-3.5 rounded-xl bg-gray-100 dark:bg-white/5 text-gray-400 dark:text-white/50 font-bold cursor-not-allowed border border-gray-200 dark:border-white/10 shadow-inner transition-colors"
                >
                  Coming Soon 🚀
                </button>
              </div>
            </div>

          </motion.div>
        </motion.div>
      </motion.div>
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
