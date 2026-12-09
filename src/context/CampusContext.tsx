import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  DEFAULT_USER_SETTINGS,
  INITIAL_ACTIVITY,
  INITIAL_EVENTS,
  INITIAL_KNOWLEDGE_ARTICLES,
  INITIAL_NOTICES,
  INITIAL_TASKS,
} from '@/data/mockCampusData';
import type {
  ActivityItem,
  CampusEvent,
  CampusTask,
  ChatMessage,
  KnowledgeArticle,
  UploadedNoticeDocument,
  UserSettings,
} from '@/types/campus';
import { processNoticeDocument } from '@/services/api';
import { toast } from 'sonner';

const STORAGE_KEYS = {
  TASKS: 'campuspulse_tasks_v3',
  SETTINGS: 'campuspulse_settings_v3',
  EVENTS: 'campuspulse_events_v3',
  BOOKMARKS: 'campuspulse_kb_bookmarks_v3',
};

interface CampusContextValue {
  settings: UserSettings;
  updateSettings: (updater: (prev: UserSettings) => UserSettings) => void;
  resetWorkspaceData: () => void;

  events: CampusEvent[];
  updateEventRsvp: (eventId: string, status: 'going' | 'interested' | 'none') => void;
  addEvent: (event: Omit<CampusEvent, 'id' | 'code'>) => void;

  tasks: CampusTask[];
  toggleTask: (taskId: string) => void;
  addTask: (task: Omit<CampusTask, 'id' | 'code' | 'completed'>) => void;
  deleteTask: (taskId: string) => void;

  notices: UploadedNoticeDocument[];
  selectedNoticeId: string;
  setSelectedNoticeId: (id: string) => void;
  uploadAndProcessFiles: (files: FileList | File[]) => Promise<void>;
  deleteNotice: (id: string) => void;
  toggleNoticeActionStep: (noticeId: string, stepIndex: number) => void;

  articles: KnowledgeArticle[];
  toggleArticleBookmark: (articleId: string) => void;

  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  pendingPrompt: string | null;
  setPendingPrompt: (prompt: string | null) => void;

  activities: ActivityItem[];
  logActivity: (item: Omit<ActivityItem, 'id' | 'timestamp'>) => void;
}

