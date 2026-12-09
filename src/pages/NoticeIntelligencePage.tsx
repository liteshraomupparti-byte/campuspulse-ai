import React, { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  BookmarkCheck,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Eye,
  FileSearch,
  FileText,
  Loader2,
  Megaphone,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { useCampus } from '@/context/CampusContext';
import { cn, formatFileSize } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PriorityIcon } from '@/components/ui/priority-icon';

const SAMPLE_TXT_CONTENT = `DEAN OF RESEARCH & INNOVATION — CAMPUS CIRCULAR
Ref: RND/CIR/2026-304 | Date: December 9, 2026

Title: Spring 2027 Undergraduate Research Fellowship & Lab Grant Call

Announcements:
- Applications are now open for the Spring 2027 Undergraduate Research Fellowship across AI Systems, Cybersecurity, and Robotics labs.
- Selected fellows receive a monthly stipend of INR 12,000 and priority GPU cluster allocation.
- Faculty mentor pairing sessions will be held at the Research Commons on December 16, 2026.

Important Dates:
- Faculty Mentor Open House: December 16, 2026 at 04:00 PM (Research Commons)
- Fellowship Proposal Submission Deadline: December 20, 2026 before 11:59 PM
- Shortlisted Interview Notifications: December 24, 2026

Required Student Actions:
- Submit a 2-page research proposal PDF and academic transcript on the Research Portal before December 20, 2026.
- Complete faculty endorsement form and attend the mandatory mentor open house.

Eligibility Criteria:
- Open to full-time Semester 4 to Semester 7 undergraduate students with minimum CGPA 7.5.
- Required minimum 80% attendance in prior semester core courses.`;

