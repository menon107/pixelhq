'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/store/auth.store';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { GameButton, GameInput } from '@/components/ui/game';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      router.push('/office');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (type: 'admin' | 'user') => {
    if (type === 'admin') {
      setEmail('admin@pixelhq.dev');
      setPassword('Admin1234!');
    } else {
      setEmail('alex@pixelhq.dev');
      setPassword('Password1!');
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
          <p className="text-sos-cream/50 text-sm">Enter the virtual office</p>
        </div>

        <div className="game-panel p-5 mb-4">
          <p className="game-label mb-3">Demo Accounts</p>
          <div className="flex gap-2">
            <GameButton type="button" variant="secondary" size="sm" onClick={() => fillDemo('admin')} className="flex-1">
              Admin
            </GameButton>
            <GameButton type="button" variant="secondary" size="sm" onClick={() => fillDemo('user')} className="flex-1">
              Ally
            </GameButton>
          </div>
        </div>

        <div className="game-panel">
          <div className="game-panel-title">✦ Sign In</div>
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            <div>
              <label className="game-label mb-1.5 block">Email</label>
              <GameInput
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                required
              />
            </div>

            <div>
              <label className="game-label mb-1.5 block">Password</label>
              <div className="relative">
                <GameInput
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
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
            </div>

            {error && (
              <div className="bg-red-100 border-2 border-red-400 text-red-700 text-sm px-4 py-3 rounded-sm">
                {error}
              </div>
            )}

            <GameButton type="submit" disabled={loading} className="w-full">
              {loading ? <Loader2 size={16} className="animate-spin" /> : null}
              {loading ? 'Entering…' : 'Enter the Office →'}
            </GameButton>
          </form>
        </div>

        <p className="text-center text-xs text-sos-cream/40 mt-6">
          New adventurer?{' '}
          <Link href="/register" className="text-sos-gold-lt hover:text-sos-gold font-medium transition-colors">
            Create account
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
