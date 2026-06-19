'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Megaphone, X } from 'lucide-react';
import type { Announcement } from '@shared/types';

export function AnnouncementBanner({ announcement }: { announcement: Announcement }) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: 'auto', opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      className="overflow-hidden shrink-0 border-b-2 border-sos-gold bg-gradient-to-r from-sos-gold/20 via-sos-gold/10 to-sos-gold/20"
    >
      <div className="flex items-center gap-3 px-4 py-2">
        <Megaphone size={14} className="text-sos-gold-dk shrink-0" />
        <div className="flex-1 flex items-center gap-2 min-w-0">
          <span className="font-pixel text-[9px] text-sos-gold-dk shrink-0">
            {announcement.authorName}:
          </span>
          <span className="text-xs text-sos-text truncate">{announcement.content}</span>
        </div>
        <button
          onClick={() => setDismissed(true)}
          className="text-sos-gold-dk/50 hover:text-sos-gold-dk transition-colors shrink-0"
        >
          <X size={13} />
        </button>
      </div>
    </motion.div>
  );
}
