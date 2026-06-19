'use client';

import { useState } from 'react';
import { useOfficeStore } from '@/store/office.store';
import { useSocket } from '@/hooks/use-socket';
import { useAuthStore } from '@/store/auth.store';
import { STATUS_PRESETS } from '@shared/constants';
import { motion } from 'framer-motion';
import { X, Check } from 'lucide-react';
import type { UserStatus } from '@shared/types';
import { GameButton, GameInput } from '@/components/ui/game';

const PRESET_LIST = Object.values(STATUS_PRESETS);
const EMOJIS = ['🟢','🔴','🟡','🎧','☕','🚫','🌙','👀','💻','🐛','🎤','💤','🔥','⚡','🎯','🧪'];

export function StatusModal() {
  const { setStatusModalOpen, myPresence } = useOfficeStore();
  const { updateStatus } = useSocket();

  const current = myPresence?.status;
  const [selected, setSelected] = useState<string>(current?.type || 'available');
  const [customText, setCustomText] = useState(current?.isCustom ? current.text : '');
  const [customEmoji, setCustomEmoji] = useState(current?.isCustom ? current.emoji : '✨');
  const [isCustom, setIsCustom] = useState(current?.isCustom || false);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    let status: UserStatus;

    if (isCustom) {
      status = {
        type: 'available',
        text: customText || 'Custom',
        emoji: customEmoji,
        color: '#22c896',
        isCustom: true,
        expiresAt: null,
      };
    } else {
      const preset = STATUS_PRESETS[selected];
      status = {
        type: selected as UserStatus['type'],
        text: preset.text,
        emoji: preset.emoji,
        color: preset.color,
        isCustom: false,
        expiresAt: null,
      };
    }

    updateStatus(status);
    useOfficeStore.getState().updatePlayerStatus(useAuthStore.getState().user!.id, status);
    setLoading(false);
    setStatusModalOpen(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={() => setStatusModalOpen(false)}
    >
      <div className="absolute inset-0 bg-sos-deep/80 backdrop-blur-sm" />

      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 10 }}
        onClick={(e) => e.stopPropagation()}
        className="relative game-panel w-full max-w-sm shadow-2xl overflow-hidden"
      >
        <div className="game-panel-title flex items-center justify-between pr-3">
          <span>✦ Set Status</span>
          <button onClick={() => setStatusModalOpen(false)} className="text-sos-gold-dk hover:text-sos-text">
            <X size={14} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex gap-2">
            <GameButton
              variant={!isCustom ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => setIsCustom(false)}
              className="flex-1"
            >
              Presets
            </GameButton>
            <GameButton
              variant={isCustom ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => setIsCustom(true)}
              className="flex-1"
            >
              Custom
            </GameButton>
          </div>

          {!isCustom ? (
            <div className="grid grid-cols-2 gap-1.5">
              {PRESET_LIST.map((p) => (
                <button
                  key={p.type}
                  onClick={() => setSelected(p.type)}
                  className={`flex items-center gap-2 px-3 py-2.5 text-xs transition-all border-2 rounded-sm ${
                    selected === p.type
                      ? 'border-sos-gold bg-sos-gold/15'
                      : 'border-[rgba(212,168,67,0.15)] bg-[rgba(34,42,62,0.5)] hover:bg-[rgba(34,42,62,0.75)]'
                  }`}
                  style={selected === p.type ? { color: p.color } : { color: 'var(--sos-text)' }}
                >
                  <span className="text-base">{p.emoji}</span>
                  <span className="font-medium">{p.text}</span>
                  {selected === p.type && <Check size={12} className="ml-auto" />}
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="game-label mb-1.5 block">Emoji</label>
                <div className="grid grid-cols-8 gap-1">
                  {EMOJIS.map((em) => (
                    <button
                      key={em}
                      onClick={() => setCustomEmoji(em)}
                      className={`text-lg h-8 w-8 rounded-sm flex items-center justify-center transition-all border-2 ${
                        customEmoji === em
                          ? 'border-sos-gold bg-sos-gold/20'
                          : 'border-transparent hover:bg-sos-gold/10'
                      }`}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="game-label mb-1.5 block">Status text</label>
                <GameInput
                  type="text"
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  placeholder="What quest are you on?"
                  maxLength={80}
                />
              </div>
              {customText && (
                <div className="flex items-center gap-2 p-2.5 bg-sos-gold/10 border-2 border-sos-gold/30 rounded-sm">
                  <span>{customEmoji}</span>
                  <span className="text-sm text-sos-text font-medium">{customText}</span>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex gap-2 px-5 pb-5">
          <GameButton variant="ghost" size="md" onClick={() => setStatusModalOpen(false)} className="flex-1">
            Cancel
          </GameButton>
          <GameButton size="md" onClick={handleSave} disabled={loading} className="flex-1">
            {loading ? 'Saving…' : 'Confirm'}
          </GameButton>
        </div>
      </motion.div>
    </motion.div>
  );
}
