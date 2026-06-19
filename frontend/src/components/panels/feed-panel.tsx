'use client';

import { useOfficeStore } from '@/store/office.store';
import { apiClient } from '@/lib/api-client';
import { CheckCheck, Bell, X } from 'lucide-react';
import { formatRelativeTime } from '@shared/utils';
import { motion, AnimatePresence } from 'framer-motion';
import type { Notification } from '@shared/types';

const TYPE_ICONS: Record<string, string> = {
  mention: '💬',
  join: '👋',
  leave: '🚪',
  proximity: '📍',
  announcement: '📢',
  invite: '✉️',
  system: '⚙️',
};

function NotifCard({ notif, onRead }: { notif: Notification; onRead: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      className={`relative p-3 rounded-sm border-2 mb-1.5 transition-colors ${
        notif.isRead
          ? 'bg-transparent border-sos-panel-dk/50'
          : 'bg-sos-gold/10 border-sos-gold/40'
      }`}
    >
      <div className="flex items-start gap-2.5">
        <span className="text-base mt-0.5 shrink-0">{TYPE_ICONS[notif.type] || '🔔'}</span>
        <div className="flex-1 min-w-0">
          <p className={`text-xs font-semibold truncate ${notif.isRead ? 'text-sos-text-dim' : 'text-sos-text'}`}>
            {notif.title}
          </p>
          <p className="text-[11px] text-sos-text-dim mt-0.5 leading-relaxed line-clamp-2">{notif.body}</p>
          <p className="text-[9px] text-sos-text-dim/60 mt-1 font-pixel">
            {formatRelativeTime(notif.createdAt)}
          </p>
        </div>
        {!notif.isRead && (
          <button
            onClick={onRead}
            className="p-1 text-sos-text-dim hover:text-sos-text transition-colors shrink-0"
          >
            <X size={11} />
          </button>
        )}
      </div>
    </motion.div>
  );
}

export function FeedPanel() {
  const { notifications, markNotificationRead, clearUnread } = useOfficeStore();

  const handleMarkAllRead = async () => {
    try {
      await apiClient.patch('/notifications/read-all');
      clearUnread();
      notifications.forEach((n) => {
        if (!n.isRead) markNotificationRead(n.id);
      });
    } catch {}
  };

  const unread = notifications.filter((n) => !n.isRead);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-3 border-b-2 border-sos-panel-dk shrink-0">
        <span className="game-label">
          Activity {unread.length > 0 && `· ${unread.length} new`}
        </span>
        {unread.length > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="flex items-center gap-1 text-[10px] text-sos-gold-dk hover:text-sos-gold font-pixel transition-colors"
          >
            <CheckCheck size={11} />
            Clear all
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        <AnimatePresence>
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 gap-2">
              <Bell size={24} className="text-sos-panel-dk" />
              <p className="text-xs text-sos-text-dim italic">No events yet</p>
            </div>
          ) : (
            notifications.map((n) => (
              <NotifCard
                key={n.id}
                notif={n}
                onRead={async () => {
                  markNotificationRead(n.id);
                  try {
                    await apiClient.patch(`/notifications/${n.id}/read`);
                  } catch {}
                }}
              />
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
