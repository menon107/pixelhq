'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/store/auth.store';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { GameButton, GameInput } from '@/components/ui/game';

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuthStore();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      router.push('/office');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen starfield-bg flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm"
      >
        <div className="text-center mb-6">
          <Link href="/" className="inline-block mb-2">
            <span className="pixel-logo text-2xl tracking-widest">PIXEL</span>
            <span className="font-pixel text-sm text-sos-teal-lt ml-1">HQ</span>
          </Link>
          <p className="text-sos-cream/50 text-sm">Register your adventurer</p>
        </div>

        <div className="game-panel">
          <div className="game-panel-title">✦ Create Account</div>
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            <div>
              <label className="game-label mb-1.5 block">Your name</label>
              <GameInput
                type="text"
                value={form.name}
                onChange={set('name')}
                placeholder="Alex Chen"
                required
                minLength={2}
              />
            </div>

            <div>
              <label className="game-label mb-1.5 block">Email</label>
              <GameInput
                type="email"
                value={form.email}
                onChange={set('email')}
                placeholder="you@company.com"
                required
              />
            </div>

            <div>
              <label className="game-label mb-1.5 block">Password</label>
              <div className="relative">
                <GameInput
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={set('password')}
                  placeholder="Min. 8 characters"
                  required
                  minLength={8}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-sos-text-dim hover:text-sos-text"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <p className="text-xs text-sos-text-dim mt-1">Uppercase, lowercase, and a number</p>
            </div>

            {error && (
              <div className="bg-red-100 border-2 border-red-400 text-red-700 text-sm px-4 py-3 rounded-sm">
                {error}
              </div>
            )}

            <GameButton type="submit" disabled={loading} className="w-full">
              {loading ? <Loader2 size={16} className="animate-spin" /> : null}
              {loading ? 'Creating…' : 'Join the Office →'}
            </GameButton>
          </form>
        </div>

        <p className="text-center text-xs text-sos-cream/40 mt-6">
          Already registered?{' '}
          <Link href="/login" className="text-sos-gold-lt hover:text-sos-gold font-medium transition-colors">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
