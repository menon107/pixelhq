'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { apiClient } from '@/lib/api-client';
import { Users, MessageSquare, Activity, LayoutGrid, ArrowLeft, Shield } from 'lucide-react';
import Link from 'next/link';

interface Stats {
  totalUsers: number;
  activeUsers: number;
  totalMessages: number;
  totalRooms: number;
}

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

export default function AdminPage() {
  const router = useRouter();
  const { user, isInitialized } = useAuthStore();
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isInitialized && (!user || user.role !== 'admin')) {
      router.push('/office');
    }
  }, [isInitialized, user, router]);

  useEffect(() => {
    if (user?.role !== 'admin') return;
    Promise.all([
      apiClient.get<{ stats: Stats }>('/admin/stats'),
      apiClient.get<{ users: AdminUser[] }>('/admin/users'),
    ])
      .then(([statsData, usersData]) => {
        setStats(statsData.stats);
        setUsers(usersData.users);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user]);

  if (!user || user.role !== 'admin') return null;

  const statCards = [
    { label: 'Total users', value: stats?.totalUsers ?? '—', icon: Users, color: '#6366f1' },
    { label: 'Online now', value: stats?.activeUsers ?? '—', icon: Activity, color: '#10b981' },
    { label: 'Messages sent', value: stats?.totalMessages ?? '—', icon: MessageSquare, color: '#3b82f6' },
    { label: 'Rooms', value: stats?.totalRooms ?? '—', icon: LayoutGrid, color: '#a855f7' },
  ];

  return (
    <div className="min-h-screen bg-office-bg text-white p-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/office"
            className="flex items-center gap-1.5 text-white/40 hover:text-white/70 text-sm transition-colors"
          >
            <ArrowLeft size={14} />
            Back to office
          </Link>
          <div className="flex items-center gap-2">
            <Shield size={18} className="text-indigo-400" />
            <h1 className="text-xl font-bold">Admin Dashboard</h1>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {statCards.map((s) => (
            <div key={s.label} className="bg-[#1e2230] border border-white/8 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <s.icon size={14} style={{ color: s.color }} />
                <span className="text-xs text-white/40">{s.label}</span>
              </div>
              <div className="text-2xl font-bold" style={{ color: s.color }}>
                {loading ? '—' : s.value}
              </div>
            </div>
          ))}
        </div>

        {/* Users table */}
        <div className="bg-[#1e2230] border border-white/8 rounded-xl overflow-hidden">
          <div className="px-5 py-3 border-b border-white/8">
            <h2 className="text-sm font-semibold text-white/80">Users</h2>
          </div>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5">
                  {['Name', 'Email', 'Role', 'Status', 'Joined'].map((h) => (
                    <th key={h} className="px-5 py-2.5 text-left text-xs text-white/30 font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-white/4 hover:bg-white/3 transition-colors">
                    <td className="px-5 py-3 text-sm text-white/80 font-medium">{u.name}</td>
                    <td className="px-5 py-3 text-xs text-white/50">{u.email}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          u.role === 'admin'
                            ? 'bg-indigo-500/20 text-indigo-400'
                            : 'bg-white/8 text-white/50'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`w-2 h-2 rounded-full inline-block ${
                          u.isActive ? 'bg-green-400' : 'bg-red-500'
                        }`}
                      />
                    </td>
                    <td className="px-5 py-3 text-xs text-white/30">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
