import { cn } from '@/lib/utils';

interface PortraitProps {
  name: string;
  color?: string;
  skinTone?: string;
  size?: 'sm' | 'md' | 'lg';
  isSpeaking?: boolean;
  isMe?: boolean;
  className?: string;
}

const sizes = {
  sm: 'w-7 h-8 text-[10px]',
  md: 'w-9 h-10 text-xs',
  lg: 'w-12 h-14 text-sm',
};

/** Pixel-style character portrait with JRPG frame */
export function Portrait({
  name,
  color = '#3a8a9e',
  skinTone = '#e8d5c4',
  size = 'md',
  isSpeaking,
  isMe,
  className,
}: PortraitProps) {
  const initial = name.slice(0, 1).toUpperCase();

  return (
    <div className={cn('relative shrink-0', className)}>
      <div
        className={cn(
          'portrait-frame flex flex-col items-center justify-end overflow-hidden',
          sizes[size],
          isMe && 'ring-2 ring-sos-gold ring-offset-1 ring-offset-transparent',
        )}
      >
        {/* Pixel character silhouette */}
        <div className="relative w-full h-full flex flex-col items-center justify-end pb-0.5">
          {/* Head */}
          <div
            className="w-[55%] h-[38%] rounded-sm mb-px"
            style={{ background: skinTone, boxShadow: 'inset 0 -2px 0 rgba(0,0,0,0.15)' }}
          />
          {/* Body */}
          <div
            className="w-[70%] h-[45%] rounded-sm"
            style={{ background: color, boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.2)' }}
          />
        </div>
      </div>
      {/* Fallback initial overlay for tiny sizes */}
      <span
        className="absolute inset-0 flex items-center justify-center font-bold opacity-0 pointer-events-none"
        style={{ color: 'white', textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}
        aria-hidden
      >
        {initial}
      </span>
      {isSpeaking && (
        <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-sos-teal-lt rounded-sm border-2 border-sos-gold-dk flex items-center justify-center">
          <span className="block w-1 h-1 bg-white rounded-full animate-pulse" />
        </span>
      )}
    </div>
  );
}
