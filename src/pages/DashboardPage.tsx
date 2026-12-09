import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock,
  FileText,
  MapPin,
  MessageSquare,
  Plus,
  Send,
  Sparkles,
  Upload,
} from 'lucide-react';
import { toast } from 'sonner';
import { useCampus } from '@/context/CampusContext';
import { SUGGESTED_ASSISTANT_QUESTIONS } from '@/data/mockCampusData';
import { cn, formatShortDate, getDaysUntil } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PriorityIcon } from '@/components/ui/priority-icon';
import { CampusOverviewChart } from '@/components/dashboard/CampusOverviewChart';
import type { ActivityItem } from '@/types/campus';

type PulseTab = 'for-me' | 'urgent' | 'notices';

function getActivityMeta(type: ActivityItem['type']) {
  switch (type) {
    case 'notice':
      return { icon: FileText, accent: 'border-l-[#8B5CF6]', iconClass: 'text-[#A78BFA] bg-[#8B5CF6]/12 border-[#8B5CF6]/25' };
    case 'deadline':
      return { icon: CheckCircle2, accent: 'border-l-[#4ADE80]', iconClass: 'text-[#4ADE80] bg-[#27A644]/12 border-[#27A644]/25' };
    case 'knowledge':
      return { icon: Bookmark, accent: 'border-l-[#60A5FA]', iconClass: 'text-[#60A5FA] bg-[#3B82F6]/12 border-[#3B82F6]/25' };
    case 'event':
      return { icon: CalendarDays, accent: 'border-l-[#F2994A]', iconClass: 'text-[#F2994A] bg-[#F2994A]/12 border-[#F2994A]/25' };
    default:
      return { icon: Sparkles, accent: 'border-l-[#A78BFA]', iconClass: 'text-[#C4B5FD] bg-[#7C3AED]/15 border-[#8B5CF6]/30' };
  }
}

