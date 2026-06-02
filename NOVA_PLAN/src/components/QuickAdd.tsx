import { useState } from 'react';
import { Plus, X, CheckSquare, Clock, BookOpen, Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/useStore';
import { format } from 'date-fns';

export default function QuickAdd() {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<'task' | 'class' | 'note' | 'reminder' | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const { addTask, addClass, addNote, addReminder, setActiveView } = useStore();

  const handleSubmit = () => {
    if (type === 'task') {
      if (!form.title) return;
      addTask({ title: form.title, priority: (form.priority as any) || 'medium', status: 'todo', dueDate: form.dueDate, subject: form.subject });
      setActiveView('tasks');
    } else if (type === 'class') {
      if (!form.subject) return;
      addClass({ subject: form.subject, day: parseInt(form.day || '0'), startTime: form.startTime || '09:00', endTime: form.endTime || '10:00', location: form.location, color: form.color || '#6366f1' });
      setActiveView('timetable');
    } else if (type === 'note') {
      if (!form.title) return;
      addNote({ title: form.title, content: form.content || '', subject: form.subject });
      setActiveView('notes');
    } else if (type === 'reminder') {
      if (!form.title) return;
      addReminder({ title: form.title, datetime: form.datetime || new Date().toISOString(), enabled: true });
      setActiveView('reminders');
    }
    setOpen(false);
    setType(null);
    setForm({});
  };

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-20 right-5 md:bottom-6 md:right-6 w-12 h-12 md:w-14 md:h-14 rounded-full bg-gradient-to-br from-[var(--accent)] to-[var(--accent2)] text-white shadow-lg shadow-[var(--accent)]/30 flex items-center justify-center z-40 hover:scale-105 transition-transform"
      >
        <Plus size={24} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end md:items-center justify-center p-4"
            onClick={(e) => { if (e.target === e.currentTarget) { setOpen(false); setType(null); setForm({}); } }}
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              className="bg-[var(--card)] rounded-2xl p-6 w-full max-w-md border border-[var(--border)]"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-[var(--fg)] text-lg">Quick Add</h3>
                <button onClick={() => { setOpen(false); setType(null); setForm({}); }} className="text-[var(--fg-muted)] hover:text-[var(--fg)]">
                  <X size={20} />
                </button>
              </div>

              {!type && (
                <div className="grid grid-cols-2 gap-3">
                  {[{ t: 'task', icon: CheckSquare, label: 'Task', color: 'text-blue-400' },
                    { t: 'class', icon: Clock, label: 'Class', color: 'text-purple-400' },
                    { t: 'note', icon: BookOpen, label: 'Note', color: 'text-green-400' },
                    { t: 'reminder', icon: Bell, label: 'Reminder', color: 'text-amber-400' }]
                    .map(({ t, icon: Icon, label, color }) => (
                      <button key={t} onClick={() => setType(t as any)}
                        className="flex flex-col items-center gap-2 p-4 rounded-xl border border-[var(--border)] hover:border-[var(--accent)] hover:bg-[var(--accent)]/5 transition-all">
                        <Icon size={24} className={color} />
                        <span className="text-sm text-[var(--fg)] font-medium">{label}</span>
                      </button>
                    ))}
                </div>
              )}

              {type === 'task' && (
                <div className="space-y-3">
                  <input className="nova-input" placeholder="Task title *" value={form.title || ''} onChange={e => setForm({ ...form, title: e.target.value })} />
                  <input className="nova-input" placeholder="Subject" value={form.subject || ''} onChange={e => setForm({ ...form, subject: e.target.value })} />
                  <input type="date" className="nova-input" value={form.dueDate || ''} onChange={e => setForm({ ...form, dueDate: e.target.value })} />
                  <select className="nova-input" value={form.priority || 'medium'} onChange={e => setForm({ ...form, priority: e.target.value })}>
                    <option value="high">High Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="low">Low Priority</option>
                  </select>
                </div>
              )}

              {type === 'class' && (
                <div className="space-y-3">
                  <input className="nova-input" placeholder="Subject *" value={form.subject || ''} onChange={e => setForm({ ...form, subject: e.target.value })} />
                  <select className="nova-input" value={form.day || '0'} onChange={e => setForm({ ...form, day: e.target.value })}>
                    {days.map((d, i) => <option key={i} value={i}>{d}</option>)}
                  </select>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="time" className="nova-input" value={form.startTime || '09:00'} onChange={e => setForm({ ...form, startTime: e.target.value })} />
                    <input type="time" className="nova-input" value={form.endTime || '10:00'} onChange={e => setForm({ ...form, endTime: e.target.value })} />
                  </div>
                  <input className="nova-input" placeholder="Location" value={form.location || ''} onChange={e => setForm({ ...form, location: e.target.value })} />
                  <div className="flex items-center gap-2">
                    <label className="text-sm text-[var(--fg-muted)]">Color:</label>
                    <input type="color" value={form.color || '#6366f1'} onChange={e => setForm({ ...form, color: e.target.value })} className="w-8 h-8 rounded cursor-pointer" />
                  </div>
                </div>
              )}

              {type === 'note' && (
                <div className="space-y-3">
                  <input className="nova-input" placeholder="Note title *" value={form.title || ''} onChange={e => setForm({ ...form, title: e.target.value })} />
                  <input className="nova-input" placeholder="Subject tag" value={form.subject || ''} onChange={e => setForm({ ...form, subject: e.target.value })} />
                  <textarea className="nova-input" rows={3} placeholder="Content..." value={form.content || ''} onChange={e => setForm({ ...form, content: e.target.value })} />
                </div>
              )}

              {type === 'reminder' && (
                <div className="space-y-3">
                  <input className="nova-input" placeholder="Reminder title *" value={form.title || ''} onChange={e => setForm({ ...form, title: e.target.value })} />
                  <input type="datetime-local" className="nova-input" value={form.datetime || ''} onChange={e => setForm({ ...form, datetime: e.target.value })} />
                </div>
              )}

              {type && (
                <div className="flex gap-2 mt-4">
                  <button onClick={() => { setType(null); setForm({}); }} className="flex-1 py-2 rounded-lg border border-[var(--border)] text-[var(--fg-muted)] text-sm hover:text-[var(--fg)] transition-colors">Back</button>
                  <button onClick={handleSubmit} className="flex-1 py-2 rounded-lg bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)] text-white text-sm font-semibold hover:opacity-90 transition-opacity">Add</button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
