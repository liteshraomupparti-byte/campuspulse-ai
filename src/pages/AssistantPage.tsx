import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  BookOpen,
  Copy,
  FileText,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { useCampus } from '@/context/CampusContext';
import { SUGGESTED_ASSISTANT_QUESTIONS } from '@/data/mockCampusData';
import { queryCampusAssistant } from '@/services/api';
import type { ChatMessage, SourceCitation } from '@/types/campus';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BrandLogoMark } from '@/components/ui/BrandLogo';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

function FormattedMessageContent({ text }: { text: string }) {
  const lines = text.split('\n');

  const renderInline = (content: string) => {
    const parts = content.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={idx} className="font-semibold text-[#F7F8F8]">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code
            key={idx}
            className="rounded border border-white/[0.1] bg-[#08090A] px-1.5 py-0.5 font-mono text-[11.5px] text-[#C4B5FD]"
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      if (part.startsWith('*') && part.endsWith('*')) {
        return (
          <span key={idx} className="text-[#9BA1A6]">
            {part.slice(1, -1)}
          </span>
        );
      }
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
  };

  return (
    <div className="space-y-1.5 text-[13.5px] leading-relaxed text-[#D0D6E0]">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;

        if (/^#{1,4}\s+/.test(trimmed)) {
          return (
            <h4
              key={i}
              className="pt-1 font-display text-[14px] font-semibold tracking-[-0.015em] text-[#F7F8F8]"
            >
              {renderInline(trimmed.replace(/^#{1,4}\s+/, ''))}
            </h4>
          );
        }

        if (/^[-•*]\s+/.test(trimmed)) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A78BFA]" />
              <p className="break-words">{renderInline(trimmed.replace(/^[-•*]\s+/, ''))}</p>
            </div>
          );
        }

        return (
          <p key={i} className="break-words">
            {renderInline(trimmed)}
          </p>
        );
      })}
    </div>
  );
}

