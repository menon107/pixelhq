'use client';

import { useOfficeStore } from '@/store/office.store';
import { useAuthStore } from '@/store/auth.store';
import { useRouter } from 'next/navigation';
import { Bell, Map, LogOut, Settings, ChevronDown, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { disconnectSocket } from '@/hooks/use-socket';
import { Portrait } from '@/components/ui/game';

export function Topbar() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const {
    roomName,
    players,
    unreadCount,
    clearUnread,
    toggleMinimap,
    showMinimap,
    setStatusModalOpen,
    myPresence,
    setActiveRightTab,
  } = useOfficeStore();

  const [menuOpen, setMenuOpen] = useState(false);
  const totalOnline = players.size + 1;

  const handleLogout = async () => {
    disconnectSocket();
    await logout();
    router.push('/login');
  };

  const status = myPresence?.status;

  return (
    <header className="h-11 shrink-0 z-50 relative">
      {/* Gold trim bar */}
      <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-sos-gold to-transparent" />
      <div className="h-full bg-[#1e1a38] border-b-2 border-[#1a1020] flex items-center px-4 gap-3 shadow-lg">
        {/* Logo */}
        <div className="phq-brand-pill text-sm py-1.5 px-3 shadow-[0_3px_0_#994411]">
          PixelHQ
        </div>

        <div className="h-4 w-px bg-sos-gold/30" />

        {/* Room + online */}
        <div className="flex items-center gap-2">
          <span className="font-pixel text-[9px] text-sos-gold-lt tracking-wide uppercase">
            {roomName}
          </span>
          <div className="flex items-center gap-1.5 bg-[#2e2a50] border border-[#1a1020] rounded-lg px-2 py-0.5">
            <div className="w-1.5 h-1.5 bg-[#22bb66] rounded-full animate-pulse shadow-[0_0_4px_#22bb66]" />
            <span className="text-[10px] text-sos-cream/70 font-medium">{totalOnline} online</span>
          </div>
        </div>

        <div className="flex-1" />

        {/* Actions */}
        <button
          onClick={toggleMinimap}
          className={`p-1.5 rounded-sm border transition-all ${
            showMinimap
              ? 'bg-sos-gold/20 border-sos-gold text-sos-gold-lt'
              : 'border-transparent text-sos-cream/40 hover:text-sos-gold-lt hover:border-sos-gold/30'
          }`}
          title="Toggle minimap (M)"
        >
          <Map size={14} />
        </button>

        <button
          onClick={() => {
            clearUnread();
            setActiveRightTab('feed');
          }}
          className="relative p-1.5 text-sos-cream/40 hover:text-sos-gold-lt border border-transparent hover:border-sos-gold/30 rounded-sm transition-all"
          title="Notifications"
        >
          <Bell size={14} />
          {unreadCount > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[8px] font-bold rounded-sm flex items-center justify-center border border-red-700"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </motion.span>
          )}
        </button>

        <div className="h-4 w-px bg-sos-gold/30" />

        {/* User menu */}
        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-2 py-1 px-2 rounded-sm hover:bg-sos-teal/30 border border-transparent hover:border-sos-gold/20 transition-all"
          >
            <Portrait
              name={user?.name || '?'}
              color={myPresence?.avatarConfig?.color}
              skinTone={myPresence?.avatarConfig?.skinTone}
              size="sm"
            />
            <div className="flex flex-col items-start leading-none">
              <span className="text-xs font-medium text-sos-cream/90">{user?.name}</span>
              {status && (
                <span className="text-[9px] text-sos-gold/70 mt-0.5 font-pixel">
                  {status.emoji} {status.text}
                </span>
              )}
            </div>
            <ChevronDown size={11} className="text-sos-gold/50" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-full mt-1 w-52 game-panel shadow-2xl z-50 overflow-hidden">
              <div className="game-panel-title">Menu</div>
              <button
                onClick={() => {
                  setStatusModalOpen(true);
                  setMenuOpen(false);
                }}
                className="flex items-center gap-2.5 w-full text-left px-4 py-2.5 text-sm text-sos-text hover:bg-sos-gold/10 transition-colors"
              >
                <span className="text-base">{status?.emoji || '🟢'}</span>
                Set status
              </button>
              <button
                onClick={() => {
                  router.push('/settings');
                  setMenuOpen(false);
                }}
                className="flex items-center gap-2.5 w-full text-left px-4 py-2.5 text-sm text-sos-text hover:bg-sos-gold/10 transition-colors"
              >
                <Settings size={14} className="text-sos-gold-dk" />
                Settings
              </button>
              {user?.role === 'admin' && (
                <button
                  onClick={() => {
                    router.push('/admin');
                    setMenuOpen(false);
                  }}
                  className="flex items-center gap-2.5 w-full text-left px-4 py-2.5 text-sm text-sos-text hover:bg-sos-gold/10 transition-colors"
                >
                  <Users size={14} className="text-sos-gold-dk" />
                  Admin panel
                </button>
              )}
              <div className="border-t-2 border-sos-panel-dk my-0.5" />
              <button
                onClick={handleLogout}
                className="flex items-center gap-2.5 w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut size={14} />
                Sign out
              </button>
            </div>
          )}

          {menuOpen && <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />}
        </div>
      </div>
    </header>
  );
}
