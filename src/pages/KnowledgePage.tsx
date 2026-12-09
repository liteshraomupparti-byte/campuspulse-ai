import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Bookmark,
  BookOpen,
  Building2,
  Copy,
  FileText,
  Search,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useCampus } from '@/context/CampusContext';
import type { KnowledgeCategory } from '@/types/campus';
import { cn, formatFullDate } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const KB_CATEGORIES: ('All' | KnowledgeCategory)[] = [
  'All',
  'Academic FAQs',
  'Campus Notices',
  'Administrative',
  'Examinations',
  'Hostel & Campus Life',
];

export function KnowledgePage() {
  const navigate = useNavigate();
  const { articles, toggleArticleBookmark, setPendingPrompt } = useCampus();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | KnowledgeCategory>('All');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [selectedId, setSelectedId] = useState<string>(articles[0]?.id ?? '');

  const q = query.trim().toLowerCase();

  const filteredArticles = useMemo(
    () =>
      articles.filter((a) => {
        if (category !== 'All' && a.category !== category) return false;
        if (bookmarkedOnly && !a.bookmarked) return false;
        if (
          q &&
          !a.title.toLowerCase().includes(q) &&
          !a.summary.toLowerCase().includes(q) &&
          !a.department.toLowerCase().includes(q) &&
          !a.documentCode.toLowerCase().includes(q) &&
          !a.tags.some((t) => t.toLowerCase().includes(q)) &&
          !a.content.some((c) => c.toLowerCase().includes(q))
        ) {
          return false;
        }
        return true;
      }),
    [articles, category, bookmarkedOnly, q]
  );

  const selectedArticle = useMemo(
    () => filteredArticles.find((a) => a.id === selectedId) ?? filteredArticles[0] ?? null,
    [filteredArticles, selectedId]
  );

  const copyReference = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Citation copied');
    } catch {
      toast.error('Clipboard unavailable');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-5"
    >
      {/* Search & Filter Toolbar */}
      <div className="cp-card rounded-[10px] p-3.5 space-y-3">
        <div className="flex flex-col gap-2.5 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-lg">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#62666D]" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search academic FAQs, circulars, policies, document codes, or tags…"
              className="pl-8.5 pr-8"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#62666D] hover:text-[#F7F8F8] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <Button
            size="sm"
            variant={bookmarkedOnly ? 'accent' : 'secondary'}
            onClick={() => setBookmarkedOnly((v) => !v)}
            className="gap-1.5 w-fit"
          >
            <Bookmark className="h-3.5 w-3.5" />
            Saved ({articles.filter((a) => a.bookmarked).length})
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {KB_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                'rounded-md border px-2.5 py-1 text-[11.5px] font-medium transition-all duration-150 cursor-pointer',
                category === cat
                  ? 'border-[#A78BFA]/60 bg-[#7C3AED] text-white shadow-[0_4px_14px_-4px_rgba(139,92,246,0.55)]'
                  : 'border-white/[0.08] bg-[#0B0C0E] text-[#9BA1A6] hover:border-[#A78BFA]/60 hover:bg-[#7C3AED] hover:text-white'
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Linear Documents Split View */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Document List */}
        <div className="cp-card overflow-hidden rounded-[10px] lg:col-span-5 h-fit">
          <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-2.5">
            <span className="text-[12.5px] font-medium text-[#F7F8F8]">Documents</span>
            <span className="font-mono text-[11px] text-[#62666D]">
              {filteredArticles.length}
            </span>
          </div>

          {filteredArticles.length === 0 ? (
            <div className="p-8 text-center">
              <BookOpen className="mx-auto h-6 w-6 text-[#62666D]" />
              <p className="mt-2.5 text-[13px] font-medium text-[#D0D6E0]">No matching guides</p>
              <Button
                variant="secondary"
                size="sm"
                className="mt-3"
                onClick={() => {
                  setQuery('');
                  setCategory('All');
                  setBookmarkedOnly(false);
                }}
              >
                Reset Filters
              </Button>
            </div>
          ) : (
            <div className="p-3 space-y-2">
              {filteredArticles.map((art) => {
                const isSelected = selectedArticle?.id === art.id;
                return (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => setSelectedId(art.id)}
                    className={cn(
                      'w-full rounded-[10px] border border-l-[3px] p-3.5 text-left transition-all duration-150 cursor-pointer',
                      isSelected
                        ? 'border-white/[0.16] border-l-[#8B5CF6] bg-[#16181E]'
                        : 'border-white/[0.07] border-l-transparent bg-[#0B0C0E] hover:border-white/[0.14] hover:border-l-[#8B5CF6]/60 hover:bg-[#13151B]'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="rounded bg-white/[0.04] border border-white/[0.07] px-1.5 py-0.5 font-mono text-[10.5px] text-[#C4B5FD]">
                          {art.documentCode}
                        </span>
                        <Badge variant="neutral">{art.category}</Badge>
                      </div>
                      {art.bookmarked && (
                        <Bookmark className="h-3.5 w-3.5 shrink-0 fill-[#A78BFA] text-[#A78BFA]" />
                      )}
                    </div>
                    <h3 className="mt-2 font-display text-[13.5px] font-semibold leading-snug text-[#ECEEEF]">
                      {art.title}
                    </h3>
                    <p className="mt-1 text-[12px] text-[#9BA1A6] line-clamp-2">{art.summary}</p>
                    <div className="mt-2.5 flex items-center justify-between border-t border-white/[0.06] pt-2 text-[11px] text-[#687076]">
                      <span className="truncate">{art.department}</span>
                      <span className="font-mono shrink-0">{art.pageReference}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Document Reader */}
        <div className="lg:col-span-7">
          {selectedArticle ? (
            <div className="cp-card sticky top-16 overflow-hidden rounded-[10px]">
              <div className="border-b border-white/[0.08] bg-[#0B0C0E] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="default" className="font-mono">
                      {selectedArticle.documentCode}
                    </Badge>
                    <Badge variant="neutral">{selectedArticle.category}</Badge>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => toggleArticleBookmark(selectedArticle.id)}
                      className="gap-1.5"
                    >
                      <Bookmark
                        className={cn(
                          'h-3.5 w-3.5',
                          selectedArticle.bookmarked && 'fill-[#7170FF] text-[#7170FF]'
                        )}
                      />
                      {selectedArticle.bookmarked ? 'Saved' : 'Save'}
                    </Button>
                    <Button
                      variant="accent"
                      size="sm"
                      onClick={() => {
                        setPendingPrompt(`Explain "${selectedArticle.title}" and key rules.`);
                        navigate('/assistant');
                      }}
                      className="gap-1.5"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Ask AI
                    </Button>
                  </div>
                </div>

                <h2 className="mt-3 text-[18px] font-medium tracking-[-0.02em] text-[#F7F8F8]">
                  {selectedArticle.title}
                </h2>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[#8A8F98]">
                  {selectedArticle.summary}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-4 text-[11.5px] text-[#62666D]">
                  <span className="flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5" />
                    {selectedArticle.department}
                  </span>
                  <span className="font-mono">
                    Updated {formatFullDate(selectedArticle.lastUpdated)}
                  </span>
                </div>
              </div>

              <div className="p-5 space-y-5">
                <div className="space-y-2.5">
                  <h3 className="text-[11.5px] font-medium text-[#8A8F98]">Policy Details</h3>
                  <div className="divide-y divide-white/[0.06] rounded-lg border border-white/[0.08] bg-[#0B0C0E]">
                    {selectedArticle.content.map((para, idx) => (
                      <div key={idx} className="flex items-start gap-3 p-3.5">
                        <span className="font-mono text-[11px] text-[#62666D] mt-0.5">
                          0{idx + 1}
                        </span>
                        <p className="text-[13.5px] leading-relaxed text-[#D0D6E0]">{para}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5 text-[#62666D] mr-1" />
                  {selectedArticle.tags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setQuery(tag)}
                      className="rounded-md border border-white/[0.08] bg-[#0B0C0E] px-2 py-0.5 font-mono text-[11px] text-[#8A8F98] hover:border-white/[0.16] hover:text-[#F7F8F8] cursor-pointer"
                    >
                      #{tag}
                    </button>
                  ))}
                </div>

                <div className="flex flex-col gap-3 rounded-lg border border-white/[0.08] bg-[#0B0C0E] p-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#7170FF]" />
                    <div className="min-w-0">
                      <p className="text-[12px] font-medium text-[#F7F8F8]">Source Document</p>
                      <p className="mt-0.5 truncate font-mono text-[11px] text-[#8A8F98]">
                        {selectedArticle.sourceDocument} · {selectedArticle.pageReference}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      void copyReference(
                        `${selectedArticle.title} (${selectedArticle.documentCode}, ${selectedArticle.sourceDocument}, ${selectedArticle.pageReference})`
                      )
                    }
                    className="shrink-0 gap-1.5"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy Citation
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="cp-card rounded-[10px] p-10 text-center">
              <BookOpen className="mx-auto h-6 w-6 text-[#62666D]" />
              <p className="mt-2 text-[13px] text-[#8A8F98]">Select a document to read.</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
