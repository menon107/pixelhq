'use client';

import { useState, useMemo } from 'react';
import { useOfficeStore } from '@/store/office.store';
import { useAuthStore } from '@/store/auth.store';
import { useSocket } from '@/hooks/use-socket';
import { Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { PlayerPresence } from '@shared/types';
import { Portrait, StatusBar, GameInput } from '@/components/ui/game';

function PersonRow({
  player,
  onWave,
}: {
  player: PlayerPresence;
  onWave: (userId: string) => void;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -8 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="flex items-center gap-2 px-2 py-2 hover:bg-sos-gold/10 rounded-sm cursor-default transition-colors group border border-transparent hover:border-sos-gold/20"
    >
      <Portrait
        name={player.name}
        color={player.avatarConfig?.color}
        skinTone={player.avatarConfig?.skinTone}
        size="sm"
        isSpeaking={player.isSpeaking}
      />

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold text-sos-text truncate">{player.name}</span>
          {player.isIdle && (
            <span className="text-[8px] text-sos-text-dim bg-sos-panel-dk/50 px-1 rounded-sm font-pixel">
              idle
            </span>
          )}
        </div>
        <StatusBar
          color={player.status?.color || '#22c896'}
          label={`${player.status?.emoji || '🟢'} ${player.status?.text || 'Available'}`}
          value={player.isIdle ? 40 : 100}
          showLabel
        />
      </div>

      <AnimatePresence>
        {hovered && (
          <motion.button
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            onClick={() => onWave(player.userId)}
            className="game-btn text-[10px] px-2 py-1"
            title={`Wave at ${player.name}`}
          >
            👋
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function PeopleSidebar() {
  const { players, zones, myPresence, searchQuery, setSearchQuery } = useOfficeStore();
  const { user } = useAuthStore();
  const { waveAt } = useSocket();

  const allPlayers = useMemo(() => {
    const list = Array.from(players.values());
    if (!searchQuery.trim()) return list;
    return list.filter((p) => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [players, searchQuery]);

  const zoneOccupancy = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of players.values()) {
      if (p.zoneId) counts[p.zoneId] = (counts[p.zoneId] ?? 0) + 1;
    }
    if (myPresence?.zoneId) {
      counts[myPresence.zoneId] = (counts[myPresence.zoneId] ?? 0) + 1;
    }
    return counts;
  }, [players, myPresence]);

  return (
    <aside className="w-60 shrink-0 overflow-hidden pt-4">
      <div className="game-panel h-full flex flex-col">
        <span className="game-panel-tag game-panel-tag-orange">Team Roster</span>

        {/* Search */}
        <div className="p-2 border-b-2 border-sos-panel-dk">
          <div className="relative">
            <Search size={11} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-sos-text-dim" />
            <GameInput
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search allies…"
              className="pl-7 text-xs py-1.5"
            />
          </div>
        </div>

        {/* My character */}
        {myPresence && (
          <div className="px-2 py-2 border-b-2 border-sos-panel-dk bg-sos-gold/8">
            <div className="flex items-center gap-2">
              <Portrait
                name={user?.name || '?'}
                color={myPresence.avatarConfig?.color}
                skinTone={myPresence.avatarConfig?.skinTone}
                size="md"
                isMe
              />
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold text-sos-text truncate">{user?.name} (You)</div>
                <StatusBar
                  color={myPresence.status?.color || '#22c896'}
                  label={`${myPresence.status?.emoji} ${myPresence.status?.text || 'Available'}`}
                  value={100}
                />
              </div>
            </div>
          </div>
        )}

        {/* Party list */}
        <div className="flex-1 overflow-y-auto">
          <div className="px-2 pt-2 pb-1">
            <span className="game-label">
              Allies · {allPlayers.length + 1}
            </span>
          </div>

          <div className="px-1 pb-2">
            <AnimatePresence>
              {allPlayers.map((player) => (
                <PersonRow key={player.userId} player={player} onWave={waveAt} />
              ))}
            </AnimatePresence>
            {allPlayers.length === 0 && searchQuery && (
              <p className="text-xs text-sos-text-dim text-center py-4">No matches found</p>
            )}
            {allPlayers.length === 0 && !searchQuery && (
              <p className="text-xs text-sos-text-dim text-center py-6 italic">
                You stand alone, brave one.
              </p>
            )}
          </div>

          {/* Zones */}
          <div className="border-t-2 border-sos-panel-dk mt-1 px-2 pt-2 pb-1">
            <span className="game-label">Locations</span>
          </div>
          <div className="px-1 pb-3">
            {zones.map((zone) => {
              const count = zoneOccupancy[zone.id] ?? 0;
              const isActive = myPresence?.zoneId === zone.id;
              return (
                <div
                  key={zone.id}
                  className={`flex items-center justify-between px-2 py-1.5 rounded-sm text-xs transition-colors mx-1 ${
                    isActive
                      ? 'bg-sos-gold/15 border border-sos-gold/40 text-sos-text font-medium'
                      : 'text-sos-text-dim hover:text-sos-text hover:bg-sos-gold/5 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span>{zone.icon}</span>
                    <span className="truncate">{zone.name}</span>
                    {isActive && (
                      <span className="text-[8px] font-pixel text-sos-gold-dk bg-sos-gold/20 px-1 rounded-sm shrink-0">
                        HERE
                      </span>
                    )}
                  </div>
                  {count > 0 && (
                    <span className="text-[10px] text-sos-gold-dk font-pixel shrink-0">{count}</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
}
