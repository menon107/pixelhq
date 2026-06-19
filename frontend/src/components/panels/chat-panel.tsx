'use client';

import { useState, useRef, useEffect } from 'react';
import { useOfficeStore } from '@/store/office.store';
import { useAuthStore } from '@/store/auth.store';
import { useSocket } from '@/hooks/use-socket';
import { MessageSquare, X, Send, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatRelativeTime } from '@shared/utils';
import type { ChatMessage } from '@shared/types';
import { Portrait, GameInput, GameButton } from '@/components/ui/game';

function MessageBubble({ msg, isMe }: { msg: ChatMessage; isMe: boolean }) {
  return (
    <div className={`flex gap-2 mb-3 ${isMe ? 'flex-row-reverse' : ''}`}>
      <Portrait
        name={msg.senderName}
        color={msg.senderAvatar?.color}
        skinTone={msg.senderAvatar?.skinTone}
        size="sm"
      />
      <div className={`max-w-[75%] ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
        {!isMe && (
          <span className="text-[9px] font-pixel text-sos-gold-dk mb-0.5 ml-0.5">{msg.senderName}</span>
        )}
        <div
          className={`px-3 py-2 text-xs leading-relaxed border-2 ${
            msg.type === 'announcement'
              ? 'bg-sos-gold/15 border-sos-gold text-sos-text'
              : isMe
              ? 'bg-sos-teal/20 border-sos-teal text-sos-text'
              : 'bg-[rgba(34,42,62,0.65)] border-[rgba(212,168,67,0.15)] text-sos-text'
          }`}
          style={{ borderRadius: '2px' }}
        >
          {msg.content}
        </div>
        <span className="text-[8px] text-sos-text-dim mt-0.5 px-0.5 font-pixel">
          {formatRelativeTime(msg.createdAt)}
        </span>
      </div>
    </div>
  );
}

export function ChatPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [hasNewMessages, setHasNewMessages] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { messages } = useOfficeStore();
  const { user } = useAuthStore();
  const { sendMessage } = useSocket();

  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
      setHasNewMessages(false);
    } else if (messages.length > 0) {
      setHasNewMessages(true);
    }
  }, [messages, isOpen]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed) return;
    sendMessage(trimmed);
    setMessage('');
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
  };

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center gap-2 w-full max-w-lg px-4 pointer-events-none">
      {/* Toggle */}
      <div className="pointer-events-auto self-end mr-[17rem]">
        <GameButton
          size="sm"
          variant={isOpen ? 'ghost' : 'primary'}
          onClick={() => {
            setIsOpen(!isOpen);
            setHasNewMessages(false);
          }}
          className="relative flex items-center gap-2 shadow-game"
        >
          {isOpen ? <ChevronDown size={13} /> : <MessageSquare size={13} />}
          <span className="font-pixel text-[9px]">CHAT</span>
          {hasNewMessages && !isOpen && (
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-sos-teal-lt rounded-sm border-2 border-sos-gold-dk animate-pulse" />
          )}
        </GameButton>
      </div>

      {/* Dialogue box */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            className="dialogue-box w-full flex flex-col overflow-hidden pointer-events-auto"
            style={{ maxHeight: '22rem' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-2 border-b-2 border-sos-panel-dk bg-sos-gold/10 shrink-0">
              <div className="flex items-center gap-2">
                <span className="font-pixel text-[9px] text-sos-gold-dk tracking-widest">OFFICE CHAT</span>
                <span className="text-[9px] text-sos-text-dim font-pixel">· {messages.length} msgs</span>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-sos-text-dim hover:text-sos-text transition-colors p-0.5"
              >
                <X size={14} />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 min-h-[10rem]">
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full gap-2 py-8">
                  <MessageSquare size={24} className="text-sos-panel-dk" />
                  <p className="text-xs text-sos-text-dim italic">The office is silent… say hello!</p>
                </div>
              )}
              {messages.map((msg) => (
                <MessageBubble key={msg.id} msg={msg} isMe={msg.senderId === user?.id} />
              ))}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <form
              onSubmit={handleSend}
              className="flex items-center gap-2 p-3 border-t-2 border-sos-panel-dk bg-sos-panel-lt/50 shrink-0"
            >
              <GameInput
                ref={inputRef}
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Speak to the office…"
                maxLength={500}
                className="flex-1 text-xs py-2"
              />
              <GameButton type="submit" size="sm" disabled={!message.trim()} className="px-3">
                <Send size={12} />
              </GameButton>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
