'use client';

import { useOfficeStore } from '@/store/office.store';
import { useSocket } from '@/hooks/use-socket';
import { Mic, MicOff, Phone, PhoneOff, Volume2 } from 'lucide-react';
import { useState } from 'react';
import { Portrait, GameButton } from '@/components/ui/game';

export function VoicePanel() {
  const { isInVoice, isMuted, nearbyUsers, setVoice } = useOfficeStore();
  const { startSpeaking, stopSpeaking } = useSocket();
  const [isPressed, setIsPressed] = useState(false);

  const toggleVoice = () => setVoice({ isInVoice: !isInVoice });

  const handleMicToggle = () => {
    const newMuted = !isMuted;
    setVoice({ isMuted: newMuted });
    if (!newMuted) startSpeaking();
    else stopSpeaking();
  };

  return (
    <div className="flex flex-col h-full p-3 gap-3">
      <div
        className={`rounded-sm p-3 border-2 ${
          isInVoice
            ? 'bg-sos-teal/15 border-sos-teal-lt'
            : 'bg-sos-panel-dk/30 border-sos-panel-dk'
        }`}
      >
        <div className="flex items-center gap-2 mb-1">
          <div
            className={`w-2 h-2 rounded-full ${isInVoice ? 'bg-sos-teal-lt animate-pulse shadow-[0_0_6px_#3a8a9e]' : 'bg-sos-panel-dk'}`}
          />
          <span className={`text-xs font-semibold ${isInVoice ? 'text-sos-teal' : 'text-sos-text-dim'}`}>
            {isInVoice ? 'Voice Active' : 'Voice Dormant'}
          </span>
        </div>
        <p className="text-xs text-sos-text-dim leading-relaxed">
          {isInVoice
            ? `Connected to ${nearbyUsers.length} nearby ally${nearbyUsers.length !== 1 ? 'ies' : ''}`
            : 'Join voice to speak with allies in proximity'}
        </p>
      </div>

      <div className="flex gap-2">
        <GameButton
          variant={isInVoice ? 'danger' : 'primary'}
          size="sm"
          onClick={toggleVoice}
          className="flex-1"
        >
          {isInVoice ? <PhoneOff size={13} /> : <Phone size={13} />}
          {isInVoice ? 'Disconnect' : 'Join Voice'}
        </GameButton>

        {isInVoice && (
          <GameButton
            variant={isMuted ? 'ghost' : 'secondary'}
            size="sm"
            onClick={handleMicToggle}
            className="px-3"
          >
            {isMuted ? <MicOff size={14} /> : <Mic size={14} />}
          </GameButton>
        )}
      </div>

      {isInVoice && (
        <GameButton
          variant={isPressed ? 'primary' : 'ghost'}
          size="sm"
          onMouseDown={() => {
            setIsPressed(true);
            startSpeaking();
            setVoice({ isSpeaking: true });
          }}
          onMouseUp={() => {
            setIsPressed(false);
            stopSpeaking();
            setVoice({ isSpeaking: false });
          }}
          onTouchStart={() => {
            setIsPressed(true);
            startSpeaking();
          }}
          onTouchEnd={() => {
            setIsPressed(false);
            stopSpeaking();
          }}
          className={`w-full select-none ${isPressed ? 'scale-95' : ''}`}
        >
          {isPressed ? '🎙️ Speaking…' : 'Hold to Speak'}
        </GameButton>
      )}

      {isInVoice && nearbyUsers.length > 0 && (
        <div>
          <p className="game-label mb-2">In Range · {nearbyUsers.length}</p>
          <div className="space-y-1">
            {nearbyUsers.map((u) => (
              <div
                key={u.userId}
                className="flex items-center gap-2 py-1.5 px-2 rounded-sm bg-sos-gold/8 border border-sos-gold/20"
              >
                <Portrait
                  name={u.name}
                  color={u.avatarConfig?.color}
                  skinTone={u.avatarConfig?.skinTone}
                  size="sm"
                  isSpeaking={u.isSpeaking}
                />
                <p className="text-xs text-sos-text font-medium truncate flex-1">{u.name}</p>
                {u.isSpeaking ? (
                  <div className="flex gap-0.5 items-end h-4">
                    {[0, 1, 2].map((i) => (
                      <span key={i} className="speak-bar" style={{ animationDelay: `${i * 0.15}s` }} />
                    ))}
                  </div>
                ) : (
                  <Volume2 size={12} className="text-sos-panel-dk" />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-auto text-center text-[9px] text-sos-text-dim font-pixel leading-relaxed">
        WebRTC · Proximity voice
      </div>
    </div>
  );
}
