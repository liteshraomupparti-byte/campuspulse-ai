import { useId } from 'react';
import { cn } from '@/lib/utils';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  showTagline?: boolean;
  className?: string;
}

export function BrandLogoMark({
  size = 'md',
  className,
}: {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const dimensions =
    size === 'lg' ? 'h-12 w-12' : size === 'sm' ? 'h-7 w-7' : 'h-8 w-8';

  return (
    <div
      className={cn(
        'relative shrink-0 rounded-[10px] transition-transform duration-200 group-hover:scale-[1.04]',
        dimensions,
        className
      )}
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className="h-full w-full drop-shadow-[0_4px_14px_rgba(124,58,237,0.38)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`bg-${uid}`} x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#261D5C" />
            <stop offset="50%" stopColor="#12131F" />
            <stop offset="100%" stopColor="#0A0B10" />
          </linearGradient>
          <linearGradient id={`rim-${uid}`} x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#DDD6FE" stopOpacity="0.82" />
            <stop offset="48%" stopColor="#8B5CF6" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.65" />
          </linearGradient>
          <linearGradient id={`pulse-${uid}`} x1="12" y1="38" x2="52" y2="26" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C4B5FD" />
            <stop offset="52%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
          <linearGradient id={`cap-${uid}`} x1="16" y1="14" x2="48" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#EDE9FE" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#818CF8" stopOpacity="0.55" />
          </linearGradient>
          <radialGradient id={`glow-${uid}`} cx="32" cy="18" r="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Obsidian-violet squircle base */}
        <rect x="3" y="3" width="58" height="58" rx="15" fill={`url(#bg-${uid})`} />
        <rect x="3" y="3" width="58" height="58" rx="15" fill={`url(#glow-${uid})`} />
        <rect
          x="3.75"
          y="3.75"
          width="56.5"
          height="56.5"
          rx="14.25"
          stroke={`url(#rim-${uid})`}
          strokeWidth="1.5"
        />

        {/* Sculpted academic prism crown */}
        <path
          d="M32 14L49 22.5L32 30.5L15 22.5L32 14Z"
          fill={`url(#cap-${uid})`}
          fillOpacity="0.18"
          stroke={`url(#cap-${uid})`}
          strokeWidth="1.65"
          strokeLinejoin="round"
        />

        {/* Crisp CampusPulse signal waveform */}
        <path
          d="M12.5 39.5H21.2L25.8 31.2L31.4 48.2L37.4 27.5L41.8 39.5H51.5"
          stroke={`url(#pulse-${uid})`}
          strokeWidth="3.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Precision 4-point AI spark */}
        <path
          d="M47.5 13L48.7 16.3L52 17.5L48.7 18.7L47.5 22L46.3 18.7L43 17.5L46.3 16.3L47.5 13Z"
          fill="#38BDF8"
        />
      </svg>
    </div>
  );
}

export function BrandLogo({
  size = 'md',
  showWordmark = true,
  showTagline = false,
  className,
}: BrandLogoProps) {
  return (
    <div className={cn('group flex items-center gap-2.5 select-none', className)}>
      <BrandLogoMark size={size} />
      {showWordmark && (
        <div className="flex flex-col leading-none">
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                'font-display font-semibold tracking-[-0.03em] text-[#F7F8F8]',
                size === 'lg' ? 'text-[17px]' : 'text-[14px]'
              )}
            >
              CampusPulse
            </span>
            <span className="rounded-[5px] border border-[#A78BFA]/40 bg-gradient-to-r from-[#7C3AED]/30 to-[#38BDF8]/20 px-1.5 py-[2px] font-mono text-[9.5px] font-semibold tracking-wider text-[#DDD6FE]">
              AI
            </span>
          </div>
          {showTagline && (
            <span className="mt-1 text-[10.5px] text-[#9BA1A6]">
              Your Campus. One Intelligent Hub.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
