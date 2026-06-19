import { cn } from '@/lib/utils';

type PanelTagColor = 'orange' | 'purple' | 'gold';

interface GamePanelProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  tag?: string;
  tagColor?: PanelTagColor;
  dark?: boolean;
  noPadding?: boolean;
}

const tagColorClass: Record<PanelTagColor, string> = {
  orange: 'game-panel-tag-orange',
  purple: 'game-panel-tag-purple',
  gold: 'game-panel-tag-gold',
};

export function GamePanel({
  children,
  className,
  title,
  tag,
  tagColor = 'orange',
  dark,
  noPadding,
}: GamePanelProps) {
  return (
    <div
      className={cn(
        'game-panel flex flex-col h-full',
        (tag || title) && 'mt-4',
        dark && 'game-panel-dark',
        className,
      )}
    >
      {tag && (
        <span className={cn('game-panel-tag', tagColorClass[tagColor])}>{tag}</span>
      )}
      {title && !tag && <div className="game-panel-title shrink-0">{title}</div>}
      <div className={cn('flex-1 overflow-hidden', !noPadding && !title && !tag && 'p-0')}>
        {children}
      </div>
    </div>
  );
}