export function DashboardPage() {
  const navigate = useNavigate();
  const {
    settings,
    events,
    tasks,
    toggleTask,
    notices,
    setSelectedNoticeId,
    activities,
    setPendingPrompt,
  } = useCampus();

  const [quickQuery, setQuickQuery] = useState('');
  const [pulseTab, setPulseTab] = useState<PulseTab>('for-me');
  const [acknowledged, setAcknowledged] = useState<Record<string, boolean>>({});

  const pendingTasks = useMemo(
    () => tasks.filter((t) => !t.completed).sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    [tasks]
  );

  const upcomingEvents = useMemo(
    () =>
      [...events]
        .filter((e) => e.date >= '2026-12-09')
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(0, 4),
    [events]
  );

  const nextExam = useMemo(
    () =>
      events
        .filter((e) => e.category === 'Examination' && e.date >= '2026-12-09')
        .sort((a, b) => a.date.localeCompare(b.date))[0],
    [events]
  );

  const pulseItems = useMemo(() => {
    const items = [
      {
        id: 'pulse-exam',
        kind: 'urgent' as const,
        title: 'Fall 2026 End-Semester Examination Schedule',
        statusLabel: 'Action needed',
        statusTone: 'warning' as const,
        accentBorder: 'border-l-[#F2994A]',
        department: 'Examinations Office',
        refCode: 'COE/EXAM/2026-114',
        time: '2h ago',
        summary:
          'Finals begin Monday, Dec 14. Make sure your Hall Ticket is printed and stamped by the CSE department office before Dec 12 at 4:00 PM.',
        highlights: [
          { label: 'CS301 · Operating Systems', meta: 'Dec 14 · 09:30 AM · Hall A-204' },
          { label: 'CS305 · Database Systems', meta: 'Dec 17 · 09:30 AM · Hall B-102' },
        ],
        noticeId: notices[0]?.id,
        askPrompt: 'When is my next examination?',
        ackCount: 14,
      },
      {
        id: 'pulse-reg',
        kind: 'notices' as const,
        title: 'Winter 2027 Registration & Fee Clearance',
        statusLabel: 'On track',
        statusTone: 'success' as const,
        accentBorder: 'border-l-[#4ADE80]',
        department: 'Academic Registrar',
        refCode: 'REG/CIR/2026-208',
        time: 'Yesterday',
        summary:
          'Pre-registration runs Dec 10 through Dec 18 at 5:00 PM. Keep your fee clearance receipt, advisor-signed elective sheet, and No-Dues certificate ready.',
        highlights: [
          { label: 'Advisor Verification Desk', meta: 'Dec 18 · Room R-105' },
          { label: 'Late Enrollment Window', meta: 'Dec 19 – 22 · INR 1,500 fee' },
        ],
        noticeId: notices[1]?.id,
        askPrompt: 'What documents are required for registration?',
        ackCount: 9,
      },
      {
        id: 'pulse-hack',
        kind: 'notices' as const,
        title: 'Winter Innovation & AI Systems Hackathon',
        statusLabel: 'Open for teams',
        statusTone: 'default' as const,
        accentBorder: 'border-l-[#8B5CF6]',
        department: 'ACM Student Chapter',
        refCode: 'STU/EVT/2026-089',
        time: '3d ago',
        summary:
          'Team registration closes Dec 14 for the 36-hour sprint at Innovation Hub Auditorium 1, with four engineering tracks and finalist compute grants.',
        highlights: [],
        noticeId: notices[2]?.id,
        askPrompt: 'What are the upcoming campus events?',
        ackCount: 22,
      },
    ];

    if (pulseTab === 'urgent') return items.filter((i) => i.kind === 'urgent');
    if (pulseTab === 'notices') return items.filter((i) => i.kind === 'notices');
    return items;
  }, [notices, pulseTab]);

  const submitQuickPrompt = (promptText?: string) => {
    const text = (promptText ?? quickQuery).trim();
    if (!text) return;
    setPendingPrompt(text);
    navigate('/assistant');
  };

  const toggleAck = (id: string, title: string) => {
    setAcknowledged((prev) => {
      const next = !prev[id];
      if (next) toast.success(`Saved "${title}"`);
      return { ...prev, [id]: next };
    });
  };

  const firstName = settings.studentName.split(' ')[0] || 'Student';
  const nextExamDays = nextExam ? getDaysUntil(nextExam.date) : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6"
    >
      {/* Top Toolbar: Pulse Filter Switcher + Quick Actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#0E0F12] p-0.5 w-fit">
          {(
            [
              ['for-me', 'For me'],
              ['urgent', 'Urgent'],
              ['notices', 'Notices'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setPulseTab(id)}
              className={cn(
                'rounded-md px-3 py-1 text-[12px] font-medium transition-all duration-150 cursor-pointer',
                pulseTab === id
                  ? 'bg-[#1D2028] text-[#F7F8F8] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] hover:bg-[#7C3AED] hover:text-white'
                  : 'text-[#8A8F98] hover:bg-[#7C3AED] hover:text-white'
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate('/notices')}
            className="gap-1.5"
          >
            <Upload className="h-3.5 w-3.5" />
            Upload Notice
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate('/events?newTask=1')}
            className="gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            New Deadline
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/knowledge')}
            className="gap-1.5"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Knowledge
          </Button>
        </div>
      </div>

      {/* Greeting + AI Command Bar */}
      <section className="cp-card cp-hero-glow rounded-[12px] p-5 sm:p-6">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-[11.5px]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#9BA1A6]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#8B5CF6]" />
              {settings.semester}
            </span>
            <span className="text-[#687076]">·</span>
            <span className="font-mono text-[11px] text-[#687076]">Wednesday, Dec 9</span>
          </div>

          <h2 className="font-display text-[22px] sm:text-[26px] font-semibold tracking-[-0.03em] text-[#ECEEEF]">
            Good morning, {firstName}.
          </h2>
          <p className="text-[13.5px] leading-relaxed text-[#9BA1A6]">
            You have{' '}
            <button
              type="button"
              onClick={() => navigate('/events?tab=tasks&status=pending')}
              className="font-medium text-[#ECEEEF] underline decoration-white/20 underline-offset-4 transition-colors hover:text-[#C4B5FD] hover:decoration-[#A78BFA] cursor-pointer"
            >
              {pendingTasks.length} pending deadlines
            </button>{' '}
            to wrap up
            {nextExam && nextExamDays !== null ? (
              <>
                , with{' '}
                <button
                  type="button"
                  onClick={() => navigate('/events?tab=events&category=Examination')}
                  className="font-medium text-[#ECEEEF] underline decoration-white/20 underline-offset-4 transition-colors hover:text-[#C4B5FD] hover:decoration-[#A78BFA] cursor-pointer"
                >
                  {nextExam.title.split('—')[0].trim()}
                </button>{' '}
                coming up in <span className="font-mono text-[#C4B5FD]">{nextExamDays} days</span>.
              </>
            ) : (
              ' this week.'
            )}
          </p>
        </div>

        {/* AI Ask Composer */}
        <div className="mt-4 rounded-[10px] border border-white/[0.09] bg-[#0B0C0E] p-2 transition-colors focus-within:border-[#8B5CF6]/55">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitQuickPrompt();
            }}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
          >
            <div className="flex flex-1 items-center gap-2.5 px-2">
              <Sparkles className="h-3.5 w-3.5 text-[#A78BFA] shrink-0" />
              <input
                type="text"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Ask anything about your exams, registration checklist, or campus schedule…"
                className="w-full bg-transparent py-1.5 text-[13px] text-[#ECEEEF] placeholder:text-[#687076] focus:outline-none"
              />
            </div>
            <Button type="submit" variant="accent" size="sm" className="shrink-0 gap-1.5 group">
              <span>Ask Assistant</span>
              <Send className="h-3 w-3 transition-transform duration-150 group-hover:translate-x-0.5" />
            </Button>
          </form>

          <div className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-white/[0.06] pt-2 px-1">
            {SUGGESTED_ASSISTANT_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => submitQuickPrompt(q)}
                className="cp-pill-hover rounded-md border border-white/[0.08] bg-[#111216] px-2.5 py-1 text-[11.5px] text-[#9BA1A6] transition-all duration-150 cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Click-to-Redirect Campus Overview Graph */}
      <CampusOverviewChart />

      {/* Main Two-Column Content Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left 7 cols: Structured Campus Updates + Structured Pending Deadlines */}
        <div className="space-y-6 xl:col-span-7">
          {/* 1. Campus Updates (Structured Cards) */}
          <section className="cp-card overflow-hidden rounded-[12px]">
            <div className="flex items-center justify-between border-b border-white/[0.075] bg-[#0E0F12] px-4 sm:px-5 py-3">
              <div className="flex items-center gap-2">
                <h3 className="font-display text-[13.5px] font-semibold text-[#ECEEEF]">
                  Campus Updates
                </h3>
                <span className="rounded bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10.5px] text-[#9BA1A6]">
                  {pulseItems.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => navigate('/notices')}
                className="group inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-medium text-[#9BA1A6] transition-all hover:bg-[#7C3AED] hover:text-white cursor-pointer"
              >
                <span>All notices</span>
                <ArrowRight className="h-3 w-3 transition-transform duration-150 group-hover:translate-x-0.5" />
              </button>
            </div>

            <div className="p-3.5 sm:p-4 space-y-3">
              {pulseItems.map((item) => {
                const isSaved = Boolean(acknowledged[item.id]);
                return (
                  <article
                    key={item.id}
                    className={cn(
                      'rounded-[10px] border border-white/[0.08] border-l-[3px] bg-[#0B0C0E] p-3.5 sm:p-4 transition-all duration-150 hover:border-white/[0.16] hover:bg-[#13151B] space-y-3',
                      item.accentBorder
                    )}
                  >
                    {/* Header Row */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant={item.statusTone}>{item.statusLabel}</Badge>
                          <span className="rounded bg-white/[0.04] border border-white/[0.07] px-1.5 py-0.5 font-mono text-[10.5px] text-[#9BA1A6]">
                            {item.refCode}
                          </span>
                          <span className="text-[11.5px] text-[#687076]">{item.department}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (item.noticeId) setSelectedNoticeId(item.noticeId);
                            navigate('/notices');
                          }}
                          className="group text-left cursor-pointer"
                        >
                          <h4 className="font-display text-[14.5px] font-semibold tracking-[-0.015em] text-[#ECEEEF] transition-colors group-hover:text-[#DDD6FE]">
                            {item.title}
                          </h4>
                        </button>
                      </div>

                      <span className="shrink-0 rounded-md border border-white/[0.07] bg-[#111216] px-2 py-0.5 font-mono text-[10.5px] text-[#687076]">
                        {item.time}
                      </span>
                    </div>

                    <p className="text-[12.5px] leading-relaxed text-[#9BA1A6]">{item.summary}</p>

                    {item.highlights.length > 0 && (
                      <div className="rounded-lg border border-white/[0.07] bg-[#111216] divide-y divide-white/[0.05]">
                        {item.highlights.map((h, i) => (
                          <div
                            key={i}
                            className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-[12px]"
                          >
                            <span className="font-medium text-[#ECEEEF]">{h.label}</span>
                            <span className="font-mono text-[11px] text-[#9BA1A6]">{h.meta}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Structured Footer Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleAck(item.id, item.title)}
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11.5px] font-medium transition-all duration-150 cursor-pointer',
                            isSaved
                              ? 'border-[#A78BFA]/60 bg-[#7C3AED]/25 text-[#DDD6FE] hover:bg-[#7C3AED] hover:text-white'
                              : 'border-white/[0.09] bg-[#111216] text-[#9BA1A6] hover:border-[#A78BFA]/65 hover:bg-[#7C3AED] hover:text-white'
                          )}
                        >
                          <Bookmark className={cn('h-3 w-3', isSaved && 'fill-current')} />
                          <span className="font-mono text-[11px]">
                            {item.ackCount + (isSaved ? 1 : 0)}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => submitQuickPrompt(item.askPrompt)}
                          className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.09] bg-[#111216] px-2.5 py-1 text-[11.5px] font-medium text-[#9BA1A6] transition-all duration-150 hover:border-[#A78BFA]/65 hover:bg-[#7C3AED] hover:text-white cursor-pointer"
                        >
                          <MessageSquare className="h-3 w-3" />
                          Ask AI
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (item.noticeId) setSelectedNoticeId(item.noticeId);
                          navigate('/notices');
                        }}
                        className="group inline-flex items-center gap-1 rounded-md border border-white/[0.08] bg-[#111216] px-2.5 py-1 text-[11.5px] font-medium text-[#C8CDD3] transition-all duration-150 hover:border-[#A78BFA]/65 hover:bg-[#7C3AED] hover:text-white cursor-pointer"
                      >
                        <span>Open Notice</span>
                        <ArrowUpRight className="h-3 w-3 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* 2. Pending Deadlines (Structured Cards) */}
          <section className="cp-card overflow-hidden rounded-[12px]">
            <div className="flex items-center justify-between border-b border-white/[0.075] bg-[#0E0F12] px-4 sm:px-5 py-3">
              <div className="flex items-center gap-2">
                <h3 className="font-display text-[13.5px] font-semibold text-[#ECEEEF]">
                  Pending Deadlines
                </h3>
                <span className="rounded bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10.5px] text-[#9BA1A6]">
                  {pendingTasks.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => navigate('/events?tab=tasks&status=pending')}
                className="group inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-medium text-[#9BA1A6] transition-all hover:bg-[#7C3AED] hover:text-white cursor-pointer"
              >
                <span>Manage all</span>
                <ArrowRight className="h-3 w-3 transition-transform duration-150 group-hover:translate-x-0.5" />
              </button>
            </div>

            <div className="p-3.5 sm:p-4">
              {pendingTasks.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/[0.1] py-10 text-center">
                  <CheckCircle2 className="mx-auto h-5 w-5 text-[#4ADE80]" />
                  <p className="mt-2 text-[13px] font-medium text-[#ECEEEF]">
                    Everything on your list is complete
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {pendingTasks.slice(0, 5).map((task) => {
                    const days = getDaysUntil(task.dueDate);
                    const priorityAccent =
                      task.priority === 'high'
                        ? 'border-l-[#F87171]'
                        : task.priority === 'medium'
                          ? 'border-l-[#F2994A]'
                          : 'border-l-[#687076]';

                    return (
                      <div
                        key={task.id}
                        className={cn(
                          'rounded-[10px] border border-white/[0.08] border-l-[3px] bg-[#0B0C0E] p-3.5 transition-all duration-150 hover:border-white/[0.16] hover:bg-[#13151B]',
                          priorityAccent
                        )}
                      >
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                          <div className="flex items-start gap-2.5 min-w-0">
                            <button
                              type="button"
                              onClick={() => toggleTask(task.id)}
                              className="mt-0.5 shrink-0 text-[#687076] transition-colors hover:text-[#4ADE80] cursor-pointer"
                              aria-label={`Mark ${task.title} complete`}
                            >
                              <Circle className="h-4 w-4" />
                            </button>
                            <div className="min-w-0">
                              <h4 className="font-display text-[13.5px] font-semibold tracking-[-0.015em] text-[#ECEEEF] leading-snug">
                                {task.title}
                              </h4>
                              <p className="mt-1 text-[12px] text-[#9BA1A6] leading-relaxed">
                                {task.notes}
                              </p>
                            </div>
                          </div>

                          <div
                            className={cn(
                              'ml-6.5 sm:ml-0 inline-flex items-center gap-2 self-start rounded-lg border px-2.5 py-1 font-mono text-[11px] shrink-0',
                              days <= 3
                                ? 'border-[#E5484D]/35 bg-[#E5484D]/10 text-[#F87171]'
                                : 'border-white/[0.1] bg-[#111216] text-[#ECEEEF]'
                            )}
                          >
                            <span>{formatShortDate(task.dueDate)}</span>
                            <span className="opacity-40">·</span>
                            <span className="font-medium">
                              {days < 0
                                ? `${Math.abs(days)}d late`
                                : days === 0
                                  ? 'Today'
                                  : `${days}d left`}
                            </span>
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2.5 pl-0 sm:pl-6.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded bg-white/[0.04] border border-white/[0.07] px-1.5 py-0.5 font-mono text-[10.5px] text-[#9BA1A6]">
                              {task.code}
                            </span>
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#111216] px-2 py-0.5 text-[11px] font-medium capitalize text-[#C8CDD3]">
                              <PriorityIcon priority={task.priority} className="h-3 w-3" />
                              {task.priority}
                            </span>
                            <Badge variant="neutral">{task.category}</Badge>
                            <span className="text-[11.5px] text-[#687076] truncate">
                              {task.courseOrDept}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleTask(task.id)}
                            className="ml-auto rounded-md border border-white/[0.09] bg-[#111216] px-2.5 py-1 text-[11px] font-medium text-[#C8CDD3] transition-all duration-150 hover:border-[#A78BFA]/70 hover:bg-[#7C3AED] hover:text-white cursor-pointer"
                          >
                            Mark Done
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right 5 cols: Structured Upcoming Schedule + Structured Recent Activity + Up Next */}
        <div className="space-y-6 xl:col-span-5">
          {/* 3. Upcoming Schedule (Structured Cards) */}
          <section className="cp-card overflow-hidden rounded-[12px]">
            <div className="flex items-center justify-between border-b border-white/[0.075] bg-[#0E0F12] px-4 py-3">
              <div className="flex items-center gap-2">
                <h3 className="font-display text-[13.5px] font-semibold text-[#ECEEEF]">
                  Upcoming Schedule
                </h3>
                <span className="rounded bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10.5px] text-[#9BA1A6]">
                  {upcomingEvents.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => navigate('/events?tab=events')}
                className="group inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-medium text-[#9BA1A6] transition-all hover:bg-[#7C3AED] hover:text-white cursor-pointer"
              >
                <span>Calendar</span>
                <ArrowRight className="h-3 w-3 transition-transform duration-150 group-hover:translate-x-0.5" />
              </button>
            </div>

            <div className="p-3.5 space-y-2.5">
              {upcomingEvents.map((evt) => {
                const dObj = new Date(`${evt.date}T00:00:00`);
                const monthShort = dObj.toLocaleString('en-US', { month: 'short' });
                const dayNum = dObj.getDate();
                const isExam = evt.category === 'Examination';

                return (
                  <button
                    key={evt.id}
                    type="button"
                    onClick={() =>
                      navigate(`/events?tab=events&category=${encodeURIComponent(evt.category)}`)
                    }
                    className={cn(
                      'group w-full rounded-[10px] border border-white/[0.08] border-l-[3px] bg-[#0B0C0E] p-3 text-left transition-all duration-150 hover:border-white/[0.16] hover:bg-[#13151B] cursor-pointer',
                      isExam ? 'border-l-[#F87171]' : 'border-l-[#8B5CF6]'
                    )}
                  >
                    <div className="flex items-start gap-3">
                      {/* Calendar Date Tile */}
                      <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg border border-white/[0.1] bg-[#111216]">
                        <span
                          className={cn(
                            'text-[9.5px] font-semibold uppercase tracking-wider leading-none',
                            isExam ? 'text-[#F87171]' : 'text-[#A78BFA]'
                          )}
                        >
                          {monthShort}
                        </span>
                        <span className="mt-1 font-mono text-[14px] font-semibold text-[#ECEEEF] leading-none">
                          {dayNum}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="rounded bg-white/[0.04] border border-white/[0.07] px-1.5 py-0.5 font-mono text-[10px] text-[#9BA1A6]">
                              {evt.code}
                            </span>
                            <Badge variant={isExam ? 'danger' : 'neutral'}>{evt.category}</Badge>
                          </div>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#687076] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#C4B5FD]" />
                        </div>

                        <p className="mt-1.5 font-display text-[13px] font-semibold text-[#ECEEEF] leading-snug truncate">
                          {evt.title}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-white/[0.06] pt-2 text-[11px] text-[#9BA1A6]">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3 text-[#687076]" />
                            {evt.time.split('–')[0].trim()}
                          </span>
                          <span className="inline-flex items-center gap-1 truncate">
                            <MapPin className="h-3 w-3 shrink-0 text-[#687076]" />
                            <span className="truncate">{evt.location}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 4. Recent Activity (Structured Cards) */}
          <section className="cp-card overflow-hidden rounded-[12px]">
            <div className="flex items-center justify-between border-b border-white/[0.075] bg-[#0E0F12] px-4 py-3">
              <div className="flex items-center gap-2">
                <h3 className="font-display text-[13.5px] font-semibold text-[#ECEEEF]">
                  Recent Activity
                </h3>
                <span className="rounded bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10.5px] text-[#9BA1A6]">
                  {Math.min(activities.length, 5)}
                </span>
              </div>
              <span className="font-mono text-[10.5px] text-[#687076]">Live log</span>
            </div>

            <div className="p-3.5 space-y-2">
              {activities.slice(0, 5).map((item) => {
                const meta = getActivityMeta(item.type);
                const Icon = meta.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.route)}
                    className={cn(
                      'group flex w-full items-start gap-3 rounded-[10px] border border-white/[0.08] border-l-[3px] bg-[#0B0C0E] p-3 text-left transition-all duration-150 hover:border-white/[0.16] hover:bg-[#13151B] cursor-pointer',
                      meta.accent
                    )}
                  >
                    <div
                      className={cn(
                        'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border',
                        meta.iconClass
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[12.5px] font-medium text-[#ECEEEF] leading-snug transition-colors group-hover:text-[#DDD6FE]">
                          {item.title}
                        </p>
                        <span className="shrink-0 rounded bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-[#687076]">
                          {item.timestamp}
                        </span>
                      </div>
                      <p className="mt-1 text-[11.5px] text-[#9BA1A6] leading-snug">
                        {item.detail}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Next Priority Focus Card */}
          {pendingTasks[0] && (
            <section className="cp-card overflow-hidden rounded-[12px] border-l-[3px] border-l-[#8B5CF6] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#C4B5FD]">
                  <Clock className="h-3.5 w-3.5" />
                  Up Next
                </span>
                <span className="rounded-md border border-[#E5484D]/35 bg-[#E5484D]/10 px-2 py-0.5 font-mono text-[10.5px] text-[#F87171]">
                  Due {formatShortDate(pendingTasks[0].dueDate)}
                </span>
              </div>
              <div>
                <h4 className="font-display text-[13.5px] font-semibold text-[#ECEEEF] leading-snug">
                  {pendingTasks[0].title}
                </h4>
                <p className="mt-1 text-[12px] leading-relaxed text-[#9BA1A6]">
                  {pendingTasks[0].notes}
                </p>
              </div>
              <div className="flex items-center gap-2 border-t border-white/[0.06] pt-3">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => toggleTask(pendingTasks[0].id)}
                  className="flex-1 text-[12px]"
                >
                  Mark Complete
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => navigate('/events?tab=tasks&status=pending')}
                  className="text-[12px]"
                >
                  Open
                </Button>
              </div>
            </section>
          )}
        </div>
      </div>
    </motion.div>
  );
}
