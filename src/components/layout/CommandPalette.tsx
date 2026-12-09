import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Clock,
  FileSearch,
  FileText,
  LayoutDashboard,
  Search,
  Settings,
  Sparkles,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { useCampus } from '@/context/CampusContext';

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const NAV_ITEMS = [
  { label: 'Overview', path: '/', icon: LayoutDashboard, hint: 'G O' },
  { label: 'AI Campus Assistant', path: '/assistant', icon: Sparkles, hint: 'G A' },
  { label: 'Notice Intelligence', path: '/notices', icon: FileSearch, hint: 'G N' },
  { label: 'Events & Deadlines', path: '/events', icon: CalendarDays, hint: 'G E' },
  { label: 'Campus Knowledge', path: '/knowledge', icon: BookOpen, hint: 'G K' },
  { label: 'Settings', path: '/settings', icon: Settings, hint: 'G S' },
];

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { events, tasks, notices, articles, setSelectedNoticeId, setPendingPrompt } = useCampus();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  const q = query.trim().toLowerCase();

  const filteredNav = useMemo(
    () => NAV_ITEMS.filter((item) => !q || item.label.toLowerCase().includes(q)),
    [q]
  );

  const filteredNotices = useMemo(
    () =>
      notices
        .filter(
          (n) =>
            !q ||
            n.fileName.toLowerCase().includes(q) ||
            (n.extracted?.noticeTitle.toLowerCase().includes(q) ?? false)
        )
        .slice(0, 3),
    [notices, q]
  );

  const filteredDeadlines = useMemo(
    () =>
      tasks
        .filter(
          (t) =>
            !t.completed &&
            (!q || t.title.toLowerCase().includes(q) || t.code.toLowerCase().includes(q))
        )
        .slice(0, 3),
    [tasks, q]
  );

  const filteredArticles = useMemo(
    () =>
      articles
        .filter(
          (a) =>
            !q ||
            a.title.toLowerCase().includes(q) ||
            a.tags.some((t) => t.toLowerCase().includes(q))
        )
        .slice(0, 3),
    [articles, q]
  );

  const go = (path: string) => {
    navigate(path);
    onOpenChange(false);
  };

  const askDirectly = () => {
    if (!query.trim()) return;
    setPendingPrompt(query.trim());
    navigate('/assistant');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl gap-0 overflow-hidden p-0 border-white/[0.12] bg-[#0F1011]">
        <DialogHeader className="sr-only">
          <DialogTitle>Command Menu</DialogTitle>
          <DialogDescription>Jump to pages, notices, deadlines, or ask CampusPulse AI.</DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-2.5 border-b border-white/[0.08] px-4 py-3">
          <Search className="h-4 w-4 text-[#62666D] shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && query.trim() && filteredNav.length === 0) {
                askDirectly();
              }
            }}
            placeholder="Type a command or search campus notices, deadlines, guides…"
            className="w-full bg-transparent text-[13.5px] text-[#F7F8F8] placeholder:text-[#62666D] focus:outline-none pr-6"
          />
        </div>

        <div className="max-h-[400px] overflow-y-auto p-1.5 space-y-2.5">
          {query.trim().length > 2 && (
            <button
              type="button"
              onClick={askDirectly}
              className="flex w-full items-center justify-between rounded-md border border-[#7170FF]/30 bg-[#7170FF]/10 px-3 py-2 text-left transition-colors hover:bg-[#7170FF]/18 cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Sparkles className="h-3.5 w-3.5 text-[#7170FF] shrink-0" />
                <span className="truncate text-[13px] text-[#F7F8F8]">
                  Ask AI Assistant: <strong className="font-medium">“{query.trim()}”</strong>
                </span>
              </div>
              <ArrowRight className="h-3.5 w-3.5 text-[#A8A9FF] shrink-0" />
            </button>
          )}

          {filteredNav.length > 0 && (
            <div>
              <p className="px-2.5 py-1 text-[11px] font-medium text-[#62666D]">Navigation</p>
              <div className="space-y-0.5">
                {filteredNav.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.path}
                      type="button"
                      onClick={() => go(item.path)}
                      className="flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-[13px] text-[#D0D6E0] transition-colors hover:bg-[#191B1F] hover:text-[#F7F8F8] cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-3.5 w-3.5 text-[#8A8F98]" />
                        {item.label}
                      </span>
                      <span className="font-mono text-[10.5px] text-[#62666D]">{item.hint}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {filteredDeadlines.length > 0 && (
            <div>
              <p className="px-2.5 py-1 text-[11px] font-medium text-[#62666D]">Pending Deadlines</p>
              <div className="space-y-0.5">
                {filteredDeadlines.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => go('/events')}
                    className="flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-[13px] text-[#D0D6E0] transition-colors hover:bg-[#191B1F] cursor-pointer"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Clock className="h-3.5 w-3.5 text-[#F2994A] shrink-0" />
                      <span className="font-mono text-[11px] text-[#62666D]">{t.code}</span>
                      <span className="truncate">{t.title}</span>
                    </span>
                    <span className="font-mono text-[11px] text-[#8A8F98] shrink-0">
                      {t.dueDate}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {filteredNotices.length > 0 && (
            <div>
              <p className="px-2.5 py-1 text-[11px] font-medium text-[#62666D]">Notices</p>
              <div className="space-y-0.5">
                {filteredNotices.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      setSelectedNoticeId(n.id);
                      go('/notices');
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-[13px] text-[#D0D6E0] transition-colors hover:bg-[#191B1F] cursor-pointer"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <FileText className="h-3.5 w-3.5 text-[#7170FF] shrink-0" />
                      <span className="truncate">{n.extracted?.noticeTitle ?? n.fileName}</span>
                    </span>
                    <Badge variant="neutral" className="uppercase shrink-0">
                      {n.fileType}
                    </Badge>
                  </button>
                ))}
              </div>
            </div>
          )}

          {filteredArticles.length > 0 && q.length > 0 && (
            <div>
              <p className="px-2.5 py-1 text-[11px] font-medium text-[#62666D]">Knowledge Base</p>
              <div className="space-y-0.5">
                {filteredArticles.map((art) => (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => go('/knowledge')}
                    className="flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-[13px] text-[#D0D6E0] transition-colors hover:bg-[#191B1F] cursor-pointer"
                  >
                    <span className="truncate">{art.title}</span>
                    <span className="text-[11px] text-[#62666D] shrink-0">{art.category}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {q &&
            filteredNav.length === 0 &&
            filteredDeadlines.length === 0 &&
            filteredNotices.length === 0 &&
            filteredArticles.length === 0 && (
              <div className="py-6 text-center text-xs text-[#8A8F98]">
                No matches for “{query}”. Press Enter to ask AI Campus Assistant.
              </div>
            )}
        </div>

        <div className="flex items-center justify-between border-t border-white/[0.06] bg-[#0B0C0E] px-4 py-2 text-[11px] text-[#62666D]">
          <span>
            {events.length} events · {notices.length} notices · {articles.length} guides
          </span>
          <span className="font-mono">ESC to close</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
