import { cn } from '@/lib/utils';

interface GameTabProps {
  active: boolean;
  onClick: () => void;
  icon?: React.ReactNode;
  label: string;
  badge?: number;
  dark?: boolean;
}

export function GameTab({ active, onClick, icon, label, badge, dark }: GameTabProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'game-tab flex-1 flex flex-col items-center gap-0.5',
        active && 'game-tab-active menu-cursor-active',
        dark && 'game-tab-dark',
      )}
    >
      <span className="relative">
        {icon}
        {badge !== undefined && badge > 0 && (
          <span className="absolute -top-1 -right-2 w-3.5 h-3.5 bg-red-500 text-white text-[7px] font-bold rounded-full flex items-center justify-center border border-red-700">
            {badge > 9 ? '!' : badge}
          </span>
        )}
      </span>
      <span>{label}</span>
    </button>
  );
}