const CampusContext = createContext<CampusContextValue | null>(null);

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function CampusProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<UserSettings>(() =>
    loadFromStorage(STORAGE_KEYS.SETTINGS, DEFAULT_USER_SETTINGS)
  );
  const [tasks, setTasks] = useState<CampusTask[]>(() =>
    loadFromStorage(STORAGE_KEYS.TASKS, INITIAL_TASKS)
  );
  const [events, setEvents] = useState<CampusEvent[]>(() =>
    loadFromStorage(STORAGE_KEYS.EVENTS, INITIAL_EVENTS)
  );
  const [notices, setNotices] = useState<UploadedNoticeDocument[]>(INITIAL_NOTICES);
  const [selectedNoticeId, setSelectedNoticeId] = useState<string>(INITIAL_NOTICES[0].id);
  const [articles, setArticles] = useState<KnowledgeArticle[]>(() => {
    const savedBookmarks = loadFromStorage<Record<string, boolean>>(STORAGE_KEYS.BOOKMARKS, {});
    return INITIAL_KNOWLEDGE_ARTICLES.map((art) =>
      art.id in savedBookmarks ? { ...art, bookmarked: savedBookmarks[art.id] } : art
    );
  });
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const [activities, setActivities] = useState<ActivityItem[]>(INITIAL_ACTIVITY);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
    } catch {
      // ignore
    }
  }, [tasks]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(events));
    } catch {
      // ignore
    }
  }, [events]);

  useEffect(() => {
    try {
      const map: Record<string, boolean> = {};
      articles.forEach((a) => {
        map[a.id] = Boolean(a.bookmarked);
      });
      localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(map));
    } catch {
      // ignore
    }
  }, [articles]);

  const logActivity = useCallback((item: Omit<ActivityItem, 'id' | 'timestamp'>) => {
    setActivities((prev) => [
      {
        ...item,
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: 'Just now',
      },
      ...prev.slice(0, 14),
    ]);
  }, []);

  const updateSettings = useCallback((updater: (prev: UserSettings) => UserSettings) => {
    setSettings((prev) => updater(prev));
  }, []);

  const resetWorkspaceData = useCallback(() => {
    setTasks(INITIAL_TASKS);
    setEvents(INITIAL_EVENTS);
    setNotices(INITIAL_NOTICES);
    setSelectedNoticeId(INITIAL_NOTICES[0].id);
    setArticles(INITIAL_KNOWLEDGE_ARTICLES);
    setMessages([]);
    setActivities(INITIAL_ACTIVITY);
    setSettings(DEFAULT_USER_SETTINGS);
    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    toast.success('Workspace restored to default state');
  }, []);

  const toggleTask = useCallback(
    (taskId: string) => {
      setTasks((prev) =>
        prev.map((t) => {
          if (t.id !== taskId) return t;
          const next = !t.completed;
          toast.success(next ? `Completed ${t.code}` : `Reopened ${t.code}`);
          logActivity({
            title: next ? `Completed ${t.title}` : `Reopened ${t.title}`,
            detail: `${t.courseOrDept} · Due ${t.dueDate}`,
            type: 'deadline',
            route: '/events',
          });
          return { ...t, completed: next };
        })
      );
    },
    [logActivity]
  );

  const addTask = useCallback(
    (task: Omit<CampusTask, 'id' | 'code' | 'completed'>) => {
      const num = 107 + Math.floor(Math.random() * 80);
      const newTask: CampusTask = {
        ...task,
        id: `tsk-${Date.now()}`,
        code: `CMP-${num}`,
        completed: false,
      };
      setTasks((prev) => [newTask, ...prev]);
      toast.success(`Added ${newTask.code}: ${newTask.title}`);
      logActivity({
        title: `Created deadline ${newTask.code}`,
        detail: `${newTask.title} · Due ${newTask.dueDate}`,
        type: 'deadline',
        route: '/events',
      });
    },
    [logActivity]
  );

  const deleteTask = useCallback((taskId: string) => {
    setTasks((prev) => {
      const target = prev.find((t) => t.id === taskId);
      if (target) toast.info(`Removed ${target.code}`);
      return prev.filter((t) => t.id !== taskId);
    });
  }, []);

  const updateEventRsvp = useCallback(
    (eventId: string, status: 'going' | 'interested' | 'none') => {
      setEvents((prev) =>
        prev.map((e) => {
          if (e.id !== eventId) return e;
          const label =
            status === 'going' ? 'Going' : status === 'interested' ? 'Saved' : 'Cleared';
          toast.success(`${label}: ${e.title}`);
          logActivity({
            title: `RSVP updated (${label})`,
            detail: `${e.title} · ${e.date}`,
            type: 'event',
            route: '/events',
          });
          return { ...e, rsvpStatus: status };
        })
      );
    },
    [logActivity]
  );

  const addEvent = useCallback(
    (event: Omit<CampusEvent, 'id' | 'code'>) => {
      const newEvt: CampusEvent = {
        ...event,
        id: `evt-${Date.now()}`,
        code: `EVT-${Math.floor(100 + Math.random() * 899)}`,
      };
      setEvents((prev) => [newEvt, ...prev]);
      toast.success(`Scheduled ${newEvt.code}: ${newEvt.title}`);
      logActivity({
        title: `Scheduled ${newEvt.title}`,
        detail: `${newEvt.date} · ${newEvt.location}`,
        type: 'event',
        route: '/events',
      });
    },
    [logActivity]
  );

  const uploadAndProcessFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const files = Array.from(fileList);
      const validFiles = files.filter((f) => {
        const lower = f.name.toLowerCase();
        return lower.endsWith('.pdf') || lower.endsWith('.txt');
      });

      if (validFiles.length === 0) {
        toast.error('Please upload PDF (.pdf) or plain text (.txt) notices.');
        return;
      }

      if (validFiles.length < files.length) {
        toast.warning('Skipped unsupported files. Only .pdf and .txt notices are accepted.');
      }

      for (const file of validFiles) {
        const docId = `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const isTxt = file.name.toLowerCase().endsWith('.txt');
        let rawText = '';
        let objectUrl: string | undefined;

        if (isTxt) {
          rawText = await file.text();
        } else {
          objectUrl = URL.createObjectURL(file);
          rawText = `PDF Document: ${file.name}\nSize: ${file.size} bytes\nOpen Document Preview to inspect the rendered PDF.`;
        }

        const pendingDoc: UploadedNoticeDocument = {
          id: docId,
          fileName: file.name,
          fileType: isTxt ? 'txt' : 'pdf',
          fileSizeBytes: file.size,
          uploadedAt: new Date().toISOString(),
          status: 'processing',
          pageCount: isTxt ? Math.max(1, Math.ceil(rawText.length / 2800)) : 2,
          rawTextPreview: rawText,
          objectUrl,
        };

        setNotices((prev) => [pendingDoc, ...prev]);
        setSelectedNoticeId(docId);
        toast.info(`Extracting intelligence from ${file.name}…`);

        try {
          const result = await processNoticeDocument(file, rawText);
          setNotices((prev) =>
            prev.map((d) =>
              d.id === docId
                ? {
                    ...d,
                    status: 'processed',
                    pageCount: result.pageCount,
                    rawTextPreview: result.rawTextPreview,
                    extracted: result.extracted,
                  }
                : d
            )
          );
          toast.success(`Processed ${file.name}`);
          logActivity({
            title: `Processed ${file.name}`,
            detail: `Extracted ${result.extracted.submissionDeadlines.length} deadline(s) & ${result.extracted.requiredStudentActions.length} action(s)`,
            type: 'notice',
            route: '/notices',
          });
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Unable to process document';
          setNotices((prev) =>
            prev.map((d) =>
              d.id === docId ? { ...d, status: 'error', errorMessage: message } : d
            )
          );
          toast.error(`Extraction failed for ${file.name}`);
        }
      }
    },
    [logActivity]
  );

  const deleteNotice = useCallback((id: string) => {
    setNotices((prev) => {
      const target = prev.find((n) => n.id === id);
      if (target?.objectUrl) URL.revokeObjectURL(target.objectUrl);
      if (target) toast.info(`Removed ${target.fileName}`);
      return prev.filter((n) => n.id !== id);
    });
  }, []);

  const toggleNoticeActionStep = useCallback((noticeId: string, stepIndex: number) => {
    setNotices((prev) =>
      prev.map((doc) => {
        if (doc.id !== noticeId || !doc.extracted) return doc;
        const nextActions = doc.extracted.requiredStudentActions.map((act, idx) =>
          idx === stepIndex ? { ...act, completed: !act.completed } : act
        );
        return {
          ...doc,
          extracted: { ...doc.extracted, requiredStudentActions: nextActions },
        };
      })
    );
  }, []);

  const toggleArticleBookmark = useCallback((articleId: string) => {
    setArticles((prev) =>
      prev.map((art) => {
        if (art.id !== articleId) return art;
        const next = !art.bookmarked;
        toast.success(next ? `Saved ${art.documentCode}` : `Removed bookmark`);
        return { ...art, bookmarked: next };
      })
    );
  }, []);

  return (
    <CampusContext.Provider
      value={{
        settings,
        updateSettings,
        resetWorkspaceData,
        events,
        updateEventRsvp,
        addEvent,
        tasks,
        toggleTask,
        addTask,
        deleteTask,
        notices,
        selectedNoticeId,
        setSelectedNoticeId,
        uploadAndProcessFiles,
        deleteNotice,
        toggleNoticeActionStep,
        articles,
        toggleArticleBookmark,
        messages,
        setMessages,
        pendingPrompt,
        setPendingPrompt,
        activities,
        logActivity,
      }}
    >
      {children}
    </CampusContext.Provider>
  );
}

export function useCampus() {
  const ctx = useContext(CampusContext);
  if (!ctx) {
    throw new Error('useCampus must be used inside CampusProvider');
  }
  return ctx;
}
