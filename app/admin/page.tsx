'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { db, analytics, logEvent } from '@/lib/firebase';
import {
  collection,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  getDoc,
  query,
  limit,
  orderBy, 
} from 'firebase/firestore';
import {
  Loader2,
  CheckCircle,
  XCircle,
  Trash2,
  Search,
  ChevronDown,
  Filter,
  Download,
  BarChart3,
} from 'lucide-react';

export default function AdminPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);

  // 🔍 Search + Sort + Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'views' | 'clicks' | 'createdAt'>('views');
  const [filterVerified, setFilterVerified] = useState<'all' | 'verified' | 'unverified'>('all');

  // 📊 Analytics snapshot state
  const [metrics, setMetrics] = useState({
    totalUsers: 0,
    verifiedUsers: 0,
    avgViews: 0,
    avgClicks: 0,
    avgEngagement: '0',
  });

  // ✅ Check Admin Role
  useEffect(() => {
    const checkAdmin = async () => {
      if (!loading && !user) {
        router.push('/login');
        return;
      }

      if (user) {
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          const data = userDoc.exists() ? userDoc.data() : null;

          if (data?.role === 'admin') {
            setIsAdmin(true);
          } else {
            console.warn('User is not admin — redirecting to dashboard');
            router.push('/dashboard');
          }
        } catch (err) {
          console.error('Error verifying admin role:', err);
          router.push('/dashboard');
        }
      }
    };

    checkAdmin();
  }, [user, loading, router]);

  // ✅ Track admin dashboard visits
  useEffect(() => {
    if (analytics && isAdmin) {
      logEvent(analytics, 'page_view', { page: 'admin_dashboard' });
    }
  }, [isAdmin]);

  // ✅ Load All Users + compute metrics
  useEffect(() => {
    if (!isAdmin) return;

    const fetchUsers = async () => {
      setLoadingUsers(true);
      try {
        const q = query(collection(db, 'users'), orderBy('views', 'desc'), limit(500)); // or just limit(500)
        const snapshot = await getDocs(q);
        const list = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));

        setUsers(list);

        // compute live metrics
        const total = list.length;
        const verified = list.filter((u: any) => u.verified).length;
        const totalViews = list.reduce((sum: number, u: any) => sum + (u.views || 0), 0);
        const totalClicks = list.reduce((sum: number, u: any) => sum + (u.clicks || 0), 0);
        const avgEngagement =
          totalViews > 0 ? ((totalClicks / totalViews) * 100).toFixed(1) : '0';

        setMetrics({
          totalUsers: total,
          verifiedUsers: verified,
          avgViews: total ? Math.round(totalViews / total) : 0,
          avgClicks: total ? Math.round(totalClicks / total) : 0,
          avgEngagement,
        });
      } catch (err) {
        console.error('Error fetching users:', err);
      } finally {
        setLoadingUsers(false);
      }
    };

    fetchUsers();
  }, [isAdmin]);

  // ✅ Toggle Verified
  const toggleVerified = async (id: string, verified: boolean) => {
    try {
      await updateDoc(doc(db, 'users', id), { verified: !verified });
      setUsers((prev) =>
        prev.map((u) => (u.id === id ? { ...u, verified: !verified } : u))
      );
    } catch (err) {
      console.error('Error updating verified status:', err);
    }
  };

  // ✅ Delete User
  const deleteUser = async (id: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      await deleteDoc(doc(db, 'users', id));
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (err) {
      console.error('Error deleting user:', err);
    }
  };

  // ✅ CSV Export
  const exportToCSV = () => {
    if (users.length === 0) {
      alert('No user data available to export.');
      return;
    }

    const headers = [
      'Name',
      'Email',
      'Views',
      'Clicks',
      'Verified',
      'Created At',
      'Major',
      'School',
      'Role',
    ];

    const csvRows = [
      headers.join(','),
      ...users.map((u) =>
        [
          `"${u.name || ''}"`,
          `"${u.email || ''}"`,
          u.views || 0,
          u.clicks || 0,
          u.verified ? 'Yes' : 'No',
          u.createdAt || '',
          `"${u.major || ''}"`,
          `"${u.school || ''}"`,
          `"${u.role || ''}"`,
        ].join(',')
      ),
    ];

    const csvData = csvRows.join('\n');
    const blob = new Blob([csvData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    const filename = `users_export_${new Date().toISOString().split('T')[0]}.csv`;
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // 🧠 Derived Filtered + Sorted Users
  const filteredUsers = useMemo(() => {
    let filtered = users;

    if (searchTerm.trim()) {
      filtered = filtered.filter(
        (u) =>
          u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          u.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterVerified !== 'all') {
      filtered = filtered.filter((u) =>
        filterVerified === 'verified' ? u.verified : !u.verified
      );
    }

    filtered.sort((a, b) => {
      if (sortBy === 'views') return (b.views || 0) - (a.views || 0);
      if (sortBy === 'clicks') return (b.clicks || 0) - (a.clicks || 0);
      if (sortBy === 'createdAt')
        return (
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime()
        );
      return 0;
    });

    return filtered;
  }, [users, searchTerm, sortBy, filterVerified]);

  // LOADING / NO ACCESS STATES
  if (loading || isAdmin === null) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-800 dark:text-gray-100 dark:bg-[#0e1117]">
        <Loader2 className="animate-spin w-6 h-6 mr-2" /> Checking admin access...
      </div>
    );
  }

  if (!isAdmin) return null;

  // ✅ Admin Dashboard UI
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0e1117] text-gray-900 dark:text-gray-100 px-6 py-10 transition-colors duration-300">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-center">Admin Dashboard</h1>

        {/* 📊 Analytics Snapshot */}
        <div className="bg-white dark:bg-[#1b1f2a] rounded-2xl shadow-md p-6 mb-10 border border-gray-200/50 dark:border-white/10">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-6 h-6 text-purple-600" />
            <h2 className="text-xl font-semibold">Analytics Snapshot</h2>
          </div>

          <div className="grid sm:grid-cols-5 gap-4 text-center">
            <div className="p-4 rounded-xl bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30">
              <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                {metrics.totalUsers}
              </p>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Total Users
              </p>
            </div>

            <div className="p-4 rounded-xl bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30">
              <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                {metrics.verifiedUsers}
              </p>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Verified Users
              </p>
            </div>

            <div className="p-4 rounded-xl bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30">
              <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                {metrics.avgViews}
              </p>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Avg. Profile Views
              </p>
            </div>

            <div className="p-4 rounded-xl bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30">
              <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                {metrics.avgClicks}
              </p>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Avg. Profile Clicks
              </p>
            </div>

            <div className="p-4 rounded-xl bg-gradient-to-br from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30">
              <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                {metrics.avgEngagement}%
              </p>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Avg. Engagement Rate
              </p>
            </div>
          </div>

          <p className="mt-4 text-xs text-gray-500 dark:text-gray-400">
            *Full analytics view available in Firebase Console → Analytics → Dashboard
          </p>
        </div>

        {/* 🔍 Top Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          {/* Search */}
          <div className="relative w-full sm:w-1/3">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-white dark:bg-[#1b1f2a] border border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-purple-600 outline-none text-gray-900 dark:text-gray-100"
            />
          </div>

          {/* Sort + Filter + Export */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-center">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <select
                value={filterVerified}
                onChange={(e) => setFilterVerified(e.target.value as any)}
                className="bg-white dark:bg-[#1b1f2a] border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-600"
              >
                <option value="all">All Users</option>
                <option value="verified">Verified Only</option>
                <option value="unverified">Unverified Only</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <ChevronDown className="w-4 h-4 text-gray-500" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-white dark:bg-[#1b1f2a] border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-600"
              >
                <option value="views">Sort by Views</option>
                <option value="clicks">Sort by Clicks</option>
                <option value="createdAt">Sort by Date</option>
              </select>
            </div>

            {/* Export Button */}
            <button
              onClick={exportToCSV}
              className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-2 rounded-lg font-semibold text-sm hover:opacity-90 transition-all shadow-md"
            >
              <Download className="w-4 h-4" /> Export CSV
            </button>
          </div>
        </div>

        {/* 🧾 User Table */}
        {loadingUsers ? (
          <div className="flex items-center justify-center">
            <Loader2 className="animate-spin w-6 h-6 mr-2" /> Loading users...
          </div>
        ) : filteredUsers.length === 0 ? (
          <p className="text-center text-gray-500 dark:text-gray-400">
            No users found.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 text-sm">
              <thead className="bg-gray-100 dark:bg-[#1b1f2a]">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold">Name</th>
                  <th className="px-4 py-3 text-left font-semibold">Email</th>
                  <th className="px-4 py-3 text-left font-semibold">Views</th>
                  <th className="px-4 py-3 text-left font-semibold">Clicks</th>
                  <th className="px-4 py-3 text-left font-semibold">Verified</th>
                  <th className="px-4 py-3 text-left font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {filteredUsers.map((u) => (
                  <tr
                    key={u.id}
                    className="hover:bg-gray-50 dark:hover:bg-[#1a1d26] transition-colors"
                  >
                    <td className="px-4 py-3 font-medium">{u.name || '—'}</td>
                    <td className="px-4 py-3">{u.email || '—'}</td>
                    <td className="px-4 py-3">{u.views ?? 0}</td>
                    <td className="px-4 py-3">{u.clicks ?? 0}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => toggleVerified(u.id, u.verified)}
                        className={`flex items-center gap-1 font-semibold ${
                          u.verified
                            ? 'text-green-500 hover:text-green-600'
                            : 'text-gray-400 hover:text-green-500'
                        }`}
                      >
                        {u.verified ? (
                          <>
                            <CheckCircle className="w-4 h-4" /> Yes
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4" /> No
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => deleteUser(u.id)}
                        className="text-red-500 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
