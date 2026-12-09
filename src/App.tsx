import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { CampusProvider } from '@/context/CampusContext';
import { AppShell } from '@/components/layout/AppShell';

const DashboardPage = lazy(() =>
  import('@/pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const AssistantPage = lazy(() =>
  import('@/pages/AssistantPage').then((m) => ({ default: m.AssistantPage }))
);
const NoticeIntelligencePage = lazy(() =>
  import('@/pages/NoticeIntelligencePage').then((m) => ({
    default: m.NoticeIntelligencePage,
  }))
);
const EventsDeadlinesPage = lazy(() =>
  import('@/pages/EventsDeadlinesPage').then((m) => ({
    default: m.EventsDeadlinesPage,
  }))
);
const KnowledgePage = lazy(() =>
  import('@/pages/KnowledgePage').then((m) => ({ default: m.KnowledgePage }))
);
const SettingsPage = lazy(() =>
  import('@/pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);

function RouteSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-28 rounded-[12px] border border-white/[0.06] bg-[#111216]" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="h-20 rounded-[10px] border border-white/[0.06] bg-[#111216]" />
        <div className="h-20 rounded-[10px] border border-white/[0.06] bg-[#111216]" />
        <div className="h-20 rounded-[10px] border border-white/[0.06] bg-[#111216]" />
        <div className="h-20 rounded-[10px] border border-white/[0.06] bg-[#111216]" />
      </div>
      <div className="h-64 rounded-[10px] border border-white/[0.06] bg-[#111216]" />
    </div>
  );
}

export default function App() {
  return (
    <CampusProvider>
      <BrowserRouter>
        <AppShell>
          <Suspense fallback={<RouteSkeleton />}>
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/assistant" element={<AssistantPage />} />
              <Route path="/notices" element={<NoticeIntelligencePage />} />
              <Route path="/events" element={<EventsDeadlinesPage />} />
              <Route path="/knowledge" element={<KnowledgePage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </AppShell>
        <Toaster
          theme="dark"
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#16181E',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              color: '#ECEEEF',
              fontSize: '12.5px',
            },
          }}
        />
      </BrowserRouter>
    </CampusProvider>
  );
}
