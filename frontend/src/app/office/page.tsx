'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { useOfficeStore } from '@/store/office.store';
import { useSocket } from '@/hooks/use-socket';
import { OfficeCanvas } from '@/components/office/office-canvas';
import { Topbar } from '@/components/topbar/topbar';
import { PeopleSidebar } from '@/components/sidebar/people-sidebar';
import { RightPanel } from '@/components/panels/right-panel';
import { ChatPanel } from '@/components/panels/chat-panel';
import { Minimap } from '@/components/minimap/minimap';
import { ProximityIndicator } from '@/components/office/proximity-indicator';
import { AnnouncementBanner } from '@/components/office/announcement-banner';
import { StatusModal } from '@/components/modals/status-modal';
import { ZoneModal } from '@/components/modals/zone-modal';
import { motion, AnimatePresence } from 'framer-motion';

export default function OfficePage() {
  const router = useRouter();
  const { user, isInitialized } = useAuthStore();
  const { showMinimap, isStatusModalOpen, isZoneModalOpen, announcements } = useOfficeStore();

  useSocket();

  useEffect(() => {
    if (isInitialized && !user) {
      router.push('/login');
    }
  }, [isInitialized, user, router]);

  if (!isInitialized || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen starfield-bg">
        <div className="game-panel p-8 flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-sos-gold border-t-transparent rounded-full animate-spin" />
          <p className="font-pixel text-[10px] text-sos-gold-dk tracking-widest animate-pulse">
            ENTERING OFFICE…
          </p>
        </div>
      </div>
    );
  }

  const pinnedAnnouncement = announcements.find((a) => a.isPinned);

  return (
    <div className="flex flex-col h-screen overflow-hidden starfield-bg select-none">
      <Topbar />

      <AnimatePresence>
        {pinnedAnnouncement && <AnnouncementBanner announcement={pinnedAnnouncement} />}
      </AnimatePresence>

      <div className="flex flex-1 overflow-hidden relative p-1 gap-1">
        <PeopleSidebar />

        {/* Game viewport */}
        <div className="flex-1 relative overflow-hidden canvas-viewport shadow-[0_4px_0_#1a1020]">
          {/* Brand pill — Office HTML overlay */}
          <div className="absolute top-4 left-4 z-20 pointer-events-none">
            <div className="phq-brand-pill">
              PixelHQ — Main Office
            </div>
          </div>

          <OfficeCanvas />
          <ProximityIndicator />

          <AnimatePresence>
            {showMinimap && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="absolute top-4 right-4 z-30"
              >
                <Minimap />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Controls hint — Office HTML style */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
            <div className="phq-hint-pill">Arrow keys / WASD to walk around</div>
          </div>
        </div>

        <RightPanel />
      </div>

      <ChatPanel />

      <AnimatePresence>
        {isStatusModalOpen && <StatusModal />}
      </AnimatePresence>
      <AnimatePresence>
        {isZoneModalOpen && <ZoneModal />}
      </AnimatePresence>
    </div>
  );
}
