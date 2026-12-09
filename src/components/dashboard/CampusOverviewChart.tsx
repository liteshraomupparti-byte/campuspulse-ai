import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, BarChart3, CheckCircle2, Clock, FileText, GraduationCap, CalendarDays } from 'lucide-react';
import { useCampus } from '@/context/CampusContext';
import { cn } from '@/lib/utils';

interface MetricBar {
  id: string;
  label: string;
  shortLabel: string;
  count: number;
  detail: string;
  route: string;
  barColor: string;
  dotColor: string;
  icon: typeof Clock;
}

export function CampusOverviewChart() {
  const navigate = useNavigate();
  const { tasks, events, notices } = useCampus();
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const stats = useMemo(() => {
    const pending = tasks.filter((t) => !t.completed);
    const completed = tasks.filter((t) => t.completed);
    const highPriority = pending.filter((t) => t.priority === 'high');
    const exams = events.filter((e) => e.category === 'Examination' && e.date >= '2026-12-09');
    const campusEvents = events.filter((e) => e.category !== 'Examination' && e.date >= '2026-12-09');
    const processedNotices = notices.filter((n) => n.status === 'processed');

    const totalTasks = tasks.length;
    const completionPct = totalTasks > 0 ? Math.round((completed.length / totalTasks) * 100) : 0;

    const bars: MetricBar[] = [
      {
        id: 'pending',
        label: 'Pending Deadlines',
        shortLabel: 'Pending',
        count: pending.length,
        detail: `${highPriority.length} high priority due soon`,
        route: '/events?tab=tasks&status=pending',
        barColor: 'from-[#F2994A]/90 to-[#FBBF24]/80',
        dotColor: 'bg-[#F2994A]',
        icon: Clock,
      },
      {
        id: 'completed',
        label: 'Completed Tasks',
        shortLabel: 'Completed',
        count: completed.length,
        detail: `${completionPct}% of tracked tasks done`,
        route: '/events?tab=tasks&status=completed',
        barColor: 'from-[#27A644]/90 to-[#4ADE80]/80',
        dotColor: 'bg-[#4ADE80]',
        icon: CheckCircle2,
      },
      {
        id: 'exams',
        label: 'Upcoming Exams',
        shortLabel: 'Exams',
        count: exams.length,
        detail: 'Next paper on Dec 14',
        route: '/events?tab=events&category=Examination',
        barColor: 'from-[#E5484D]/90 to-[#F87171]/80',
        dotColor: 'bg-[#F87171]',
        icon: GraduationCap,
      },
      {
        id: 'events',
        label: 'Campus Events',
        shortLabel: 'Events',
        count: campusEvents.length,
        detail: 'Workshops, registration & clubs',
        route: '/events?tab=events',
        barColor: 'from-[#3B82F6]/90 to-[#60A5FA]/80',
        dotColor: 'bg-[#60A5FA]',
        icon: CalendarDays,
      },
      {
        id: 'notices',
        label: 'Parsed Notices',
        shortLabel: 'Notices',
        count: processedNotices.length,
        detail: 'Ready for review & AI Q&A',
        route: '/notices',
        barColor: 'from-[#7C3AED]/90 to-[#A78BFA]/85',
        dotColor: 'bg-[#A78BFA]',
        icon: FileText,
      },
    ];

    const maxCount = Math.max(...bars.map((b) => b.count), 4);
    return {
      bars,
      maxCount,
      pendingCount: pending.length,
      completedCount: completed.length,
      highPriorityCount: highPriority.length,
      totalTasks,
      completionPct,
    };
  }, [tasks, events, notices]);

  const activeBar = stats.bars.find((b) => b.id === hoveredId) ?? null;

  // SVG Donut ring geometry
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const completedStroke = (stats.completionPct / 100) * circumference;

  return (
    <section className="cp-card overflow-hidden rounded-[12px]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.075] px-5 py-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-[#A78BFA]" />
          <h3 className="font-display text-[13.5px] font-semibold tracking-[-0.015em] text-[#ECEEEF]">
            Campus Overview
          </h3>
          <span className="hidden sm:inline text-[11.5px] text-[#687076]">
            · Click any bar or category to jump straight to that view
          </span>
        </div>

        <div className="text-[11.5px] text-[#9BA1A6]">
          {activeBar ? (
            <span className="inline-flex items-center gap-1.5 text-[#DDD6FE]">
              <span className={cn('h-1.5 w-1.5 rounded-full', activeBar.dotColor)} />
              <strong className="font-medium text-white">{activeBar.label}:</strong>{' '}
              {activeBar.detail}
            </span>
          ) : (
            <span className="font-mono text-[11px] text-[#687076]">Fall 2026 · Live Status</span>
          )}
        </div>
      </div>

      {/* Body: Interactive Bar Chart (Left 7 cols) + Task Progress Donut & Quick Filters (Right 5 cols) */}
      <div className="grid grid-cols-1 divide-y divide-white/[0.075] lg:grid-cols-12 lg:divide-y-0 lg:divide-x">
        {/* Interactive Clickable Bar Chart */}
        <div className="p-5 lg:col-span-7 flex flex-col justify-between gap-4">
          <div className="relative flex h-[176px] items-end justify-between gap-2.5 sm:gap-4 pt-6 pb-1">
            {/* Subtle horizontal reference gridlines */}
            <div className="pointer-events-none absolute inset-x-0 top-6 bottom-8 flex flex-col justify-between">
              <div className="border-t border-dashed border-white/[0.06]" />
              <div className="border-t border-dashed border-white/[0.06]" />
              <div className="border-t border-white/[0.08]" />
            </div>

            {stats.bars.map((bar, idx) => {
              const heightPct = Math.max(18, Math.round((bar.count / stats.maxCount) * 100));
              const isHovered = hoveredId === bar.id;
              return (
                <button
                  key={bar.id}
                  type="button"
                  onClick={() => navigate(bar.route)}
                  onMouseEnter={() => setHoveredId(bar.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onFocus={() => setHoveredId(bar.id)}
                  onBlur={() => setHoveredId(null)}
                  className="group relative z-10 flex h-full flex-1 flex-col items-center justify-end gap-2 focus:outline-none cursor-pointer"
                  aria-label={`${bar.label}: ${bar.count}. Click to view.`}
                >
                  {/* Floating Count Label */}
                  <span
                    className={cn(
                      'font-mono text-[12px] font-semibold transition-all duration-150',
                      isHovered ? 'text-[#DDD6FE] -translate-y-0.5 scale-105' : 'text-[#ECEEEF]'
                    )}
                  >
                    {bar.count}
                  </span>

                  {/* Animated Bar Track */}
                  <div className="flex w-full max-w-[56px] flex-1 items-end rounded-lg bg-white/[0.03] p-1 border border-white/[0.05] transition-colors group-hover:border-[#A78BFA]/45">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${heightPct}%` }}
                      transition={{
                        duration: 0.45,
                        delay: idx * 0.05,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className={cn(
                        'w-full rounded-md bg-gradient-to-t transition-all duration-200',
                        isHovered
                          ? 'from-[#6D28D9] to-[#A78BFA] shadow-[0_0_20px_-4px_rgba(139,92,246,0.75)]'
                          : bar.barColor
                      )}
                    />
                  </div>

                  {/* X-Axis Label */}
                  <span
                    className={cn(
                      'text-[11px] font-medium transition-colors truncate max-w-full',
                      isHovered ? 'text-white' : 'text-[#9BA1A6]'
                    )}
                  >
                    {bar.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Clickable Bottom Pill Legend */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {stats.bars.map((bar) => (
                <button
                  key={bar.id}
                  type="button"
                  onClick={() => navigate(bar.route)}
                  onMouseEnter={() => setHoveredId(bar.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-all duration-150 cursor-pointer',
                    hoveredId === bar.id
                      ? 'border-[#A78BFA]/70 bg-[#7C3AED] text-white shadow-[0_4px_14px_-4px_rgba(139,92,246,0.65)]'
                      : 'border-white/[0.08] bg-[#0B0C0E] text-[#9BA1A6] hover:border-[#A78BFA]/70 hover:bg-[#7C3AED] hover:text-white'
                  )}
                >
                  <span className={cn('h-1.5 w-1.5 rounded-full', hoveredId === bar.id ? 'bg-white' : bar.dotColor)} />
                  <span>{bar.shortLabel}</span>
                  <span className="font-mono opacity-80">{bar.count}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Completion Progress Donut + Clickable Status Breakdown */}
        <div className="p-5 lg:col-span-5 flex flex-col justify-between gap-4 bg-[#0E0F12]/55">
          <div className="flex items-center gap-5">
            {/* Interactive Donut Ring */}
            <button
              type="button"
              onClick={() => navigate('/events?tab=tasks&status=pending')}
              className="group relative flex h-[104px] w-[104px] shrink-0 items-center justify-center rounded-full focus:outline-none cursor-pointer"
              title="Open Deadlines & Tasks"
            >
              <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="8.5"
                />
                <motion.circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke="#8B5CF6"
                  strokeWidth="8.5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset: circumference - completedStroke }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className="transition-all duration-200 group-hover:stroke-[#A78BFA]"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono text-[18px] font-semibold text-[#ECEEEF] leading-none">
                  {stats.completionPct}%
                </span>
                <span className="mt-1 text-[10px] font-medium text-[#687076] group-hover:text-[#C4B5FD]">
                  Done
                </span>
              </div>
            </button>

            <div className="min-w-0 space-y-1">
              <p className="text-[13px] font-medium text-[#ECEEEF]">Semester Task Progress</p>
              <p className="text-[12px] leading-relaxed text-[#9BA1A6]">
                {stats.completedCount} of {stats.totalTasks} deadlines completed.{' '}
                {stats.highPriorityCount > 0
                  ? `${stats.highPriorityCount} high-priority items need attention.`
                  : 'All urgent items are clear.'}
              </p>
            </div>
          </div>

          {/* Clickable Breakdown Shortcuts */}
          <div className="space-y-1.5">
            {[
              {
                label: 'Pending Deadlines',
                meta: `${stats.highPriorityCount} urgent`,
                value: stats.pendingCount,
                dot: 'bg-[#F2994A]',
                to: '/events?tab=tasks&status=pending',
              },
              {
                label: 'Completed Tasks',
                meta: 'Finished this term',
                value: stats.completedCount,
                dot: 'bg-[#4ADE80]',
                to: '/events?tab=tasks&status=completed',
              },
              {
                label: 'Scheduled Examinations',
                meta: 'Dec 14 – Dec 21',
                value: events.filter((e) => e.category === 'Examination').length,
                dot: 'bg-[#F87171]',
                to: '/events?tab=events&category=Examination',
              },
            ].map((row) => (
              <button
                key={row.label}
                type="button"
                onClick={() => navigate(row.to)}
                className="group flex w-full items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-[#111216] px-3 py-2 text-left transition-all duration-150 hover:border-[#A78BFA]/65 hover:bg-[#7C3AED] hover:shadow-[0_6px_18px_-6px_rgba(139,92,246,0.55)] cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={cn(
                      'h-2 w-2 shrink-0 rounded-full transition-colors group-hover:bg-white',
                      row.dot
                    )}
                  />
                  <span className="truncate text-[12.5px] font-medium text-[#ECEEEF] group-hover:text-white">
                    {row.label}
                  </span>
                  <span className="hidden sm:inline text-[11px] text-[#687076] group-hover:text-violet-200">
                    {row.meta}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="font-mono text-[12px] font-semibold text-[#ECEEEF] group-hover:text-white">
                    {row.value}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#687076] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
