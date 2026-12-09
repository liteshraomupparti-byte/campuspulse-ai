export type Priority = 'high' | 'medium' | 'low';

export type EventCategory =
  | 'Examination'
  | 'Academic'
  | 'Registration'
  | 'Campus Event'
  | 'Career'
  | 'Club';

export type NoticeStatus = 'queued' | 'processing' | 'processed' | 'error';

export type KnowledgeCategory =
  | 'Academic FAQs'
  | 'Campus Notices'
  | 'Administrative'
  | 'Examinations'
  | 'Hostel & Campus Life';

export interface SourceCitation {
  id: string;
  documentTitle: string;
  documentCode: string;
  section: string;
  pageNumber: number;
  excerpt: string;
  category: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  citations?: SourceCitation[];
  documentRefs?: { title: string; code: string; pages: string }[];
  status?: 'sent' | 'error';
  errorMessage?: string;
}

export interface ExtractedNoticeIntelligence {
  noticeTitle: string;
  issuingDepartment: string;
  referenceNumber: string;
  publishedDate: string;
  summary: string;
  importantAnnouncements: string[];
  importantDates: { label: string; date: string; detail: string }[];
  submissionDeadlines: {
    task: string;
    deadline: string;
    priority: Priority;
    submissionChannel: string;
  }[];
  requiredStudentActions: { step: string; owner: string; completed?: boolean }[];
  eligibilityCriteria: string[];
  sourcePageReferences: { page: number; section: string; snippet: string }[];
  extractionConfidence: number;
}

export interface UploadedNoticeDocument {
  id: string;
  fileName: string;
  fileType: 'pdf' | 'txt';
  fileSizeBytes: number;
  uploadedAt: string;
  status: NoticeStatus;
  pageCount: number;
  rawTextPreview: string;
  objectUrl?: string;
  extracted?: ExtractedNoticeIntelligence;
  errorMessage?: string;
}

export interface CampusEvent {
  id: string;
  code: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string;
  location: string;
  category: EventCategory;
  priority: Priority;
  organizer: string;
  description: string;
  rsvpStatus?: 'going' | 'interested' | 'none';
  sourceRef: string;
}

export interface CampusTask {
  id: string;
  code: string;
  title: string;
  dueDate: string; // YYYY-MM-DD
  category: EventCategory;
  priority: Priority;
  completed: boolean;
  courseOrDept: string;
  notes: string;
  sourceRef?: string;
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  category: KnowledgeCategory;
  department: string;
  documentCode: string;
  lastUpdated: string;
  summary: string;
  content: string[];
  tags: string[];
  sourceDocument: string;
  pageReference: string;
  bookmarked?: boolean;
}

export interface ActivityItem {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  type: 'notice' | 'assistant' | 'deadline' | 'event' | 'knowledge';
  route: string;
}

export interface UserSettings {
  studentName: string;
  studentId: string;
  department: string;
  semester: string;
  email: string;
  notifications: {
    deadlineAlerts: boolean;
    examUpdates: boolean;
    newNotices: boolean;
    dailyDigest: boolean;
  };
  assistantPrefs: {
    showCitationsByDefault: boolean;
    strictGroundedMode: boolean;
  };
  interfacePrefs: {
    compactDensity: boolean;
    reducedMotion: boolean;
  };
}
