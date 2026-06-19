import { cn } from '@/lib/utils';
import { forwardRef } from 'react';

export const GameInput = forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input ref={ref} className={cn('game-input rounded-sm', className)} {...props} />
));
GameInput.displayName = 'GameInput';
