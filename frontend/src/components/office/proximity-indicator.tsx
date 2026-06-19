'use client';

import { useOfficeStore } from '@/store/office.store';
import { useSocket } from '@/hooks/use-socket';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic } from 'lucide-react';
import { Portrait, GameButton } from '@/components/ui/game';

export function ProximityIndicator() {
  const { nearbyUsers, setActiveRightTab } = useOfficeStore();
  const { waveAt } = useSocket();

  if (nearbyUsers.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      className="absolute bottom-16 left-1/2 -translate-x-1/2 z-20 pointer-events-none"
    >
      <div className="game-panel px-4 py-3 shadow-2xl pointer-events-auto min-w-[200px]">
        <p className="game-label text-center mb-3">
          ✦ {nearbyUsers.length} Nearby
        </p>
        <div className="flex gap-3 flex-wrap justify-center">
          <AnimatePresence>
            {nearbyUsers.slice(0, 5).map((u) => (
              <motion.div
                key={u.userId}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="flex flex-col items-center gap-1 group cursor-pointer"
                onClick={() => waveAt(u.userId)}
              >
                <div className="relative transition-transform group-hover:scale-110">
                  <Portrait
                    name={u.name}
                    color={u.avatarConfig?.color}
                    skinTone={u.avatarConfig?.skinTone}
                    size="md"
                    isSpeaking={u.isSpeaking}
                  />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-sos-gold/20 rounded-sm">
                    <span className="text-base">👋</span>
                  </div>
                  {u.isSpeaking && (
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-sos-teal-lt rounded-sm border-2 border-sos-gold-dk flex items-center justify-center">
                      <Mic size={8} className="text-white" />
                    </div>
                  )}
                </div>
                <span className="text-[8px] font-pixel text-sos-gold-dk max-w-[48px] truncate text-center">
                  {u.name.split(' ')[0]}
                </span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <div className="flex gap-2 mt-3">
          <GameButton
            variant="secondary"
            size="sm"
            onClick={() => setActiveRightTab('voice')}
            className="flex-1"
          >
            <Mic size={11} />
            Voice
          </GameButton>
          <GameButton
            variant="ghost"
            size="sm"
            onClick={() => setActiveRightTab('zone')}
            className="flex-1"
          >
            💬 Chat
          </GameButton>
        </div>
      </div>
    </motion.div>
  );
}
