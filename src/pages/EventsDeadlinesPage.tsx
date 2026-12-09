import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock,
  Filter,
  MapPin,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useCampus } from '@/context/CampusContext';
import type { EventCategory, Priority } from '@/types/campus';
import { cn, formatShortDate, getDaysUntil } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PriorityIcon } from '@/components/ui/priority-icon';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const CATEGORIES: ('All' | EventCategory)[] = [
  'All',
  'Examination',
  'Registration',
  'Academic',
  'Campus Event',
  'Career',
  'Club',
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const TODAY_ISO = '2026-12-09';

export function EventsDeadlinesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { events, updateEventRsvp, addEvent, tasks, toggleTask, addTask, deleteTask } = useCampus();

  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(11);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | EventCategory>('All');
  const [taskStatusFilter, setTaskStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [activeTab, setActiveTab] = useState<'tasks' | 'events'>('tasks');

  const [newTaskOpen, setNewTaskOpen] = useState(false);
  const [newEventOpen, setNewEventOpen] = useState(false);

  const [taskTitle, setTaskTitle] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('2026-12-16');
  const [taskCategory, setTaskCategory] = useState<EventCategory>('Academic');
  const [taskPriority, setTaskPriority] = useState<Priority>('medium');
  const [taskCourse, setTaskCourse] = useState('');
  const [taskNotes, setTaskNotes] = useState('');

  const [evtTitle, setEvtTitle] = useState('');
  const [evtDate, setEvtDate] = useState('2026-12-16');
  const [evtTime, setEvtTime] = useState('03:00 PM – 04:30 PM');
  const [evtLocation, setEvtLocation] = useState('');
  const [evtCategory, setEvtCategory] = useState<EventCategory>('Campus Event');
  const [evtPriority, setEvtPriority] = useState<Priority>('medium');
  const [evtOrganizer, setEvtOrganizer] = useState('Student Affairs');

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    const statusParam = searchParams.get('status');
    const categoryParam = searchParams.get('category');
    const newTaskParam = searchParams.get('newTask');

    let changed = false;

    if (tabParam === 'tasks' || tabParam === 'events') {
      setActiveTab(tabParam);
      changed = true;
    }
    if (statusParam === 'all' || statusParam === 'pending' || statusParam === 'completed') {
      setTaskStatusFilter(statusParam);
      changed = true;
    }
    if (
      categoryParam &&
      CATEGORIES.includes(categoryParam as 'All' | EventCategory)
    ) {
      setCategoryFilter(categoryParam as 'All' | EventCategory);
      changed = true;
    }
    if (newTaskParam === '1') {
      setNewTaskOpen(true);
      searchParams.delete('newTask');
      setSearchParams(searchParams, { replace: true });
      return;
    }

    if (changed) {
      setSelectedDate(null);
    }
  }, [searchParams, setSearchParams]);

  const calendarDays = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: ({ iso: string; day: number } | null)[] = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const m = String(viewMonth + 1).padStart(2, '0');
      const dayStr = String(d).padStart(2, '0');
      cells.push({ iso: `${viewYear}-${m}-${dayStr}`, day: d });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const dateIndicators = useMemo(() => {
    const map: Record<string, { hasExam: boolean; hasEvent: boolean; hasTask: boolean }> = {};
    events.forEach((e) => {
      if (!map[e.date]) map[e.date] = { hasExam: false, hasEvent: false, hasTask: false };
      if (e.category === 'Examination') map[e.date].hasExam = true;
      else map[e.date].hasEvent = true;
    });
    tasks
      .filter((t) => !t.completed)
      .forEach((t) => {
        if (!map[t.dueDate]) map[t.dueDate] = { hasExam: false, hasEvent: false, hasTask: false };
        map[t.dueDate].hasTask = true;
      });
    return map;
  }, [events, tasks]);

  const q = searchQuery.trim().toLowerCase();

  const filteredEvents = useMemo(
    () =>
      events
        .filter((e) => {
          if (selectedDate && e.date !== selectedDate) return false;
          if (categoryFilter !== 'All' && e.category !== categoryFilter) return false;
          if (
            q &&
            !e.title.toLowerCase().includes(q) &&
            !e.location.toLowerCase().includes(q) &&
            !e.organizer.toLowerCase().includes(q)
          ) {
            return false;
          }
          return true;
        })
        .sort((a, b) => a.date.localeCompare(b.date)),
    [events, selectedDate, categoryFilter, q]
  );

  const filteredTasks = useMemo(
    () =>
      tasks
        .filter((t) => {
          if (selectedDate && t.dueDate !== selectedDate) return false;
          if (categoryFilter !== 'All' && t.category !== categoryFilter) return false;
          if (taskStatusFilter === 'pending' && t.completed) return false;
          if (taskStatusFilter === 'completed' && !t.completed) return false;
          if (
            q &&
            !t.title.toLowerCase().includes(q) &&
            !t.code.toLowerCase().includes(q) &&
            !t.courseOrDept.toLowerCase().includes(q)
          ) {
            return false;
          }
          return true;
        })
        .sort((a, b) => Number(a.completed) - Number(b.completed) || a.dueDate.localeCompare(b.dueDate)),
    [tasks, selectedDate, categoryFilter, taskStatusFilter, q]
  );

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    addTask({
      title: taskTitle.trim(),
      dueDate: taskDueDate,
      category: taskCategory,
      priority: taskPriority,
      courseOrDept: taskCourse.trim() || 'General Campus',
      notes: taskNotes.trim() || 'Added to workspace deadline tracker.',
    });
    setTaskTitle('');
    setTaskCourse('');
    setTaskNotes('');
    setNewTaskOpen(false);
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evtTitle.trim()) return;
    addEvent({
      title: evtTitle.trim(),
      date: evtDate,
      time: evtTime.trim() || 'TBA',
      location: evtLocation.trim() || 'Main Campus',
      category: evtCategory,
      priority: evtPriority,
      organizer: evtOrganizer.trim() || 'Campus Organizer',
      description: 'Added to your personal campus schedule.',
      rsvpStatus: 'going',
      sourceRef: 'Personal',
    });
    setEvtTitle('');
    setEvtLocation('');
    setNewEventOpen(false);
  };

  const completedCount = tasks.filter((t) => t.completed).length;
  const pendingCount = tasks.length - completedCount;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-5"
    >
      {/* Top Filter Toolbar */}
      <div className="cp-card rounded-[10px] p-3.5 space-y-3">
        <div className="flex flex-col gap-2.5 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#62666D]" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by title, code (CMP-101), or location…"
              className="pl-8.5 pr-8"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#62666D] hover:text-[#F7F8F8] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" onClick={() => setNewTaskOpen(true)} className="gap-1.5">
              <Plus className="h-3.5 w-3.5" />
              New Deadline
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setNewEventOpen(true)}
              className="gap-1.5"
            >
              <CalendarDays className="h-3.5 w-3.5" />
              New Event
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Filter className="mr-1 h-3.5 w-3.5 text-[#62666D]" />
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={cn(
                'rounded-md border px-2.5 py-1 text-[11.5px] font-medium transition-all duration-150 cursor-pointer',
                categoryFilter === cat
                  ? 'border-[#A78BFA]/60 bg-[#7C3AED] text-white shadow-[0_4px_14px_-4px_rgba(139,92,246,0.55)]'
                  : 'border-white/[0.08] bg-[#0B0C0E] text-[#9BA1A6] hover:border-[#A78BFA]/60 hover:bg-[#7C3AED] hover:text-white'
              )}
            >
              {cat}
            </button>
          ))}
          {selectedDate && (
            <button
              type="button"
              onClick={() => setSelectedDate(null)}
              className="ml-auto inline-flex items-center gap-1 rounded-md border border-[#7170FF]/40 bg-[#7170FF]/14 px-2 py-0.5 font-mono text-[11px] text-[#A8A9FF] hover:bg-[#7170FF]/22 cursor-pointer"
            >
              {selectedDate}
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {/* Main Split: Calendar (5 cols) + Issue-Style Deadlines & Events (7 cols) */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Calendar Panel */}
        <div className="cp-card overflow-hidden rounded-[10px] xl:col-span-5 h-fit">
          <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3">
            <div>
              <h3 className="text-[13.5px] font-medium text-[#F7F8F8]">{monthLabel}</h3>
              <p className="text-[11px] text-[#62666D]">Select a day to filter items</p>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => shiftMonth(-1)}
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setViewYear(2026);
                  setViewMonth(11);
                  setSelectedDate(null);
                }}
                className="h-7 px-2 text-[11px]"
              >
                Today
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => shiftMonth(1)}
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="p-4 space-y-3">
            <div className="grid grid-cols-7 gap-1 text-center">
              {WEEKDAYS.map((wd) => (
                <div key={wd} className="py-1 text-[10.5px] font-medium text-[#62666D]">
                  {wd}
                </div>
              ))}
              {calendarDays.map((cell, idx) => {
                if (!cell) return <div key={`empty-${idx}`} className="h-10" />;
                const info = dateIndicators[cell.iso];
                const isSelected = selectedDate === cell.iso;
                const isToday = cell.iso === TODAY_ISO;

                return (
                  <button
                    key={cell.iso}
                    type="button"
                    onClick={() => setSelectedDate(isSelected ? null : cell.iso)}
                    className={cn(
                      'relative flex h-10 flex-col items-center justify-center rounded-md border font-mono text-[12px] transition-colors cursor-pointer',
                      isSelected
                        ? 'border-[#7170FF] bg-[#7170FF]/20 text-[#F7F8F8] font-medium'
                        : isToday
                          ? 'border-white/[0.22] bg-[#191B1F] text-[#F7F8F8] font-medium'
                          : 'border-transparent bg-[#0B0C0E] text-[#8A8F98] hover:border-white/[0.12] hover:bg-[#141517] hover:text-[#F7F8F8]'
                    )}
                  >
                    <span>{cell.day}</span>
                    {info && (
                      <span className="mt-0.5 flex items-center gap-0.5">
                        {info.hasExam && <span className="h-1 w-1 rounded-full bg-[#F87171]" />}
                        {info.hasTask && <span className="h-1 w-1 rounded-full bg-[#F2994A]" />}
                        {info.hasEvent && <span className="h-1 w-1 rounded-full bg-[#7170FF]" />}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3 text-[11px] text-[#62666D]">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#F87171]" />
                  Exam
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#F2994A]" />
                  Deadline
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#7170FF]" />
                  Event
                </span>
              </div>
              <span className="font-mono text-[#8A8F98]">Dec 9, 2026</span>
            </div>
          </div>
        </div>

        {/* Tasks & Events Tabs */}
        <div className="cp-card overflow-hidden rounded-[10px] xl:col-span-7">
          <Tabs
            value={activeTab}
            onValueChange={(v) => setActiveTab(v as 'tasks' | 'events')}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#0B0C0E] px-4 py-2.5">
              <TabsList>
                <TabsTrigger value="tasks" className="gap-1.5">
                  Deadlines
                  <span className="font-mono text-[10.5px] text-[#8A8F98]">{pendingCount}</span>
                </TabsTrigger>
                <TabsTrigger value="events" className="gap-1.5">
                  Upcoming Events
                  <span className="font-mono text-[10.5px] text-[#8A8F98]">
                    {filteredEvents.length}
                  </span>
                </TabsTrigger>
              </TabsList>

              {activeTab === 'tasks' && (
                <div className="flex items-center gap-0.5 text-[11.5px]">
                  {(['all', 'pending', 'completed'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setTaskStatusFilter(st)}
                      className={cn(
                        'rounded-md px-2.5 py-1 font-medium capitalize transition-all duration-150 cursor-pointer',
                        taskStatusFilter === st
                          ? 'bg-[#7C3AED] text-white'
                          : 'text-[#8A8F98] hover:bg-[#7C3AED]/85 hover:text-white'
                      )}
                    >
                      {st}
                      {st === 'completed' ? ` (${completedCount})` : ''}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <TabsContent value="tasks" className="mt-0 p-3.5 sm:p-4">
              {filteredTasks.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/[0.1] py-12 text-center">
                  <CheckCircle2 className="mx-auto h-5 w-5 text-[#687076]" />
                  <p className="mt-2 text-[13px] font-medium text-[#ECEEEF]">No matching deadlines</p>
                  <p className="mt-0.5 text-[12px] text-[#687076]">
                    Clear filters or add a new deadline.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredTasks.map((task) => {
                    const days = getDaysUntil(task.dueDate);
                    const priorityAccent = task.completed
                      ? 'border-l-[#4ADE80]/50'
                      : task.priority === 'high'
                        ? 'border-l-[#F87171]'
                        : task.priority === 'medium'
                          ? 'border-l-[#F2994A]'
                          : 'border-l-[#687076]';

                    return (
                      <div
                        key={task.id}
                        className={cn(
                          'group rounded-[10px] border border-white/[0.08] border-l-[3px] bg-[#0B0C0E] p-3.5 sm:p-4 transition-all duration-150 hover:border-white/[0.16] hover:bg-[#13151B]',
                          priorityAccent,
                          task.completed && 'opacity-70'
                        )}
                      >
                        {/* Structured Header Row */}
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                          <div className="flex items-start gap-2.5 min-w-0">
                            <button
                              type="button"
                              onClick={() => toggleTask(task.id)}
                              className="mt-0.5 shrink-0 text-[#687076] transition-colors hover:text-[#4ADE80] cursor-pointer"
                              aria-label={
                                task.completed
                                  ? `Reopen ${task.title}`
                                  : `Complete ${task.title}`
                              }
                            >
                              {task.completed ? (
                                <CheckCircle2 className="h-4.5 w-4.5 text-[#4ADE80]" />
                              ) : (
                                <Circle className="h-4.5 w-4.5" />
                              )}
                            </button>
                            <div className="min-w-0">
                              <h4
                                className={cn(
                                  'font-display text-[14px] font-semibold tracking-[-0.015em] leading-snug',
                                  task.completed
                                    ? 'line-through text-[#687076]'
                                    : 'text-[#ECEEEF]'
                                )}
                              >
                                {task.title}
                              </h4>
                              <p className="mt-1 text-[12.5px] leading-relaxed text-[#9BA1A6]">
                                {task.notes}
                              </p>
                            </div>
                          </div>

                          {/* Structured Due Date & Urgency Pill */}
                          <div className="flex items-center gap-2 pl-7 sm:pl-0 shrink-0">
                            <div
                              className={cn(
                                'inline-flex items-center gap-2 rounded-lg border px-2.5 py-1 font-mono text-[11px]',
                                task.completed
                                  ? 'border-[#27A644]/30 bg-[#27A644]/10 text-[#4ADE80]'
                                  : days <= 3
                                    ? 'border-[#E5484D]/35 bg-[#E5484D]/10 text-[#F87171]'
                                    : 'border-white/[0.1] bg-[#111216] text-[#ECEEEF]'
                              )}
                            >
                              <span>{formatShortDate(task.dueDate)}</span>
                              <span className="opacity-40">·</span>
                              <span className="font-medium">
                                {task.completed
                                  ? 'Done'
                                  : days < 0
                                    ? `${Math.abs(days)}d late`
                                    : days === 0
                                      ? 'Today'
                                      : `${days}d left`}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Structured Metadata Footer */}
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2.5 pl-0 sm:pl-7">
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

                          <div className="flex items-center gap-1.5 ml-auto">
                            <button
                              type="button"
                              onClick={() => toggleTask(task.id)}
                              className="rounded-md border border-white/[0.09] bg-[#111216] px-2.5 py-1 text-[11px] font-medium text-[#C8CDD3] transition-all duration-150 hover:border-[#A78BFA]/70 hover:bg-[#7C3AED] hover:text-white cursor-pointer"
                            >
                              {task.completed ? 'Reopen' : 'Mark Done'}
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteTask(task.id)}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-transparent text-[#687076] transition-all hover:border-[#E5484D]/35 hover:bg-[#E5484D]/15 hover:text-[#F87171] cursor-pointer"
                              aria-label={`Delete ${task.title}`}
                              title="Delete deadline"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </TabsContent>

            <TabsContent value="events" className="mt-0 p-3.5 sm:p-4">
              {filteredEvents.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/[0.1] py-12 text-center">
                  <CalendarDays className="mx-auto h-5 w-5 text-[#687076]" />
                  <p className="mt-2 text-[13px] font-medium text-[#ECEEEF]">No matching events</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredEvents.map((evt) => {
                    const dObj = new Date(`${evt.date}T00:00:00`);
                    const monthShort = dObj.toLocaleString('en-US', { month: 'short' });
                    const dayNum = dObj.getDate();
                    const isExam = evt.category === 'Examination';

                    return (
                      <div
                        key={evt.id}
                        className={cn(
                          'rounded-[10px] border border-white/[0.08] border-l-[3px] bg-[#0B0C0E] p-3.5 sm:p-4 transition-all duration-150 hover:border-white/[0.16] hover:bg-[#13151B]',
                          isExam ? 'border-l-[#F87171]' : 'border-l-[#8B5CF6]'
                        )}
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                          {/* Structured Calendar Date Tile */}
                          <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-lg border border-white/[0.1] bg-[#111216]">
                            <span
                              className={cn(
                                'text-[10px] font-semibold uppercase tracking-wider leading-none',
                                isExam ? 'text-[#F87171]' : 'text-[#A78BFA]'
                              )}
                            >
                              {monthShort}
                            </span>
                            <span className="mt-1 font-mono text-[15px] font-semibold text-[#ECEEEF] leading-none">
                              {dayNum}
                            </span>
                          </div>

                          <div className="min-w-0 flex-1 space-y-2">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="rounded bg-white/[0.04] border border-white/[0.07] px-1.5 py-0.5 font-mono text-[10.5px] text-[#9BA1A6]">
                                    {evt.code}
                                  </span>
                                  <Badge variant={isExam ? 'danger' : 'default'}>
                                    {evt.category}
                                  </Badge>
                                  <span className="text-[11px] text-[#687076]">
                                    {evt.organizer}
                                  </span>
                                </div>
                                <h4 className="mt-1.5 font-display text-[14px] font-semibold tracking-[-0.015em] text-[#ECEEEF]">
                                  {evt.title}
                                </h4>
                              </div>
                            </div>

                            <p className="text-[12.5px] leading-relaxed text-[#9BA1A6]">
                              {evt.description}
                            </p>

                            {/* Structured Footer Grid: Schedule Metadata + RSVP Buttons */}
                            <div className="flex flex-col gap-2.5 border-t border-white/[0.06] pt-2.5 sm:flex-row sm:items-center sm:justify-between">
                              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-[#9BA1A6]">
                                <span className="inline-flex items-center gap-1.5">
                                  <Clock className="h-3.5 w-3.5 text-[#687076]" />
                                  {evt.time}
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                  <MapPin className="h-3.5 w-3.5 text-[#687076]" />
                                  {evt.location}
                                </span>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <Button
                                  size="sm"
                                  variant={evt.rsvpStatus === 'going' ? 'accent' : 'secondary'}
                                  onClick={() =>
                                    updateEventRsvp(
                                      evt.id,
                                      evt.rsvpStatus === 'going' ? 'none' : 'going'
                                    )
                                  }
                                  className="h-7.5 gap-1 text-[11.5px]"
                                >
                                  <Check className="h-3 w-3" />
                                  Going
                                </Button>
                                <Button
                                  size="sm"
                                  variant={evt.rsvpStatus === 'interested' ? 'electric' : 'outline'}
                                  onClick={() =>
                                    updateEventRsvp(
                                      evt.id,
                                      evt.rsvpStatus === 'interested' ? 'none' : 'interested'
                                    )
                                  }
                                  className="h-7.5 gap-1 text-[11.5px]"
                                >
                                  <Star className="h-3 w-3" />
                                  Save
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Add Deadline Dialog */}
      <Dialog open={newTaskOpen} onOpenChange={setNewTaskOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New Deadline</DialogTitle>
            <DialogDescription>Add an academic, exam, or registration task.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateTask} className="space-y-3">
            <div className="space-y-1">
              <label className="text-[12px] font-medium text-[#D0D6E0]">Title</label>
              <Input
                required
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="e.g., Submit CS305 Lab Evaluation Report"
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-[12px] font-medium text-[#D0D6E0]">Due Date</label>
                <Input
                  type="date"
                  required
                  value={taskDueDate}
                  onChange={(e) => setTaskDueDate(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[12px] font-medium text-[#D0D6E0]">Priority</label>
                <select
                  value={taskPriority}
                  onChange={(e) => setTaskPriority(e.target.value as Priority)}
                  className="flex h-8.5 w-full rounded-lg border border-white/[0.1] bg-[#0B0C0E] px-3 text-[13px] text-[#F7F8F8] focus:outline-none focus:border-[#7170FF]/60"
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-[12px] font-medium text-[#D0D6E0]">Category</label>
                <select
                  value={taskCategory}
                  onChange={(e) => setTaskCategory(e.target.value as EventCategory)}
                  className="flex h-8.5 w-full rounded-lg border border-white/[0.1] bg-[#0B0C0E] px-3 text-[13px] text-[#F7F8F8] focus:outline-none focus:border-[#7170FF]/60"
                >
                  {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[12px] font-medium text-[#D0D6E0]">Course / Dept</label>
                <Input
                  value={taskCourse}
                  onChange={(e) => setTaskCourse(e.target.value)}
                  placeholder="e.g., CS305 · CSE"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[12px] font-medium text-[#D0D6E0]">Notes</label>
              <Input
                value={taskNotes}
                onChange={(e) => setTaskNotes(e.target.value)}
                placeholder="Submission channel or checklist notes…"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setNewTaskOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm">
                Create Deadline
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Event Dialog */}
      <Dialog open={newEventOpen} onOpenChange={setNewEventOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New Event</DialogTitle>
            <DialogDescription>Schedule a seminar, workshop, or exam session.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateEvent} className="space-y-3">
            <div className="space-y-1">
              <label className="text-[12px] font-medium text-[#D0D6E0]">Event Title</label>
              <Input
                required
                value={evtTitle}
                onChange={(e) => setEvtTitle(e.target.value)}
                placeholder="e.g., Robotics Lab Open Demo"
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-[12px] font-medium text-[#D0D6E0]">Date</label>
                <Input
                  type="date"
                  required
                  value={evtDate}
                  onChange={(e) => setEvtDate(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[12px] font-medium text-[#D0D6E0]">Time</label>
                <Input
                  value={evtTime}
                  onChange={(e) => setEvtTime(e.target.value)}
                  placeholder="03:00 PM – 04:30 PM"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-[12px] font-medium text-[#D0D6E0]">Category</label>
                <select
                  value={evtCategory}
                  onChange={(e) => setEvtCategory(e.target.value as EventCategory)}
                  className="flex h-8.5 w-full rounded-lg border border-white/[0.1] bg-[#0B0C0E] px-3 text-[13px] text-[#F7F8F8] focus:outline-none focus:border-[#7170FF]/60"
                >
                  {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[12px] font-medium text-[#D0D6E0]">Location</label>
                <Input
                  value={evtLocation}
                  onChange={(e) => setEvtLocation(e.target.value)}
                  placeholder="e.g., Auditorium 2"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-[12px] font-medium text-[#D0D6E0]">Organizer</label>
                <Input value={evtOrganizer} onChange={(e) => setEvtOrganizer(e.target.value)} />
              </div>
              <div className="space-y-1">
                <label className="text-[12px] font-medium text-[#D0D6E0]">Priority</label>
                <select
                  value={evtPriority}
                  onChange={(e) => setEvtPriority(e.target.value as Priority)}
                  className="flex h-8.5 w-full rounded-lg border border-white/[0.1] bg-[#0B0C0E] px-3 text-[13px] text-[#F7F8F8] focus:outline-none focus:border-[#7170FF]/60"
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setNewEventOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm">
                Create Event
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
