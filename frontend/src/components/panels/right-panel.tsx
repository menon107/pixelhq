'use client';

import { useOfficeStore } from '@/store/office.store';
import { ZonePanel } from './zone-panel';
import { VoicePanel } from './voice-panel';
import { FeedPanel } from './feed-panel';
import { LayoutGrid, Mic, Bell } from 'lucide-react';
import { GameTab } from '@/components/ui/game';

const TABS = [
  { id: 'zone' as const, label: 'Zone', icon: LayoutGrid },
  { id: 'voice' as const, label: 'Voice', icon: Mic },
  { id: 'feed' as const, label: 'Feed', icon: Bell },
];

export function RightPanel() {
  const { activeRightTab, setActiveRightTab, unreadCount } = useOfficeStore();

  return (
    <aside className="w-64 shrink-0 overflow-hidden pt-4">
      <div className="game-panel h-full flex flex-col">
        <span className="game-panel-tag game-panel-tag-purple">Intel Panel</span>

        {/* Tabs */}
        <div className="flex border-b-2 border-sos-panel-dk shrink-0 bg-sos-panel-lt/50">
          {TABS.map(({ id, label, icon: Icon }) => (
            <GameTab
              key={id}
              active={activeRightTab === id}
              onClick={() => setActiveRightTab(id)}
              icon={<Icon size={13} />}
              label={label}
              badge={id === 'feed' ? unreadCount : undefined}
            />
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden bg-gradient-to-b from-sos-panel-lt/30 to-transparent">
          {activeRightTab === 'zone' && <ZonePanel />}
          {activeRightTab === 'voice' && <VoicePanel />}
          {activeRightTab === 'feed' && <FeedPanel />}
        </div>
      </div>
    </aside>
  );
}
