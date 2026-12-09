import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'cp-btn-hover inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-[13px] font-medium tracking-[-0.01em] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E7BF2]/65 focus-visible:ring-offset-1 focus-visible:ring-offset-[#0B0C0E] disabled:pointer-events-none disabled:opacity-45 cursor-pointer select-none',
  {
    variants: {
      variant: {
        // Primary monochrome button -> rich violet on hover
        default:
          'bg-[#ECEEEF] text-[#0B0C0E] border border-white/80 shadow-[0_1px_2px_rgba(0,0,0,0.35)] hover:bg-[#7C3AED] hover:text-white hover:border-[#A78BFA]/70 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_6px_20px_-6px_rgba(139,92,246,0.65)]',
        // Accent CTA -> vibrant violet on hover
        accent:
          'bg-[#5E6AD2] text-[#F7F8F8] border border-[#8591FF]/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_1px_2px_rgba(0,0,0,0.35)] hover:bg-[#7C3AED] hover:text-white hover:border-[#A78BFA]/70 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_6px_22px_-6px_rgba(139,92,246,0.7)]',
        // Dark secondary -> violet surface + glow on hover
        secondary:
          'bg-[#16181E] text-[#ECEEEF] cp-linear-secondary-btn hover:bg-[#7C3AED] hover:text-white hover:border-[#A78BFA]/65 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_6px_20px_-6px_rgba(139,92,246,0.58)]',
        outline:
          'bg-transparent text-[#C8CDD3] border border-white/[0.11] hover:bg-[#7C3AED] hover:text-white hover:border-[#A78BFA]/65 hover:shadow-[0_6px_18px_-6px_rgba(139,92,246,0.5)]',
        ghost:
          'bg-transparent text-[#9BA1A6] hover:bg-[#7C3AED]/20 hover:text-[#DDD6FE]',
        destructive:
          'bg-[#E5484D]/12 text-[#F87171] border border-[#E5484D]/25 hover:bg-[#E5484D]/22 hover:border-[#F87171]/45 hover:text-[#FCA5A5]',
        electric:
          'bg-[#7C3AED]/18 text-[#C4B5FD] border border-[#8B5CF6]/35 hover:bg-[#7C3AED] hover:border-[#A78BFA]/70 hover:text-white hover:shadow-[0_6px_18px_-6px_rgba(139,92,246,0.6)]',
      },
      size: {
        default: 'h-8.5 px-3.5 py-1.5',
        sm: 'h-7.5 px-2.5 text-[12px]',
        lg: 'h-9.5 px-4 text-[13.5px]',
        icon: 'h-8 w-8 p-0',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
