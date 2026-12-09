import * as React from 'react';
import { cn } from '@/lib/utils';

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          'flex h-8.5 w-full rounded-lg border border-white/[0.1] bg-[#0B0C0E] px-3 py-1.5 text-[13px] text-[#F7F8F8] placeholder:text-[#62666D] transition-colors focus-visible:outline-none focus-visible:border-[#7170FF]/60 focus-visible:ring-2 focus-visible:ring-[#7170FF]/20 disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = 'Input';

export { Input };
