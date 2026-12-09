import type { Priority } from '@/types/campus';
import { cn } from '@/lib/utils';

export function PriorityIcon({
  priority,
  className,
}: {
  priority: Priority;
  className?: string;
}) {
  const color =
    priority === 'high'
      ? 'text-[#F87171]'
      : priority === 'medium'
        ? 'text-[#F2994A]'
        : 'text-[#62666D]';

  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      className={cn('h-3.5 w-3.5 shrink-0', color, className)}
      aria-label={`${priority} priority`}
    >
      <rect x="2" y="10" width="2.5" height="4" rx="0.7" />
      <rect
        x="6.75"
        y="6.5"
        width="2.5"
        height="7.5"
        rx="0.7"
        opacity={priority === 'low' ? 0.28 : 1}
      />
      <rect
        x="11.5"
        y="3"
        width="2.5"
        height="11"
        rx="0.7"
        opacity={priority === 'high' ? 1 : 0.25}
      />
    </svg>
  );
}
