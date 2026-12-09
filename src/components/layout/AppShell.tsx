import React, { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Bell,
  BookOpen,
  CalendarDays,
  CheckCheck,
  ChevronRight,
  Clock,
  FileSearch,
  FileText,
  GraduationCap,
  Menu,
  Plus,
  Search,
  Settings,
  Sparkles,
  SquarePen,
  Upload,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCampus } from '@/context/CampusContext';
import { CommandPalette } from '@/components/layout/CommandPalette';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { toast } from 'sonner';

const ROUTE_META: Record<string, { title: string; section: string }> = {
  '/': { title: 'Pulse', section: 'Workspace' },
  '/assistant': { title: 'AI Assistant', section: 'Intelligence' },
  '/notices': { title: 'Notice Intelligence', section: 'Intelligence' },
  '/events': { title: 'Events & Deadlines', section: 'Planning' },
  '/knowledge': { title: 'Campus Knowledge', section: 'Documents' },
  '/settings': { title: 'Settings', section: 'Workspace' },
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [unreadNotifs, setUnreadNotifs] = useState(3);

  const notifRef = useRef<HTMLDivElement | null>(null);
  const quickAddRef = useRef<HTMLDivElement | null>(null);

  const location = useLocation();
  const navigate = useNavigate();
  const { settings, tasks, notices, setSelectedNoticeId } = useCampus();

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (quickAddRef.current && !quickAddRef.current.contains(e.target as Node)) {
        setQuickAddOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const pendingTaskCount = tasks.filter((t) => !t.completed).length;
  const processedNoticeCount = notices.filter((n) => n.status === 'processed').length;
  const meta = ROUTE_META[location.pathname] ?? ROUTE_META['/'];

  const primaryNav = [
    { to: '/', label: 'Pulse', icon: Activity },
    { to: '/assistant', label: 'AI Assistant', icon: Sparkles },
    { to: '/notices', label: 'Notice Intelligence', icon: FileSearch, badge: processedNoticeCount },
    { to: '/events', label: 'Events & Deadlines', icon: CalendarDays, badge: pendingTaskCount },
    { to: '/knowledge', label: 'Campus Knowledge', icon: BookOpen },
  ];

  const favoriteLinks = [
    {
      label: 'Fall 2026 Exam Schedule',
      color: 'text-[#F87171]',
      icon: GraduationCap,
      onClick: () => {
        if (notices[0]) setSelectedNoticeId(notices[0].id);
        navigate('/notices');
      },
    },
    {
      label: 'Winter 2027 Registration',
      color: 'text-[#8591FF]',
      icon: FileText,
      onClick: () => {
        if (notices[1]) setSelectedNoticeId(notices[1].id);
        navigate('/notices');
      },
    },
    {
      label: 'Pending Deadlines',
      color: 'text-[#F2994A]',
      icon: Clock,
      onClick: () => navigate('/events'),
    },
  ];

  const mobileDock = [
    { to: '/', label: 'Pulse', icon: Activity },
    { to: '/assistant', label: 'Ask AI', icon: Sparkles },
    { to: '/notices', label: 'Notices', icon: FileSearch },
    { to: '/events', label: 'Events', icon: CalendarDays },
    { to: '/knowledge', label: 'Docs', icon: BookOpen },
  ];

  const initials = settings.studentName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const notifications = [
    {
      id: 'n1',
      title: 'CS301 Operating Systems Exam in 5 days',
      detail: 'Dec 14 · 09:30 AM · Hall A-204',
      route: '/events',
      dot: 'bg-[#F87171]',
    },
    {
      id: 'n2',
      title: 'Hall Ticket Stamp Deadline Approaching',
      detail: 'Due Dec 12 · CSE Department Office',
      route: '/events',
      dot: 'bg-[#F2994A]',
    },
    {
      id: 'n3',
      title: 'Winter 2027 Registration Circular Indexed',
      detail: '5 mandatory documents extracted · REG/CIR/2026-208',
      route: '/notices',
      dot: 'bg-[#6E7BF2]',
    },
  ];

  const SidebarContent = (
    <div className="flex h-full flex-col bg-[#0E0F12] border-r border-white/[0.075]">
      {/* Linear-style Sidebar Header: Brand + Search & Compose icons */}
      <div className="flex h-12 items-center justify-between px-3 border-b border-white/[0.06]">
        <button
          type="button"
          onClick={() => {
            navigate('/');
            setMobileOpen(false);
          }}
          className="flex items-center gap-2 rounded-md px-1.5 py-1 transition-colors hover:bg-white/[0.05] cursor-pointer"
        >
          <BrandLogo size="sm" />
        </button>

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              setCmdOpen(true);
            }}
            className="flex h-7 w-7 items-center justify-center rounded-md text-[#8A8F98] transition-colors hover:bg-white/[0.07] hover:text-[#ECEEEF] cursor-pointer"
            title="Search (⌘K)"
            aria-label="Open command search"
          >
            <Search className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              navigate('/events?newTask=1');
            }}
            className="flex h-7 w-7 items-center justify-center rounded-md text-[#8A8F98] transition-colors hover:bg-white/[0.07] hover:text-[#ECEEEF] cursor-pointer"
            title="New Deadline"
            aria-label="Create new deadline"
          >
            <SquarePen className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="flex h-7 w-7 items-center justify-center rounded-md text-[#8A8F98] hover:bg-white/[0.07] hover:text-[#ECEEEF] lg:hidden cursor-pointer"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-5" aria-label="Primary navigation">
        <div className="space-y-0.5">
          {primaryNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'group flex items-center justify-between rounded-md px-2.5 py-1.5 text-[13px] font-medium tracking-[-0.01em] transition-all duration-150',
                    isActive
                      ? 'bg-[#1D2028] text-[#F7F8F8] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                      : 'text-[#9BA1A6] hover:bg-white/[0.05] hover:text-[#ECEEEF]'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={cn(
                          'h-3.5 w-3.5 shrink-0 transition-colors',
                          isActive
                            ? item.to === '/assistant'
                              ? 'text-[#8591FF]'
                              : 'text-[#ECEEEF]'
                            : 'text-[#687076] group-hover:text-[#9BA1A6]'
                        )}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span
                        className={cn(
                          'ml-2 font-mono text-[11px] transition-colors',
                          isActive ? 'text-[#9BA1A6]' : 'text-[#687076] group-hover:text-[#9BA1A6]'
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* Linear-style Favorites Section */}
        <div className="space-y-0.5">
          <p className="px-2.5 pb-1 text-[11px] font-medium text-[#687076]">Favorites</p>
          {favoriteLinks.map((fav) => {
            const Icon = fav.icon;
            return (
              <button
                key={fav.label}
                type="button"
                onClick={() => {
                  fav.onClick();
                  setMobileOpen(false);
                }}
                className="group flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-[12.5px] font-medium text-[#9BA1A6] transition-colors hover:bg-white/[0.05] hover:text-[#ECEEEF] cursor-pointer"
              >
                <Icon className={cn('h-3.5 w-3.5 shrink-0 opacity-85 group-hover:opacity-100', fav.color)} />
                <span className="truncate">{fav.label}</span>
              </button>
            );
          })}
        </div>

        <div className="space-y-0.5">
          <p className="px-2.5 pb-1 text-[11px] font-medium text-[#687076]">Workspace</p>
          <NavLink
            to="/settings"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              cn(
                'group flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium tracking-[-0.01em] transition-colors',
                isActive
                  ? 'bg-[#1D2028] text-[#F7F8F8] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                  : 'text-[#9BA1A6] hover:bg-white/[0.05] hover:text-[#ECEEEF]'
              )
            }
          >
            {({ isActive }) => (
              <>
                <Settings
                  className={cn(
                    'h-3.5 w-3.5 shrink-0',
                    isActive ? 'text-[#ECEEEF]' : 'text-[#687076] group-hover:text-[#9BA1A6]'
                  )}
                />
                <span>Settings</span>
              </>
            )}
          </NavLink>
        </div>
      </nav>

      {/* Profile Footer */}
      <div className="border-t border-white/[0.06] p-2.5">
        <button
          type="button"
          onClick={() => {
            navigate('/settings');
            setMobileOpen(false);
          }}
          className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-white/[0.05] cursor-pointer"
        >
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/[0.12] bg-[#1D2028] text-[10.5px] font-semibold text-[#ECEEEF]">
            {initials || 'CP'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12.5px] font-medium text-[#ECEEEF]">
              {settings.studentName}
            </p>
            <p className="truncate font-mono text-[10.5px] text-[#687076]">
              {settings.studentId}
            </p>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-[#0B0C0E] text-[#ECEEEF]">
      {/* Desktop Persistent Sidebar */}
      <aside
        className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block"
        style={{ width: 'var(--sidebar-width)' }}
      >
        {SidebarContent}
      </aside>

      {/* Mobile & Tablet Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.14 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-black/75 backdrop-blur-xs lg:hidden"
            />
            <motion.aside
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 left-0 z-50 w-[252px] lg:hidden"
            >
              {SidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-[var(--sidebar-width)]">
        {/* Linear-style Minimal Sticky Top Bar */}
        <header className="cp-glass sticky top-0 z-20 flex h-12 items-center justify-between gap-3 border-b border-white/[0.075] px-4 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/[0.09] bg-[#111216] text-[#9BA1A6] transition-colors hover:bg-[#1D2028] hover:text-[#ECEEEF] lg:hidden cursor-pointer shrink-0"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-1.5 text-[13px] min-w-0">
              <span className="hidden sm:inline text-[#687076]">{meta.section}</span>
              <ChevronRight className="hidden sm:inline h-3.5 w-3.5 text-[#687076]" />
              <h1 className="truncate font-display text-[14px] font-semibold tracking-[-0.015em] text-[#ECEEEF]">
                {meta.title}
              </h1>
            </div>
          </div>

          {/* Right Controls: Search, Notifications Bell, Quick Create (+) — matching Linear */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="cp-btn-hover flex h-8 items-center gap-2 rounded-lg border border-white/[0.09] bg-[#111216] px-2.5 text-[12px] text-[#9BA1A6] transition-all hover:border-[#A78BFA]/65 hover:bg-[#7C3AED] hover:text-white hover:shadow-[0_6px_18px_-6px_rgba(139,92,246,0.55)] cursor-pointer"
              aria-label="Open quick search"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Search…</span>
              <kbd className="hidden sm:inline rounded border border-white/[0.12] bg-black/25 px-1.5 py-0.2 font-mono text-[10px] text-current opacity-80">
                ⌘K
              </kbd>
            </button>

            {/* Notifications Bell Popover */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setQuickAddOpen(false);
                }}
                className="cp-btn-hover relative flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[#9BA1A6] transition-all hover:border-[#A78BFA]/65 hover:bg-[#7C3AED] hover:text-white hover:shadow-[0_6px_18px_-6px_rgba(139,92,246,0.55)] cursor-pointer"
                aria-label="Notifications"
                title="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadNotifs > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#A78BFA]" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-[10px] border border-white/[0.12] bg-[#111216] shadow-[0_18px_50px_rgba(0,0,0,0.7)]">
                  <div className="flex items-center justify-between border-b border-white/[0.07] px-3.5 py-2.5">
                    <span className="text-[12.5px] font-medium text-[#ECEEEF]">Notifications</span>
                    <button
                      type="button"
                      onClick={() => {
                        setUnreadNotifs(0);
                        toast.success('All notifications marked read');
                      }}
                      className="flex items-center gap-1 text-[11px] text-[#8591FF] hover:text-white cursor-pointer"
                    >
                      <CheckCheck className="h-3 w-3" />
                      Mark read
                    </button>
                  </div>
                  <div className="divide-y divide-white/[0.06]">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          navigate(n.route);
                        }}
                        className="flex w-full items-start gap-2.5 px-3.5 py-2.5 text-left transition-colors hover:bg-[#16181E] cursor-pointer"
                      >
                        <span className={cn('mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full', n.dot)} />
                        <div className="min-w-0">
                          <p className="text-[12.5px] font-medium text-[#ECEEEF] leading-snug">
                            {n.title}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#687076]">{n.detail}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Quick Create (+) Popover */}
            <div ref={quickAddRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setQuickAddOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="cp-btn-hover flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.1] bg-[#16181E] text-[#ECEEEF] transition-all hover:border-[#A78BFA]/70 hover:bg-[#7C3AED] hover:text-white hover:shadow-[0_6px_18px_-6px_rgba(139,92,246,0.6)] cursor-pointer"
                aria-label="Quick create"
                title="Quick create"
              >
                <Plus className="h-4 w-4" />
              </button>

              {quickAddOpen && (
                <div className="absolute right-0 mt-2 w-52 overflow-hidden rounded-[10px] border border-white/[0.12] bg-[#111216] p-1 shadow-[0_18px_50px_rgba(0,0,0,0.7)]">
                  <button
                    type="button"
                    onClick={() => {
                      setQuickAddOpen(false);
                      navigate('/events?newTask=1');
                    }}
                    className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[12.5px] text-[#ECEEEF] transition-colors hover:bg-[#1D2028] cursor-pointer"
                  >
                    <Clock className="h-3.5 w-3.5 text-[#F2994A]" />
                    New Deadline
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickAddOpen(false);
                      navigate('/notices');
                    }}
                    className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[12.5px] text-[#ECEEEF] transition-colors hover:bg-[#1D2028] cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5 text-[#8591FF]" />
                    Upload Notice PDF/TXT
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickAddOpen(false);
                      navigate('/assistant');
                    }}
                    className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[12.5px] text-[#ECEEEF] transition-colors hover:bg-[#1D2028] cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#4EA8FF]" />
                    Ask AI Assistant
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Viewport Container (controlled by responsive media queries) */}
        <main
          className={cn(
            'cp-main-container flex-1',
            settings.interfacePrefs.compactDensity && 'py-3'
          )}
        >
          {children}
        </main>
      </div>

      {/* Mobile & Tablet Bottom Navigation Dock (< 1024px) */}
      <nav
        aria-label="Mobile quick navigation"
        className="cp-glass fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-white/[0.08] px-1 py-1.5 lg:hidden"
        style={{ paddingBottom: 'max(0.45rem, env(safe-area-inset-bottom))' }}
      >
        {mobileDock.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'flex flex-1 flex-col items-center justify-center gap-0.5 rounded-lg py-1.5 text-[10.5px] font-medium transition-colors',
                  isActive ? 'text-[#ECEEEF]' : 'text-[#687076] hover:text-[#9BA1A6]'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={cn(
                      'flex h-6 w-10 items-center justify-center rounded-full transition-colors',
                      isActive && 'bg-[#6E7BF2]/20 text-[#8591FF]'
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <CommandPalette open={cmdOpen} onOpenChange={setCmdOpen} />
    </div>
  );
}