export function NoticeIntelligencePage() {
  const navigate = useNavigate();
  const {
    notices,
    selectedNoticeId,
    setSelectedNoticeId,
    uploadAndProcessFiles,
    deleteNotice,
    toggleNoticeActionStep,
    addTask,
    setPendingPrompt,
  } = useCampus();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [addedDeadlines, setAddedDeadlines] = useState<Record<string, boolean>>({});

  const selectedNotice = useMemo(
    () => notices.find((n) => n.id === selectedNoticeId) ?? notices[0] ?? null,
    [notices, selectedNoticeId]
  );

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      void uploadAndProcessFiles(e.dataTransfer.files);
    }
  };

  const handleLoadSampleTxt = () => {
    const file = new File(
      [SAMPLE_TXT_CONTENT],
      'Spring_2027_Research_Fellowship_RND304.txt',
      { type: 'text/plain' }
    );
    void uploadAndProcessFiles([file]);
  };

  const statusBadge = (status: 'queued' | 'processing' | 'processed' | 'error') => {
    if (status === 'processed') return <Badge variant="success">Processed</Badge>;
    if (status === 'processing')
      return (
        <Badge variant="default" className="gap-1">
          <Loader2 className="h-3 w-3 animate-spin" />
          Extracting
        </Badge>
      );
    if (status === 'error') return <Badge variant="danger">Error</Badge>;
    return <Badge variant="neutral">Queued</Badge>;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-5"
    >
      {/* Crisp Linear Upload Strip */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={cn(
          'cp-card rounded-[10px] border-dashed p-4 sm:p-5 transition-colors',
          isDragging
            ? 'border-[#7170FF] bg-[#7170FF]/10'
            : 'border-white/[0.14] hover:border-white/[0.24]'
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.txt,application/pdf,text/plain"
          multiple
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              void uploadAndProcessFiles(e.target.files);
              e.target.value = '';
            }
          }}
          className="hidden"
        />

        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.1] bg-[#141517] text-[#7170FF]">
              <UploadCloud className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-[14px] font-medium text-[#F7F8F8]">
                Upload campus circulars to extract structured intelligence
              </h2>
              <p className="mt-0.5 text-[12px] text-[#8A8F98]">
                Drag and drop <span className="font-mono text-[#D0D6E0]">.pdf</span> or{' '}
                <span className="font-mono text-[#D0D6E0]">.txt</span> files to extract dates,
                deadlines, eligibility rules, and student actions.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button size="sm" onClick={() => fileInputRef.current?.click()} className="gap-1.5">
              <UploadCloud className="h-3.5 w-3.5" />
              Select PDF / TXT
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleLoadSampleTxt}
              className="gap-1.5"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#7170FF]" />
              Try Sample Circular
            </Button>
          </div>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Document Queue */}
        <div className="cp-card overflow-hidden rounded-[10px] xl:col-span-4 h-fit">
          <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3">
            <h3 className="text-[13px] font-medium text-[#F7F8F8]">Documents</h3>
            <span className="font-mono text-[11px] text-[#62666D]">{notices.length}</span>
          </div>

          {notices.length === 0 ? (
            <div className="py-10 text-center px-4">
              <FileSearch className="mx-auto h-5 w-5 text-[#62666D]" />
              <p className="mt-2 text-[12.5px] font-medium text-[#D0D6E0]">No documents yet</p>
              <p className="mt-0.5 text-[11.5px] text-[#62666D]">
                Upload a PDF or TXT notice above to start extraction.
              </p>
            </div>
          ) : (
            <div className="p-3 space-y-2">
              {notices.map((doc) => {
                const isSelected = selectedNotice?.id === doc.id;
                return (
                  <div
                    key={doc.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedNoticeId(doc.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedNoticeId(doc.id);
                      }
                    }}
                    className={cn(
                      'group rounded-[10px] border border-l-[3px] p-3 transition-all duration-150 cursor-pointer',
                      isSelected
                        ? 'border-white/[0.16] border-l-[#8B5CF6] bg-[#16181E]'
                        : 'border-white/[0.07] border-l-transparent bg-[#0B0C0E] hover:border-white/[0.14] hover:border-l-[#8B5CF6]/60 hover:bg-[#13151B]'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <FileText
                          className={cn(
                            'mt-0.5 h-3.5 w-3.5 shrink-0',
                            isSelected ? 'text-[#A78BFA]' : 'text-[#687076]'
                          )}
                        />
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-medium text-[#ECEEEF]">
                            {doc.extracted?.noticeTitle ?? doc.fileName}
                          </p>
                          <p className="mt-0.5 truncate font-mono text-[10.5px] text-[#687076]">
                            {doc.fileName}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteNotice(doc.id);
                        }}
                        className="rounded-md p-1 text-[#687076] opacity-60 transition-colors hover:bg-[#E5484D]/15 hover:text-[#F87171] hover:opacity-100 cursor-pointer shrink-0"
                        aria-label={`Delete ${doc.fileName}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-2">
                      <div className="flex items-center gap-1.5">
                        {statusBadge(doc.status)}
                        <span className="rounded bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] uppercase text-[#9BA1A6]">
                          {doc.fileType}
                        </span>
                      </div>
                      <span className="font-mono text-[10.5px] text-[#687076]">
                        {formatFileSize(doc.fileSizeBytes)} · {doc.pageCount}p
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Intelligence Detail & Preview */}
        <div className="xl:col-span-8">
          {!selectedNotice ? (
            <div className="cp-card rounded-[10px] p-10 text-center">
              <FileSearch className="mx-auto h-7 w-7 text-[#62666D]" />
              <p className="mt-3 text-[13.5px] font-medium text-[#D0D6E0]">
                Select or upload a circular
              </p>
            </div>
          ) : selectedNotice.status === 'processing' ? (
            <div className="cp-card rounded-[10px] p-12 text-center space-y-3">
              <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#7170FF]" />
              <div>
                <p className="text-[13.5px] font-medium text-[#F7F8F8]">
                  Analyzing {selectedNotice.fileName}
                </p>
                <p className="mt-1 text-[12px] text-[#8A8F98]">
                  Extracting announcements, dates, submission deadlines, eligibility, and citations…
                </p>
              </div>
            </div>
          ) : selectedNotice.status === 'error' ? (
            <div className="cp-card rounded-[10px] border-[#E5484D]/30 bg-[#E5484D]/8 p-8 text-center space-y-2">
              <AlertTriangle className="mx-auto h-6 w-6 text-[#F87171]" />
              <p className="text-[13.5px] font-medium text-[#F7F8F8]">Processing failed</p>
              <p className="text-[12px] text-[#8A8F98]">{selectedNotice.errorMessage}</p>
            </div>
          ) : (
            <div className="cp-card overflow-hidden rounded-[10px]">
              {/* Document Properties Header */}
              <div className="border-b border-white/[0.08] bg-[#0B0C0E] p-4 sm:p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="default" className="font-mono">
                        {selectedNotice.extracted?.referenceNumber}
                      </Badge>
                      <span className="text-[11.5px] text-[#8A8F98]">
                        {selectedNotice.extracted?.issuingDepartment}
                      </span>
                      <span className="text-[#62666D]">·</span>
                      <span className="font-mono text-[11px] text-[#62666D]">
                        {selectedNotice.extracted?.publishedDate}
                      </span>
                    </div>
                    <h3 className="text-[16px] sm:text-[17px] font-medium tracking-[-0.02em] text-[#F7F8F8]">
                      {selectedNotice.extracted?.noticeTitle}
                    </h3>
                    <p className="text-[12.5px] leading-relaxed text-[#8A8F98]">
                      {selectedNotice.extracted?.summary}
                    </p>
                  </div>

                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setPendingPrompt(
                        `Summarize key deadlines and requirements from "${selectedNotice.extracted?.noticeTitle ?? selectedNotice.fileName}"`
                      );
                      navigate('/assistant');
                    }}
                    className="gap-1.5 shrink-0"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#7170FF]" />
                    Ask AI
                  </Button>
                </div>
              </div>

              <div className="p-4 sm:p-5">
                <Tabs defaultValue="extracted">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                    <TabsList>
                      <TabsTrigger value="extracted" className="gap-1.5">
                        <FileSearch className="h-3.5 w-3.5" />
                        Extracted Intelligence
                      </TabsTrigger>
                      <TabsTrigger value="preview" className="gap-1.5">
                        <Eye className="h-3.5 w-3.5" />
                        Document Preview
                      </TabsTrigger>
                    </TabsList>

                    {selectedNotice.extracted && (
                      <span className="font-mono text-[11px] text-[#62666D]">
                        Match score{' '}
                        <span className="text-[#4ADE80]">
                          {Math.round(selectedNotice.extracted.extractionConfidence * 100)}%
                        </span>
                      </span>
                    )}
                  </div>

                  <TabsContent value="extracted" className="space-y-4">
                    {selectedNotice.extracted && (
                      <>
                        {/* Important Announcements */}
                        <div className="rounded-lg border border-white/[0.08] bg-[#0B0C0E] p-4">
                          <h4 className="flex items-center gap-2 text-[11.5px] font-medium text-[#8A8F98]">
                            <Megaphone className="h-3.5 w-3.5 text-[#7170FF]" />
                            Important Announcements
                          </h4>
                          <ul className="mt-2.5 space-y-2 text-[13px] text-[#D0D6E0]">
                            {selectedNotice.extracted.importantAnnouncements.map((item, idx) => (
                              <li key={idx} className="flex items-start gap-2.5">
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#7170FF]" />
                                <span className="leading-relaxed">{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Dates & Submission Deadlines */}
                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                          <div className="rounded-lg border border-white/[0.08] bg-[#0B0C0E] overflow-hidden">
                            <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-2.5 text-[11.5px] font-medium text-[#8A8F98]">
                              <Calendar className="h-3.5 w-3.5 text-[#A8A9FF]" />
                              Important Dates
                            </div>
                            <div className="divide-y divide-white/[0.06]">
                              {selectedNotice.extracted.importantDates.map((d, idx) => (
                                <div key={idx} className="px-4 py-2.5">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-[12.5px] font-medium text-[#F7F8F8]">
                                      {d.label}
                                    </span>
                                    <span className="font-mono text-[11px] text-[#A8A9FF] shrink-0">
                                      {d.date}
                                    </span>
                                  </div>
                                  <p className="mt-0.5 text-[11.5px] text-[#8A8F98]">{d.detail}</p>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="rounded-lg border border-white/[0.08] bg-[#0B0C0E] overflow-hidden">
                            <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-2.5 text-[11.5px] font-medium text-[#8A8F98]">
                              <Clock className="h-3.5 w-3.5 text-[#F2994A]" />
                              Submission Deadlines
                            </div>
                            <div className="divide-y divide-white/[0.06]">
                              {selectedNotice.extracted.submissionDeadlines.map((dl, idx) => {
                                const key = `${selectedNotice.id}-${idx}`;
                                const isAdded = Boolean(addedDeadlines[key]);
                                return (
                                  <div key={idx} className="px-4 py-2.5 space-y-1.5">
                                    <div className="flex items-start justify-between gap-2">
                                      <span className="flex items-center gap-2 text-[12.5px] font-medium text-[#F7F8F8]">
                                        <PriorityIcon priority={dl.priority} />
                                        {dl.task}
                                      </span>
                                    </div>
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <span className="font-mono text-[11px] text-[#F2994A]">
                                        Due {dl.deadline}
                                      </span>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        disabled={isAdded}
                                        onClick={() => {
                                          addTask({
                                            title: dl.task,
                                            dueDate: /^\d{4}-\d{2}-\d{2}$/.test(dl.deadline)
                                              ? dl.deadline
                                              : '2026-12-20',
                                            category: 'Academic',
                                            priority: dl.priority,
                                            courseOrDept:
                                              selectedNotice.extracted?.issuingDepartment ??
                                              'Campus Notice',
                                            notes: `Channel: ${dl.submissionChannel}`,
                                            sourceRef: selectedNotice.extracted?.referenceNumber,
                                          });
                                          setAddedDeadlines((prev) => ({ ...prev, [key]: true }));
                                        }}
                                        className="h-6.5 px-2 text-[11px]"
                                      >
                                        {isAdded ? (
                                          <>
                                            <CheckCircle2 className="h-3 w-3 text-[#4ADE80]" />
                                            <span className="text-[#4ADE80]">Added</span>
                                          </>
                                        ) : (
                                          <>
                                            <Plus className="h-3 w-3" />
                                            Add Deadline
                                          </>
                                        )}
                                      </Button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>

                        {/* Required Student Actions & Eligibility */}
                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                          <div className="rounded-lg border border-white/[0.08] bg-[#0B0C0E] overflow-hidden">
                            <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-2.5 text-[11.5px] font-medium text-[#8A8F98]">
                              <BookmarkCheck className="h-3.5 w-3.5 text-[#4ADE80]" />
                              Required Student Actions
                            </div>
                            <div className="divide-y divide-white/[0.06]">
                              {selectedNotice.extracted.requiredStudentActions.map((act, idx) => (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() => toggleNoticeActionStep(selectedNotice.id, idx)}
                                  className="flex w-full items-start gap-2.5 px-4 py-2.5 text-left transition-colors hover:bg-[#141517] cursor-pointer"
                                >
                                  {act.completed ? (
                                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4ADE80]" />
                                  ) : (
                                    <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#62666D]" />
                                  )}
                                  <div className="min-w-0 flex-1">
                                    <p
                                      className={cn(
                                        'text-[12.5px] leading-snug',
                                        act.completed
                                          ? 'line-through text-[#62666D]'
                                          : 'text-[#D0D6E0]'
                                      )}
                                    >
                                      {act.step}
                                    </p>
                                    <span className="text-[10.5px] text-[#62666D]">
                                      {act.owner}
                                    </span>
                                  </div>
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="rounded-lg border border-white/[0.08] bg-[#0B0C0E] overflow-hidden">
                            <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-2.5 text-[11.5px] font-medium text-[#8A8F98]">
                              <ShieldCheck className="h-3.5 w-3.5 text-[#7170FF]" />
                              Eligibility Criteria
                            </div>
                            <ul className="divide-y divide-white/[0.06] text-[12.5px] text-[#D0D6E0]">
                              {selectedNotice.extracted.eligibilityCriteria.map((rule, idx) => (
                                <li key={idx} className="flex items-start gap-2.5 px-4 py-2.5">
                                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#62666D]" />
                                  <span className="leading-relaxed">{rule}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        {/* Source Page References */}
                        <div className="rounded-lg border border-white/[0.08] bg-[#0B0C0E] p-4">
                          <h4 className="flex items-center gap-2 text-[11.5px] font-medium text-[#8A8F98]">
                            <FileText className="h-3.5 w-3.5 text-[#7170FF]" />
                            Source Page References
                          </h4>
                          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {selectedNotice.extracted.sourcePageReferences.map((ref, idx) => (
                              <div
                                key={idx}
                                className="rounded-md border border-white/[0.07] bg-[#0F1011] p-2.5"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[12px] font-medium text-[#D0D6E0] truncate">
                                    {ref.section}
                                  </span>
                                  <span className="font-mono text-[10.5px] text-[#62666D] shrink-0">
                                    p.{ref.page}
                                  </span>
                                </div>
                                <p className="mt-1 text-[11.5px] text-[#8A8F98] leading-relaxed">
                                  “{ref.snippet}”
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </>
                    )}
                  </TabsContent>

                  <TabsContent value="preview">
                    {selectedNotice.fileType === 'pdf' && selectedNotice.objectUrl ? (
                      <div className="overflow-hidden rounded-lg border border-white/[0.1] bg-[#0B0C0E]">
                        <div className="flex items-center justify-between border-b border-white/[0.08] px-3.5 py-2 text-[11.5px] text-[#8A8F98]">
                          <span className="font-mono truncate">{selectedNotice.fileName}</span>
                          <Badge variant="neutral">PDF Preview</Badge>
                        </div>
                        <iframe
                          src={selectedNotice.objectUrl}
                          title={selectedNotice.fileName}
                          className="h-[520px] w-full bg-white"
                        />
                      </div>
                    ) : (
                      <div className="overflow-hidden rounded-lg border border-white/[0.1] bg-[#0B0C0E]">
                        <div className="flex items-center justify-between border-b border-white/[0.08] px-3.5 py-2 text-[11.5px] text-[#8A8F98]">
                          <span className="font-mono truncate">{selectedNotice.fileName}</span>
                          <Badge variant="neutral">Document Text</Badge>
                        </div>
                        <pre className="max-h-[520px] overflow-auto whitespace-pre-wrap p-4 font-mono text-[12px] leading-relaxed text-[#D0D6E0]">
                          {selectedNotice.rawTextPreview}
                        </pre>
                      </div>
                    )}
                  </TabsContent>
                </Tabs>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
