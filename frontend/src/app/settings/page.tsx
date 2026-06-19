'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/auth.store';
import { apiClient } from '@/lib/api-client';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import { AVATAR_COLORS } from '@shared/constants';

export default function SettingsPage() {
  const router = useRouter();
  const { user, isInitialized, updateUser } = useAuthStore();

  const [profile, setProfile] = useState({
    name: user?.name || '',
    headline: user?.profile?.headline || '',
    department: user?.profile?.department || '',
    bio: user?.profile?.bio || '',
    timezone: user?.profile?.timezone || 'UTC',
  });

  const [avatar, setAvatar] = useState({
    color: user?.avatar?.color || '#6366f1',
    skinTone: user?.avatar?.skinTone || '#e8d5c4',
    hairColor: user?.avatar?.hairColor || '#2d1810',
  });

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (isInitialized && !user) router.push('/login');
  }, [isInitialized, user, router]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await Promise.all([
        apiClient.patch('/users/me/profile', profile),
        apiClient.patch('/users/me/avatar', avatar),
      ]);
      updateUser({ name: profile.name, profile: profile as any, avatar: avatar as any });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error(err);
    }
    setSaving(false);
  };

  const SKIN_TONES = ['#fddcb5', '#e8d5c4', '#c8a882', '#a07850', '#7a5030', '#4a2810'];
  const HAIR_COLORS = ['#1a0a00', '#2d1810', '#8b4513', '#d4a017', '#8a9ba8', '#e8e8e8'];

  if (!user) return null;

  return (
    <div className="min-h-screen bg-office-bg text-white p-6">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/office"
            className="flex items-center gap-1.5 text-white/40 hover:text-white/70 text-sm transition-colors"
          >
            <ArrowLeft size={14} />
            Back to office
          </Link>
          <h1 className="text-xl font-bold">Settings</h1>
        </div>

        {/* Avatar preview */}
        <div className="flex justify-center mb-8">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold text-white shadow-lg"
            style={{ background: avatar.color }}
          >
            {user.name.slice(0, 1).toUpperCase()}
          </div>
        </div>

        {/* Avatar color */}
        <div className="bg-[#1e2230] border border-white/8 rounded-2xl p-5 mb-4">
          <h2 className="text-sm font-semibold text-white/70 mb-4">Avatar Color</h2>
          <div className="flex flex-wrap gap-2">
            {AVATAR_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setAvatar((prev) => ({ ...prev, color: c }))}
                className="w-8 h-8 rounded-full transition-all"
                style={{
                  background: c,
                  outline: avatar.color === c ? '2px solid white' : 'none',
                  outlineOffset: 2,
                }}
              />
            ))}
          </div>

          <h2 className="text-sm font-semibold text-white/70 mt-5 mb-3">Skin Tone</h2>
          <div className="flex gap-2">
            {SKIN_TONES.map((c) => (
              <button
                key={c}
                onClick={() => setAvatar((prev) => ({ ...prev, skinTone: c }))}
                className="w-8 h-8 rounded-full border border-white/10 transition-all"
                style={{
                  background: c,
                  outline: avatar.skinTone === c ? '2px solid white' : 'none',
                  outlineOffset: 2,
                }}
              />
            ))}
          </div>

          <h2 className="text-sm font-semibold text-white/70 mt-5 mb-3">Hair Color</h2>
          <div className="flex gap-2">
            {HAIR_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setAvatar((prev) => ({ ...prev, hairColor: c }))}
                className="w-8 h-8 rounded-full border border-white/10 transition-all"
                style={{
                  background: c,
                  outline: avatar.hairColor === c ? '2px solid white' : 'none',
                  outlineOffset: 2,
                }}
              />
            ))}
          </div>
        </div>

        {/* Profile */}
        <div className="bg-[#1e2230] border border-white/8 rounded-2xl p-5 mb-4">
          <h2 className="text-sm font-semibold text-white/70 mb-4">Profile</h2>
          <div className="space-y-3">
            {[
              { key: 'name', label: 'Display name', placeholder: 'Your name' },
              { key: 'headline', label: 'Headline', placeholder: 'Senior Engineer' },
              { key: 'department', label: 'Department', placeholder: 'Engineering' },
            ].map(({ key, label, placeholder }) => (
              <div key={key}>
                <label className="block text-xs text-white/40 mb-1.5">{label}</label>
                <input
                  type="text"
                  value={(profile as any)[key]}
                  onChange={(e) => setProfile((prev) => ({ ...prev, [key]: e.target.value }))}
                  placeholder={placeholder}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-white/25 outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
            ))}
            <div>
              <label className="block text-xs text-white/40 mb-1.5">Bio</label>
              <textarea
                value={profile.bio}
                onChange={(e) => setProfile((prev) => ({ ...prev, bio: e.target.value }))}
                rows={3}
                placeholder="Tell your team about yourself…"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-white/25 outline-none focus:border-indigo-500 transition-colors resize-none"
              />
            </div>
          </div>
        </div>

        {/* Save */}
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors"
        >
          {saving ? (
            <Loader2 size={16} className="animate-spin" />
          ) : saved ? (
            '✓ Saved!'
          ) : (
            <>
              <Save size={16} />
              Save changes
            </>
          )}
        </button>
      </div>
    </div>
  );
}
