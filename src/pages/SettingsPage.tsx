import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Bell, RotateCcw, Save, Sliders, Sparkles, User } from 'lucide-react';
import { toast } from 'sonner';
import { useCampus } from '@/context/CampusContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';

export function SettingsPage() {
  const { settings, updateSettings, resetWorkspaceData } = useCampus();

  const [name, setName] = useState(settings.studentName);
  const [studentId, setStudentId] = useState(settings.studentId);
  const [department, setDepartment] = useState(settings.department);
  const [semester, setSemester] = useState(settings.semester);
  const [email, setEmail] = useState(settings.email);

  useEffect(() => {
    setName(settings.studentName);
    setStudentId(settings.studentId);
    setDepartment(settings.department);
    setSemester(settings.semester);
    setEmail(settings.email);
  }, [settings]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings((prev) => ({
      ...prev,
      studentName: name.trim() || prev.studentName,
      studentId: studentId.trim() || prev.studentId,
      department: department.trim() || prev.department,
      semester: semester.trim() || prev.semester,
      email: email.trim() || prev.email,
    }));
    toast.success('Profile updated');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto max-w-3xl space-y-5"
    >
      {/* Profile */}
      <div className="cp-card overflow-hidden rounded-[10px]">
        <div className="flex items-center gap-2 border-b border-white/[0.08] bg-[#0B0C0E] px-5 py-3">
          <User className="h-3.5 w-3.5 text-[#7170FF]" />
          <h2 className="text-[13.5px] font-medium text-[#F7F8F8]">Student Profile</h2>
        </div>

        <form onSubmit={handleSaveProfile} className="p-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-[12px] font-medium text-[#8A8F98]">Full Name</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <label className="text-[12px] font-medium text-[#8A8F98]">Student ID</label>
              <Input
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[12px] font-medium text-[#8A8F98]">Department</label>
              <Input value={department} onChange={(e) => setDepartment(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <label className="text-[12px] font-medium text-[#8A8F98]">Semester</label>
              <Input value={semester} onChange={(e) => setSemester(e.target.value)} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-[12px] font-medium text-[#8A8F98]">Campus Email</label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <Button type="submit" size="sm" className="gap-1.5">
              <Save className="h-3.5 w-3.5" />
              Save Changes
            </Button>
          </div>
        </form>
      </div>

      {/* Assistant Display Preferences */}
      <div className="cp-card overflow-hidden rounded-[10px]">
        <div className="flex items-center gap-2 border-b border-white/[0.08] bg-[#0B0C0E] px-5 py-3">
          <Sparkles className="h-3.5 w-3.5 text-[#7170FF]" />
          <h2 className="text-[13.5px] font-medium text-[#F7F8F8]">Assistant Preferences</h2>
        </div>

        <div className="divide-y divide-white/[0.06] px-5">
          <div className="flex items-center justify-between gap-4 py-3.5">
            <div>
              <p className="text-[13px] font-medium text-[#F7F8F8]">Show Source Citations</p>
              <p className="text-[12px] text-[#8A8F98]">
                Display circular codes, sections, and page references below assistant answers.
              </p>
            </div>
            <Switch
              checked={settings.assistantPrefs.showCitationsByDefault}
              onCheckedChange={(checked) => {
                updateSettings((p) => ({
                  ...p,
                  assistantPrefs: { ...p.assistantPrefs, showCitationsByDefault: checked },
                }));
                toast.success(`Citations ${checked ? 'shown' : 'hidden'} by default`);
              }}
            />
          </div>

          <div className="flex items-center justify-between gap-4 py-3.5">
            <div>
              <p className="text-[13px] font-medium text-[#F7F8F8]">Strict Source Grounding</p>
              <p className="text-[12px] text-[#8A8F98]">
                Only answer questions backed by indexed notices, schedules, or knowledge guides.
              </p>
            </div>
            <Switch
              checked={settings.assistantPrefs.strictGroundedMode}
              onCheckedChange={(checked) => {
                updateSettings((p) => ({
                  ...p,
                  assistantPrefs: { ...p.assistantPrefs, strictGroundedMode: checked },
                }));
                toast.success(`Strict source grounding ${checked ? 'enabled' : 'disabled'}`);
              }}
            />
          </div>
        </div>
      </div>

      {/* Notifications & Workspace Appearance */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="cp-card overflow-hidden rounded-[10px]">
          <div className="flex items-center gap-2 border-b border-white/[0.08] bg-[#0B0C0E] px-5 py-3">
            <Bell className="h-3.5 w-3.5 text-[#F2994A]" />
            <h2 className="text-[13.5px] font-medium text-[#F7F8F8]">Notifications</h2>
          </div>

          <div className="divide-y divide-white/[0.06] px-5">
            {(
              [
                ['deadlineAlerts', 'Deadline Alerts', 'Remind 48h before high-priority due dates'],
                ['examUpdates', 'Exam Updates', 'Timetable changes and hall ticket notices'],
                ['newNotices', 'Notice Extraction', 'Notify when circulars finish processing'],
                ['dailyDigest', 'Morning Digest', 'Daily academic summary at 08:00 AM'],
              ] as const
            ).map(([key, label, desc]) => (
              <div key={key} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-[12.5px] font-medium text-[#F7F8F8]">{label}</p>
                  <p className="text-[11.5px] text-[#62666D]">{desc}</p>
                </div>
                <Switch
                  checked={settings.notifications[key]}
                  onCheckedChange={(checked) => {
                    updateSettings((p) => ({
                      ...p,
                      notifications: { ...p.notifications, [key]: checked },
                    }));
                    toast.success(`${label} ${checked ? 'enabled' : 'disabled'}`);
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="cp-card overflow-hidden rounded-[10px]">
          <div className="flex items-center gap-2 border-b border-white/[0.08] bg-[#0B0C0E] px-5 py-3">
            <Sliders className="h-3.5 w-3.5 text-[#8A8F98]" />
            <h2 className="text-[13.5px] font-medium text-[#F7F8F8]">Workspace</h2>
          </div>

          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[12.5px] font-medium text-[#F7F8F8]">Compact Density</p>
                <p className="text-[11.5px] text-[#62666D]">Tighter vertical layout padding</p>
              </div>
              <Switch
                checked={settings.interfacePrefs.compactDensity}
                onCheckedChange={(checked) =>
                  updateSettings((p) => ({
                    ...p,
                    interfacePrefs: { ...p.interfacePrefs, compactDensity: checked },
                  }))
                }
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[12.5px] font-medium text-[#F7F8F8]">Reduced Motion</p>
                <p className="text-[11.5px] text-[#62666D]">Minimize UI transition animations</p>
              </div>
              <Switch
                checked={settings.interfacePrefs.reducedMotion}
                onCheckedChange={(checked) =>
                  updateSettings((p) => ({
                    ...p,
                    interfacePrefs: { ...p.interfacePrefs, reducedMotion: checked },
                  }))
                }
              />
            </div>

            <Separator />

            <div className="space-y-2.5">
              <div>
                <p className="text-[12.5px] font-medium text-[#F7F8F8]">Reset Workspace</p>
                <p className="text-[11.5px] text-[#62666D]">
                  Restore default notices, tasks, events, bookmarks, and profile.
                </p>
              </div>
              <Button
                variant="destructive"
                size="sm"
                onClick={resetWorkspaceData}
                className="gap-1.5"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Workspace Data
              </Button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
