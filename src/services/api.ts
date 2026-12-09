import type {
  CampusEvent,
  CampusTask,
  ChatMessage,
  ExtractedNoticeIntelligence,
  KnowledgeArticle,
  UploadedNoticeDocument,
  UserSettings,
} from '@/types/campus';

export interface AssistantQueryContext {
  student: UserSettings;
  history: Pick<ChatMessage, 'role' | 'content'>[];
  events: CampusEvent[];
  tasks: CampusTask[];
  notices: UploadedNoticeDocument[];
  articles: KnowledgeArticle[];
}

export interface NoticeExtractionResult {
  pageCount: number;
  rawTextPreview: string;
  extracted: ExtractedNoticeIntelligence;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read uploaded file'));
    reader.readAsDataURL(file);
  });
}

export async function queryCampusAssistant(
  question: string,
  ctx: AssistantQueryContext
): Promise<Omit<ChatMessage, 'id' | 'timestamp'>> {
  const response = await fetch('/api/assistant', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      question,
      history: ctx.history.slice(-6),
      context: {
        today: '2026-12-09',
        student: {
          name: ctx.student.studentName,
          id: ctx.student.studentId,
          department: ctx.student.department,
          semester: ctx.student.semester,
        },
        events: ctx.events.map((e) => ({
          code: e.code,
          title: e.title,
          date: e.date,
          time: e.time,
          location: e.location,
          category: e.category,
          organizer: e.organizer,
          description: e.description,
          sourceRef: e.sourceRef,
        })),
        tasks: ctx.tasks.map((t) => ({
          code: t.code,
          title: t.title,
          dueDate: t.dueDate,
          category: t.category,
          priority: t.priority,
          completed: t.completed,
          courseOrDept: t.courseOrDept,
          notes: t.notes,
          sourceRef: t.sourceRef,
        })),
        notices: ctx.notices
          .filter((n) => n.status === 'processed')
          .map((n) => ({
            fileName: n.fileName,
            pageCount: n.pageCount,
            title: n.extracted?.noticeTitle,
            ref: n.extracted?.referenceNumber,
            department: n.extracted?.issuingDepartment,
            summary: n.extracted?.summary,
            importantDates: n.extracted?.importantDates,
            deadlines: n.extracted?.submissionDeadlines,
            eligibility: n.extracted?.eligibilityCriteria,
            excerptText: n.rawTextPreview.slice(0, 2200),
          })),
        articles: ctx.articles.map((a) => ({
          title: a.title,
          code: a.documentCode,
          category: a.category,
          department: a.department,
          sourceDocument: a.sourceDocument,
          pageReference: a.pageReference,
          content: a.content,
        })),
      },
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error || 'Unable to reach AI assistant.');
  }

  return {
    role: 'assistant',
    content: data.answer,
    citations: Array.isArray(data.citations) ? data.citations : [],
    documentRefs: Array.isArray(data.documentRefs) ? data.documentRefs : [],
    status: 'sent',
  };
}

export async function processNoticeDocument(
  file: File,
  rawText: string
): Promise<NoticeExtractionResult> {
  const isPdf = file.name.toLowerCase().endsWith('.pdf');
  const payload: Record<string, unknown> = {
    fileName: file.name,
    fileType: isPdf ? 'pdf' : 'txt',
  };

  if (isPdf) {
    payload.base64Pdf = await fileToBase64(file);
  } else {
    payload.text = rawText;
  }

  const response = await fetch('/api/extract-notice', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error || 'Document extraction failed.');
  }

  return {
    pageCount: data.pageCount ?? 1,
    rawTextPreview: data.rawTextPreview ?? rawText,
    extracted: data.extracted,
  };
}
