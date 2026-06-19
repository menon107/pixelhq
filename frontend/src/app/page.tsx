'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/store/auth.store';
import Link from 'next/link';
import { GameButton } from '@/components/ui/game';

const features = [
  { icon: '🟢', label: 'Live presence' },
  { icon: '🎙️', label: 'Proximity voice' },
  { icon: '🗺️', label: '2D world' },
  { icon: '💬', label: 'Office chat' },
  { icon: '🎯', label: 'Meeting zones' },
  { icon: '⚔️', label: 'Status quests' },
];

const steps = [
  { step: 'I', title: 'Enter the realm', desc: 'Log in and appear on the office map instantly.' },
  { step: 'II', title: 'Explore freely', desc: 'WASD to traverse desks, lounges, and war rooms.' },
  { step: 'III', title: 'Rally allies', desc: 'Voice and chat awaken when you draw near.' },
];

export default function LandingPage() {
  const router = useRouter();
  const { user, isInitialized } = useAuthStore();

  useEffect(() => {
    if (isInitialized && user) {
      router.push('/office');
    }
  }, [isInitialized, user, router]);

  return (
    <div className="min-h-screen starfield-bg flex flex-col">
      <nav className="border-b-2 border-sos-gold/20 px-6 py-4 flex items-center justify-between max-w-6xl mx-auto w-full">
        <div className="flex items-center gap-1">
          <span className="pixel-logo text-lg tracking-widest">PIXEL</span>
          <span className="font-pixel text-xs text-sos-teal-lt">HQ</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm text-sos-cream/60 hover:text-sos-gold-lt transition-colors px-3 py-1.5">
            Sign in
          </Link>
          <Link href="/register">
            <GameButton size="sm">Begin Quest</GameButton>
          </Link>
        </div>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 game-panel px-4 py-2 mb-8">
            <span className="w-2 h-2 bg-sos-teal-lt rounded-full animate-pulse shadow-[0_0_6px_#3a8a9e]" />
            <span className="font-pixel text-[9px] text-sos-gold-dk tracking-widest">NOW IN OPEN BETA</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold leading-tight mb-6 text-sos-cream">
            Your office,{' '}
            <span className="pixel-logo">reimagined</span>
          </h1>

          <p className="text-lg text-sos-cream/50 max-w-xl mx-auto mb-10 leading-relaxed">
            A real-time 2D virtual realm. Walk the halls, see your allies live, and forge connections
            the moment you stand together.
          </p>

          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link href="/register">
              <GameButton size="lg">Enter the Office →</GameButton>
            </Link>
            <Link href="/login">
              <GameButton variant="secondary" size="lg">Sign In</GameButton>
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 mt-10">
            {features.map((f) => (
              <div
                key={f.label}
                className="flex items-center gap-1.5 game-panel px-3 py-1.5 text-xs text-sos-text"
              >
                <span>{f.icon}</span>
                {f.label}
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="mt-16 w-full max-w-4xl"
        >
          <div className="game-panel overflow-hidden aspect-[16/9] flex items-center justify-center relative">
            <div className="absolute inset-0 bg-gradient-to-b from-sos-teal/10 to-sos-deep/60 pointer-events-none z-10" />
            <div className="text-center z-20">
              <div className="text-6xl mb-4">🏰</div>
              <p className="font-pixel text-[10px] text-sos-gold-dk tracking-wider">
                THE OFFICE AWAITS
              </p>
            </div>
            {[
              { x: '20%', y: '40%', color: '#3a8a9e' },
              { x: '45%', y: '55%', color: '#d4a843' },
              { x: '60%', y: '35%', color: '#6a5a8e' },
              { x: '75%', y: '60%', color: '#c06080' },
              { x: '30%', y: '65%', color: '#3a8a9e' },
            ].map((dot, i) => (
              <div
                key={i}
                className="absolute w-3 h-3 rounded-sm animate-bounce-gentle border border-sos-gold-dk/50"
                style={{ left: dot.x, top: dot.y, background: dot.color, animationDelay: `${i * 0.3}s` }}
              />
            ))}
          </div>
        </motion.div>

        <div className="mt-20 max-w-4xl w-full">
          <h2 className="font-pixel text-sm text-sos-gold-lt text-center mb-10 tracking-widest">
            ✦ HOW IT WORKS
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {steps.map((s, i) => (
              <motion.div
                key={s.step}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + i * 0.1 }}
                className="game-panel p-5 text-center"
              >
                <div className="font-pixel text-sos-gold text-lg mb-3">{s.step}</div>
                <h3 className="font-semibold mb-2 text-sos-text">{s.title}</h3>
                <p className="text-sm text-sos-text-dim leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </main>

      <footer className="border-t-2 border-sos-gold/15 py-6 text-center font-pixel text-[9px] text-sos-cream/30 tracking-widest">
        PIXELHQ — VIRTUAL OFFICE REALM
      </footer>
    </div>
  );
}
