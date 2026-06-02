import { useState } from 'react';
import { Plus, Trash2, Edit3, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore, ClassEntry } from '../store/useStore';

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const hours = Array.from({ length: 14 }, (_, i) => i + 7); // 7am to 8pm

const classColors = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#14b8a6'];

export default function Timetable() {
  const { classes, addClass, updateClass, deleteClass } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ subject: '', day: 0, startTime: '09:00', endTime: '10:00', location: '', color: '#6366f1' });

  const openAdd = () => { setForm({ subject: '', day: 0, startTime: '09:00', endTime: '10:00', location: '', color: '#6366f1' }); setEditId(null); setShowForm(true); };
  const openEdit = (c: ClassEntry) => { setForm({ subject: c.subject, day: c.day, startTime: c.startTime, endTime: c.endTime, location: c.location || '', color: c.color }); setEditId(c.id); setShowForm(true); };

  const handleSubmit = () => {
    if (!form.subject.trim()) return;
    if (editId) updateClass(editId, form);
    else addClass(form);
    setShowForm(false);
  };

  const getClassesForDay = (day: number) => classes.filter(c => c.day === day).sort((a, b) => a.startTime.localeCompare(b.startTime));

  const timeToMinutes = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };

  const today = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1;

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--fg)]">Timetable</h1>
          <p className="text-sm text-[var(--fg-muted)] mt-0.5">{classes.length} classes scheduled</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)] text-white text-sm font-semibold hover:opacity-90 transition-opacity">
          <Plus size={16} />Add Class
        </button>
      </div>

      {/* Weekly Grid */}
      <div className="nova-card overflow-x-auto">
        <div className="min-w-[700px]">
          {/* Day Headers */}
          <div className="grid grid-cols-8 mb-2">
            <div className="text-xs text-[var(--fg-muted)] py-2 pr-2" />
            {days.map((d, i) => (
              <div key={d} className={`text-center py-2 text-xs font-semibold rounded-lg ${
                i === today ? 'text-[var(--accent)] bg-[var(--accent)]/10' : 'text-[var(--fg-muted)]'
              }`}>{d.slice(0, 3)}</div>
            ))}
          </div>

          {/* Time slots */}
          <div className="relative">
            {hours.map(hour => (
              <div key={hour} className="grid grid-cols-8 border-t border-[var(--border)]/40">
                <div className="text-xs text-[var(--fg-muted)] py-3 pr-2 text-right">{hour}:00</div>
                {days.map((_, dayIdx) => (
                  <div key={dayIdx} className={`min-h-[48px] border-l border-[var(--border)]/20 relative ${
                    dayIdx === today ? 'bg-[var(--accent)]/3' : ''
                  }`}>
                    {getClassesForDay(dayIdx)
                      .filter(c => {
                        const start = timeToMinutes(c.startTime);
                        return Math.floor(start / 60) === hour;
                      })
                      .map(cls => {
                        const startMin = timeToMinutes(cls.startTime);
                        const endMin = timeToMinutes(cls.endTime);
                        const duration = endMin - startMin;
                        const topOffset = ((startMin % 60) / 60) * 48;
                        const height = (duration / 60) * 48;
                        return (
                          <div key={cls.id}
                            className="absolute left-0.5 right-0.5 rounded-md px-1.5 py-1 overflow-hidden cursor-pointer group z-10"
                            style={{ backgroundColor: cls.color + '30', borderLeft: `3px solid ${cls.color}`, top: topOffset, height: Math.max(height, 28) }}
                            onClick={() => openEdit(cls)}
                          >
                            <div className="text-[10px] font-semibold leading-tight" style={{ color: cls.color }}>{cls.subject}</div>
                            {cls.location && <div className="text-[9px] opacity-70" style={{ color: cls.color }}>{cls.location}</div>}
                          </div>
                        );
                      })}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Class List */}
      <div className="mt-6">
        <h2 className="text-sm font-semibold text-[var(--fg-muted)] mb-3 uppercase tracking-wider">All Classes</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          <AnimatePresence>
            {classes.map(cls => (
              <motion.div key={cls.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                className="nova-card flex items-start gap-3">
                <div className="w-1 self-stretch rounded-full" style={{ backgroundColor: cls.color }} />
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm text-[var(--fg)]">{cls.subject}</div>
                  <div className="text-xs text-[var(--fg-muted)] mt-0.5">{days[cls.day]} · {cls.startTime} – {cls.endTime}</div>
                  {cls.location && <div className="text-xs text-[var(--fg-muted)] flex items-center gap-1 mt-0.5"><MapPin size={10} />{cls.location}</div>}
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(cls)} className="p-1.5 rounded hover:bg-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)] transition-colors"><Edit3 size={13} /></button>
                  <button onClick={() => deleteClass(cls.id)} className="p-1.5 rounded hover:bg-red-500/10 text-[var(--fg-muted)] hover:text-red-400 transition-colors"><Trash2 size={13} /></button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {classes.length === 0 && (
            <div className="col-span-3 text-center py-10 text-[var(--fg-muted)] text-sm">No classes added yet. Click "Add Class" to get started.</div>
          )}
        </div>
      </div>

      {/* Form Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={e => { if (e.target === e.currentTarget) setShowForm(false); }}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[var(--card)] rounded-2xl p-6 w-full max-w-md border border-[var(--border)]">
              <h3 className="font-semibold text-[var(--fg)] text-lg mb-4">{editId ? 'Edit Class' : 'Add Class'}</h3>
              <div className="space-y-3">
                <input className="nova-input" placeholder="Subject name *" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} />
                <select className="nova-input" value={form.day} onChange={e => setForm({ ...form, day: parseInt(e.target.value) })}>
                  {days.map((d, i) => <option key={i} value={i}>{d}</option>)}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs text-[var(--fg-muted)] mb-1 block">Start Time</label>
                    <input type="time" className="nova-input" value={form.startTime} onChange={e => setForm({ ...form, startTime: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-xs text-[var(--fg-muted)] mb-1 block">End Time</label>
                    <input type="time" className="nova-input" value={form.endTime} onChange={e => setForm({ ...form, endTime: e.target.value })} />
                  </div>
                </div>
                <input className="nova-input" placeholder="Location (optional)" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} />
                <div>
                  <label className="text-xs text-[var(--fg-muted)] mb-2 block">Color</label>
                  <div className="flex gap-2 flex-wrap">
                    {classColors.map(c => (
                      <button key={c} onClick={() => setForm({ ...form, color: c })}
                        className={`w-7 h-7 rounded-full transition-transform ${form.color === c ? 'scale-125 ring-2 ring-white/50' : 'hover:scale-110'}`}
                        style={{ backgroundColor: c }} />
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex gap-2 mt-5">
                <button onClick={() => setShowForm(false)} className="flex-1 py-2 rounded-lg border border-[var(--border)] text-[var(--fg-muted)] text-sm">Cancel</button>
                <button onClick={handleSubmit} className="flex-1 py-2 rounded-lg bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)] text-white text-sm font-semibold">Save</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
