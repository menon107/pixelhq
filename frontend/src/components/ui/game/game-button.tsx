import { cn } from '@/lib/utils';
import { forwardRef } from 'react';

type GameButtonVariant = 'primary' | 'purple' | 'secondary' | 'ghost' | 'danger';

interface GameButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: GameButtonVariant;
  size?: 'sm' | 'md' | 'lg';
}

const sizeClasses = {
  sm: 'text-[13px] px-3.5 py-1.5',
  md: 'text-base px-5 py-2.5',
  lg: 'text-xl px-7 py-3.5',
};

export const GameButton = forwardRef<HTMLButtonElement, GameButtonProps>(
  ({ className, variant = 'primary', size = 'md', children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'game-btn inline-flex items-center justify-center gap-1.5',
          variant === 'purple' && 'game-btn-purple',
          variant === 'secondary' && 'game-btn-secondary',
          variant === 'ghost' && 'game-btn-ghost',
          variant === 'danger' && 'game-btn-danger',
          sizeClasses[size],
          className,
        )}
        {...props}
      >
        {children}
      </button>
    );
  },
);
GameButton.displayName = 'GameButton';