export function AssistantPage() {
  const navigate = useNavigate();
  const {
    events,
    tasks,
    notices,
    articles,
    settings,
    messages,
    setMessages,
    pendingPrompt,
    setPendingPrompt,
    setSelectedNoticeId,
    logActivity,
  } = useCampus();

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeCitation, setActiveCitation] = useState<SourceCitation | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const sendMessage = async (promptOverride?: string, skipUserBubble = false) => {
    const text = (promptOverride ?? input).trim();
    if (!text || isLoading) return;

    const nowStr = new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date());

    if (!skipUserBubble) {
      const userMsg: ChatMessage = {
        id: `msg-u-${Date.now()}`,
        role: 'user',
        content: text,
        timestamp: nowStr,
        status: 'sent',
      };
      setMessages((prev) => [...prev, userMsg]);
    }
    if (!promptOverride) setInput('');
    setIsLoading(true);

    try {
      const historyTurns = messages
        .filter((m) => m.status !== 'error')
        .map((m) => ({ role: m.role, content: m.content }));

      const response = await queryCampusAssistant(text, {
        student: settings,
        history: historyTurns,
        events,
        tasks,
        notices,
        articles,
      });

      const assistantMsg: ChatMessage = {
        ...response,
        id: `msg-a-${Date.now()}`,
        timestamp: new Intl.DateTimeFormat('en-US', {
          hour: 'numeric',
          minute: '2-digit',
        }).format(new Date()),
      };

      setMessages((prev) => [...prev, assistantMsg]);
      logActivity({
        title: 'Queried AI Assistant',
        detail: text.slice(0, 72),
        type: 'assistant',
        route: '/assistant',
      });
    } catch {
      const errMsg: ChatMessage = {
        id: `msg-e-${Date.now()}`,
        role: 'assistant',
        content: text,
        timestamp: nowStr,
        status: 'error',
        errorMessage: 'Unable to complete your question right now. Please try again.',
      };
      setMessages((prev) => [...prev, errMsg]);
      toast.error('Could not process your question');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (pendingPrompt) {
      const prompt = pendingPrompt;
      setPendingPrompt(null);
      void sendMessage(prompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleRetry = (failedMsg: ChatMessage) => {
    setMessages((prev) => prev.filter((m) => m.id !== failedMsg.id));
    void sendMessage(failedMsg.content, true);
  };

  const handleCopy = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      toast.success('Copied to clipboard');
    } catch {
      toast.error('Clipboard unavailable');
    }
  };

  const openNoticeFromRef = (fileName: string) => {
    const found = notices.find((n) => n.fileName === fileName);
    if (found) {
      setSelectedNoticeId(found.id);
      navigate('/notices');
    } else {
      navigate('/knowledge');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="grid grid-cols-1 gap-5 xl:grid-cols-12"
    >
      {/* Main Conversational Surface */}
      <div className="cp-card flex h-[calc(100vh-7.5rem)] min-h-[540px] flex-col overflow-hidden rounded-[10px] xl:col-span-8">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0B0C0E] px-4 py-2.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-md border border-[#7170FF]/30 bg-[#7170FF]/12 text-[#A8A9FF]">
              <Sparkles className="h-3.5 w-3.5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-[13.5px] font-medium text-[#F7F8F8]">CampusPulse Assistant</h2>
                <Badge variant="default">Grounded</Badge>
              </div>
              <p className="text-[11px] text-[#62666D]">
                Every answer cites indexed circulars, schedules, and knowledge guides.
              </p>
            </div>
          </div>

          {messages.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setMessages([]);
                toast.info('Cleared conversation');
              }}
              className="gap-1.5 text-[12px] text-[#8A8F98] hover:text-[#F87171]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Clear</span>
            </Button>
          )}
        </div>

        {/* Feed / Empty State */}
        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 space-y-5">
          {messages.length === 0 && !isLoading ? (
            <div className="mx-auto flex h-full max-w-xl flex-col items-center justify-center text-center py-6">
              <BrandLogoMark size="lg" />
              <h3 className="mt-4 text-[18px] font-medium tracking-[-0.02em] text-[#F7F8F8]">
                Ask about your campus workspace
              </h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#8A8F98]">
                Query exam schedules, registration requirements, campus events, and upcoming
                deadlines with verified document citations.
              </p>

              <div className="mt-6 grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
                {SUGGESTED_ASSISTANT_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void sendMessage(q)}
                    className="group flex items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-[#0B0C0E] px-3 py-2.5 text-left text-[12.5px] font-medium text-[#D0D6E0] transition-colors hover:border-white/[0.16] hover:bg-[#141517] hover:text-[#F7F8F8] cursor-pointer"
                  >
                    <span>{q}</span>
                    <Send className="h-3 w-3 shrink-0 text-[#62666D] transition-colors group-hover:text-[#7170FF]" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    'flex w-full',
                    msg.role === 'user' ? 'justify-end' : 'justify-start'
                  )}
                >
                  {msg.role === 'user' ? (
                    <div className="max-w-[85%] sm:max-w-[75%] rounded-xl rounded-tr-xs border border-[#7170FF]/35 bg-[#5E6AD2] px-3.5 py-2.5 text-[13.5px] text-[#F7F8F8]">
                      <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                      <p className="mt-1 text-right font-mono text-[10px] text-white/70">
                        {msg.timestamp}
                      </p>
                    </div>
                  ) : msg.status === 'error' ? (
                    <div className="w-full max-w-[90%] rounded-[10px] border border-[#E5484D]/30 bg-[#E5484D]/10 p-4">
                      <div className="flex items-start gap-2.5">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F87171]" />
                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] font-medium text-[#F7F8F8]">
                            Could not process request
                          </p>
                          <p className="mt-1 text-[12px] text-[#8A8F98]">{msg.errorMessage}</p>
                          <div className="mt-3">
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => handleRetry(msg)}
                              className="gap-1.5"
                            >
                              <RefreshCw className="h-3.5 w-3.5" />
                              Retry
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="w-full max-w-[92%] space-y-3 rounded-[10px] border border-white/[0.08] bg-[#0B0C0E] p-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Sparkles className="h-3.5 w-3.5 text-[#7170FF]" />
                          <span className="text-[12px] font-medium text-[#F7F8F8]">
                            CampusPulse AI
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[10.5px] text-[#62666D]">
                            {msg.timestamp}
                          </span>
                          <button
                            type="button"
                            onClick={() => void handleCopy(msg.content)}
                            className="rounded p-1 text-[#62666D] hover:bg-white/[0.06] hover:text-[#F7F8F8] cursor-pointer"
                            aria-label="Copy response"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <FormattedMessageContent text={msg.content} />

                      {settings.assistantPrefs.showCitationsByDefault &&
                        msg.citations &&
                        msg.citations.length > 0 && (
                          <div className="border-t border-white/[0.07] pt-3">
                            <p className="mb-2 flex items-center gap-1.5 text-[11px] font-medium text-[#8A8F98]">
                              <ShieldCheck className="h-3.5 w-3.5 text-[#4ADE80]" />
                              Source Citations ({msg.citations.length})
                            </p>
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                              {msg.citations.map((cit, idx) => (
                                <button
                                  key={cit.id}
                                  type="button"
                                  onClick={() => setActiveCitation(cit)}
                                  className="rounded-lg border border-white/[0.08] bg-[#0F1011] p-2.5 text-left transition-colors hover:border-white/[0.16] hover:bg-[#141517] cursor-pointer"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="font-mono text-[10.5px] text-[#A8A9FF] truncate">
                                      [{idx + 1}] {cit.documentCode}
                                    </span>
                                    <span className="font-mono text-[10px] text-[#62666D] shrink-0">
                                      p.{cit.pageNumber}
                                    </span>
                                  </div>
                                  <p className="mt-1 text-[11.5px] font-medium text-[#D0D6E0] truncate">
                                    {cit.section}
                                  </p>
                                  <p className="mt-0.5 text-[11px] text-[#8A8F98] line-clamp-2">
                                    “{cit.excerpt}”
                                  </p>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                      {msg.documentRefs && msg.documentRefs.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                          <span className="text-[11px] text-[#62666D]">Documents:</span>
                          {msg.documentRefs.map((ref) => (
                            <button
                              key={`${ref.code}-${ref.title}`}
                              type="button"
                              onClick={() => openNoticeFromRef(ref.title)}
                              className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#0F1011] px-2 py-0.5 text-[11px] text-[#8A8F98] hover:border-white/[0.16] hover:text-[#F7F8F8] cursor-pointer"
                            >
                              <FileText className="h-3 w-3 text-[#7170FF]" />
                              <span className="truncate max-w-[200px]">{ref.title}</span>
                              <span className="font-mono text-[10px] text-[#62666D]">
                                {ref.pages}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="inline-flex items-center gap-3 rounded-lg border border-white/[0.08] bg-[#0B0C0E] px-3.5 py-2.5">
                    <div className="flex items-center gap-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#7170FF] animate-bounce [animation-delay:-0.25s]" />
                      <span className="h-1.5 w-1.5 rounded-full bg-[#A8A9FF] animate-bounce [animation-delay:-0.12s]" />
                      <span className="h-1.5 w-1.5 rounded-full bg-[#7170FF] animate-bounce" />
                    </div>
                    <span className="text-[12px] text-[#8A8F98]">
                      Checking indexed campus documents…
                    </span>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </>
          )}
        </div>

        {messages.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto border-t border-white/[0.06] bg-[#0B0C0E] px-4 py-2">
            {SUGGESTED_ASSISTANT_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={isLoading}
                onClick={() => void sendMessage(q)}
                className="shrink-0 rounded-md border border-white/[0.08] bg-[#0F1011] px-2 py-0.5 text-[11px] text-[#8A8F98] transition-colors hover:border-white/[0.16] hover:text-[#F7F8F8] disabled:opacity-50 cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage();
          }}
          className="border-t border-white/[0.08] bg-[#0B0C0E] p-3"
        >
          <div className="flex items-end gap-2 rounded-lg border border-white/[0.1] bg-[#0F1011] p-1.5 focus-within:border-[#7170FF]/55">
            <textarea
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void sendMessage();
                }
              }}
              placeholder="Ask about exams, registration documents, library hours, or pending deadlines…"
              className="max-h-28 min-h-[34px] flex-1 resize-none bg-transparent px-2 py-1 text-[13px] text-[#F7F8F8] placeholder:text-[#62666D] focus:outline-none"
            />
            <Button
              type="submit"
              variant="accent"
              size="sm"
              disabled={!input.trim() || isLoading}
              className="shrink-0 gap-1.5"
            >
              <span>Send</span>
              <Send className="h-3 w-3" />
            </Button>
          </div>
        </form>
      </div>

      {/* Linear-style Properties & Sources Rail */}
      <div className="space-y-4 xl:col-span-4">
        <div className="cp-card overflow-hidden rounded-[10px]">
          <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-2.5">
            <h3 className="text-[12.5px] font-medium text-[#F7F8F8]">Indexed Sources</h3>
            <span className="font-mono text-[11px] text-[#62666D]">
              {notices.filter((n) => n.status === 'processed').length + articles.length} docs
            </span>
          </div>

          <div className="divide-y divide-white/[0.06]">
            {notices
              .filter((n) => n.status === 'processed')
              .slice(0, 4)
              .map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => {
                    setSelectedNoticeId(doc.id);
                    navigate('/notices');
                  }}
                  className="flex w-full items-start gap-2.5 px-4 py-2.5 text-left transition-colors hover:bg-[#141517] cursor-pointer"
                >
                  <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7170FF]" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-medium text-[#D0D6E0]">
                      {doc.extracted?.noticeTitle ?? doc.fileName}
                    </p>
                    <p className="mt-0.5 font-mono text-[10.5px] text-[#62666D]">
                      {doc.extracted?.referenceNumber} · {doc.pageCount}p
                    </p>
                  </div>
                </button>
              ))}
          </div>

          <div className="flex gap-2 border-t border-white/[0.06] bg-[#0B0C0E] p-3">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate('/notices')}
              className="flex-1 text-[12px]"
            >
              Upload Notice
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/knowledge')}
              className="flex-1 gap-1.5 text-[12px]"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Knowledge
            </Button>
          </div>
        </div>

        <div className="cp-card rounded-[10px] p-4 space-y-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 text-[#4ADE80]" />
            <h3 className="text-[12.5px] font-medium text-[#F7F8F8]">Source Grounding</h3>
          </div>
          <ul className="space-y-1.5 text-[12px] text-[#8A8F98] leading-relaxed">
            <li>• Claims reference a circular code and page number.</li>
            <li>• Unverified questions return an explicit refusal instead of guessing.</li>
            <li>• Upload new circulars in Notice Intelligence to expand coverage.</li>
          </ul>
        </div>
      </div>

      {/* Citation Modal */}
      <Dialog open={!!activeCitation} onOpenChange={(o) => !o && setActiveCitation(null)}>
        <DialogContent>
          {activeCitation && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2">
                  <Badge variant="default" className="font-mono">
                    {activeCitation.documentCode}
                  </Badge>
                  <Badge variant="neutral">Page {activeCitation.pageNumber}</Badge>
                </div>
                <DialogTitle className="pt-1">{activeCitation.section}</DialogTitle>
                <DialogDescription>{activeCitation.documentTitle}</DialogDescription>
              </DialogHeader>
              <div className="rounded-lg border border-white/[0.08] bg-[#0B0C0E] p-3.5 text-[13px] leading-relaxed text-[#D0D6E0]">
                “{activeCitation.excerpt}”
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="secondary" size="sm" onClick={() => setActiveCitation(null)}>
                  Close
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    const target = activeCitation.documentTitle;
                    setActiveCitation(null);
                    openNoticeFromRef(target);
                  }}
                >
                  Open Document
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
