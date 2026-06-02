import { useState, useEffect } from 'react';
import { Plus, Trash2, Bell, BellOff, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/useStore';
import { format, parseISO, isPast } from 'date-fns';

export default function Reminders() {
  const { reminders, addReminder, updateReminder, deleteReminder, markReminderTriggered } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', datetime: '', enabled: true });
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      reminders.forEach(r => {
        if (r.enabled && !r.triggered && r.datetime) {
          const reminderTime = new Date(r.datetime);
          const diff = Math.abs(now.getTime() - reminderTime.getTime());
          if (diff < 30000) { // within 30 seconds
            setNotification(r.title);
            markReminderTriggered(r.id);
            setTimeout(() => setNotification(null), 5000);
          }
        }
      });
    }, 10000);
    return () => clearInterval(interval);
  }, [reminders, markReminderTriggered]);

  const handleAdd = () => {
    if (!form.title.trim() || !form.datetime) return;
    addReminder({ title: form.title, datetime: new Date(form.datetime).toISOString(), enabled: form.enabled });
    setForm({ title: '', datetime: '', enabled: true });
    setShowForm(false);
  };

  const upcoming = reminders.filter(r => !isPast(parseISO(r.datetime))).sort((a, b) => new Date(a.datetime).getTime() - new Date(b.datetime).getTime());
  const past = reminders.filter(r => isPast(parseISO(r.datetime))).sort((a, b) => new Date(b.datetime).getTime() - new Date(a.datetime).getTime());

  return (
    <div className="p-6 max-w-3xl mx-auto">
      {/* Notification toast */}
      <AnimatePresence>
        {notification && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="fixed top-4 right-4 z-50 bg-[var(--accent)] text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2">
            <Bell size={16} />
            <span className="text-sm font-medium">{notification}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--fg)]">Reminders</h1>
          <p className="text-sm text-[var(--fg-muted)] mt-0.5">{upcoming.length} upcoming</p>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)] text-white text-sm font-semibold hover:opacity-90 transition-opacity">
          <Plus size={16} />Add Reminder
        </button>
      </div>

      {/* Upcoming */}
      <div className="mb-6">
        <h2 className="text-xs font-semibold text-[var(--fg-muted)] uppercase tracking-wider mb-3">Upcoming</h2>
        <div className="space-y-2">
          <AnimatePresence>
            {upcoming.length === 0 ? (
              <div className="text-center py-10 text-[var(--fg-muted)] text-sm">
                <Bell size={32} className="mx-auto mb-2 opacity-30" />
                No upcoming reminders.
              </div>
            ) : upcoming.map(r => (
              <motion.div key={r.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }}
                className="nova-card flex items-center gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  r.enabled ? 'bg-[var(--accent)]/10 text-[var(--accent)]' : 'bg-[var(--border)] text-[var(--fg-muted)]'
                }`}>
                  <Bell size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium ${r.enabled ? 'text-[var(--fg)]' : 'text-[var(--fg-muted)] line-through'}`}>{r.title}</p>
                  <p className="text-xs text-[var(--fg-muted)] flex items-center gap-1 mt-0.5">
                    <Clock size={10} />{format(parseISO(r.datetime), 'MMM d, yyyy · h:mm a')}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => updateReminder(r.id, { enabled: !r.enabled })}
                    className={`p-2 rounded-lg transition-colors ${
                      r.enabled ? 'text-[var(--accent)] hover:bg-[var(--accent)]/10' : 'text-[var(--fg-muted)] hover:bg-[var(--border)]'
                    }`}>
                    {r.enabled ? <Bell size={16} /> : <BellOff size={16} />}
                  </button>
                  <button onClick={() => deleteReminder(r.id)} className="p-2 rounded-lg hover:bg-red-500/10 text-[var(--fg-muted)] hover:text-red-400 transition-colors">
                    <Trash2 size={15} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Past */}
      {past.length > 0 && (
        <div>
          <h2 className="text-xs font-semibold text-[var(--fg-muted)] uppercase tracking-wider mb-3">Past</h2>
          <div className="space-y-2 opacity-60">
            {past.slice(0, 5).map(r => (
              <div key={r.id} className="nova-card flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-[var(--border)] flex items-center justify-center text-[var(--fg-muted)]">
                  <BellOff size={16} />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-[var(--fg-muted)] line-through">{r.title}</p>
                  <p className="text-xs text-[var(--fg-muted)]">{format(parseISO(r.datetime), 'MMM d · h:mm a')}</p>
                </div>
                <button onClick={() => deleteReminder(r.id)} className="p-2 rounded-lg hover:bg-red-500/10 text-[var(--fg-muted)] hover:text-red-400 transition-colors">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Form Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={e => { if (e.target === e.currentTarget) setShowForm(false); }}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[var(--card)] rounded-2xl p-6 w-full max-w-sm border border-[var(--border)]">
              <h3 className="font-semibold text-[var(--fg)] text-lg mb-4">New Reminder</h3>
              <div className="space-y-3">
                <input className="nova-input" placeholder="Reminder title *" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} autoFocus />
                <div>
                  <label className="text-xs text-[var(--fg-muted)] mb-1 block">Date & Time</label>
                  <input type="datetime-local" className="nova-input" value={form.datetime} onChange={e => setForm({ ...form, datetime: e.target.value })} />
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <div onClick={() => setForm({ ...form, enabled: !form.enabled })}
                    className={`w-10 h-5 rounded-full transition-colors relative ${
                      form.enabled ? 'bg-[var(--accent)]' : 'bg-[var(--border)]'
                    }`}>
                    <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${
                      form.enabled ? 'translate-x-5' : 'translate-x-0.5'
                    }`} />
                  </div>
                  <span className="text-sm text-[var(--fg)]">Enable notification</span>
                </label>
              </div>
              <div className="flex gap-2 mt-5">
                <button onClick={() => setShowForm(false)} className="flex-1 py-2 rounded-lg border border-[var(--border)] text-[var(--fg-muted)] text-sm">Cancel</button>
                <button onClick={handleAdd} className="flex-1 py-2 rounded-lg bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)] text-white text-sm font-semibold">Add</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
