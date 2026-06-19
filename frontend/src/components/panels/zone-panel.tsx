'use client';

import { useOfficeStore } from '@/store/office.store';
import { ExternalLink, StickyNote, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMemo } from 'react';
import { Portrait, GameButton } from '@/components/ui/game';

export function ZonePanel() {
  const { activeZoneId, zones, players, myPresence, openZoneModal } = useOfficeStore();

  const currentZone = useMemo(
    () => zones.find((z) => z.id === activeZoneId) ?? null,
    [zones, activeZoneId],
  );

  const zoneOccupants = useMemo(() => {
    const all = Array.from(players.values()).filter((p) => p.zoneId === activeZoneId);
    if (myPresence?.zoneId === activeZoneId) all.unshift(myPresence);
    return all;
  }, [players, myPresence, activeZoneId]);

  if (!currentZone) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3 p-5 text-center">
        <div className="text-4xl opacity-60">🗺️</div>
        <p className="text-xs text-sos-text-dim leading-relaxed italic">
          Venture into a space to reveal its secrets…
        </p>
        <div className="w-full border-t-2 border-sos-panel-dk pt-3 mt-1">
          <p className="game-label mb-3">Known Locations</p>
          {zones.slice(0, 5).map((z) => (
            <div key={z.id} className="flex items-center gap-2 py-1.5 px-1 text-xs text-sos-text-dim">
              <span>{z.icon}</span>
              <span>{z.name}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Zone header */}
      <div
        className="p-4 border-b-2 border-sos-panel-dk"
        style={{ borderLeftWidth: 4, borderLeftColor: currentZone.color }}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-2xl">{currentZone.icon}</span>
              <span className="font-pixel text-[10px] text-sos-gold-dk tracking-wide">
                {currentZone.name}
              </span>
            </div>
            <p className="text-xs text-sos-text-dim leading-relaxed">{currentZone.description}</p>
          </div>
          <button
            onClick={() => openZoneModal(currentZone.id)}
            className="p-1.5 text-sos-gold-dk hover:text-sos-gold hover:bg-sos-gold/10 rounded-sm transition-colors shrink-0 border border-transparent hover:border-sos-gold/30"
            title="Open zone details"
          >
            <ExternalLink size={13} />
          </button>
        </div>

        <div className="flex flex-wrap gap-1 mt-3">
          {currentZone.features.map((f) => (
            <span
              key={f}
              className="text-[9px] font-pixel px-1.5 py-0.5 rounded-sm border"
              style={{
                background: currentZone.color + '18',
                color: currentZone.color,
                borderColor: currentZone.color + '40',
              }}
            >
              {f.replace(/_/g, ' ')}
            </span>
          ))}
        </div>
      </div>

      {/* Occupants */}
      <div className="p-3">
        <div className="flex items-center gap-1.5 mb-2">
          <Users size={11} className="text-sos-gold-dk" />
          <span className="game-label">
            Present · {zoneOccupants.length}/{currentZone.maxOccupants}
          </span>
        </div>

        <AnimatePresence>
          {zoneOccupants.map((p) => (
            <motion.div
              key={p.userId}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }}
              className="flex items-center gap-2 py-1.5 group"
            >
              <Portrait
                name={p.name}
                color={p.avatarConfig?.color}
                skinTone={p.avatarConfig?.skinTone}
                size="sm"
                isSpeaking={p.isSpeaking}
              />
              <div className="flex-1 min-w-0">
                <span className="text-xs font-semibold text-sos-text truncate block">{p.name}</span>
                <span className="text-[10px] text-sos-text-dim truncate block">
                  {p.status?.emoji} {p.status?.text}
                </span>
              </div>
              {p.isSpeaking && (
                <div className="flex gap-0.5 items-end h-4 shrink-0">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="speak-bar"
                      style={{ height: `${8 + i * 3}px`, animationDelay: `${i * 0.15}s` }}
                    />
                  ))}
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {zoneOccupants.length === 0 && (
          <p className="text-xs text-sos-text-dim py-2 italic">This area is quiet…</p>
        )}
      </div>

      {(currentZone.features.includes('sticky_notes') || currentZone.features.includes('notes')) && (
        <div className="border-t-2 border-sos-panel-dk p-3 mt-auto">
          <GameButton
            variant="ghost"
            size="sm"
            onClick={() => openZoneModal(currentZone.id)}
            className="w-full flex items-center gap-2"
          >
            <StickyNote size={13} />
            View sticky notes
          </GameButton>
        </div>
      )}
    </div>
  );
}
