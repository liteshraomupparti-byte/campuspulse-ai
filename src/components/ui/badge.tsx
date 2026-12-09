import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium tracking-[-0.01em] transition-colors',
  {
    variants: {
      variant: {
        default: 'border-[#7170FF]/28 bg-[#7170FF]/12 text-[#A8A9FF]',
        electric: 'border-white/[0.1] bg-white/[0.05] text-[#D0D6E0]',
        neutral: 'border-white/[0.08] bg-white/[0.03] text-[#8A8F98]',
        success: 'border-[#27A644]/30 bg-[#27A644]/12 text-[#4ADE80]',
        warning: 'border-[#F2994A]/30 bg-[#F2994A]/12 text-[#FBBF24]',
        danger: 'border-[#E5484D]/30 bg-[#E5484D]/12 text-[#F87171]',
        outline: 'border-white/[0.12] bg-transparent text-[#8A8F98]',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
