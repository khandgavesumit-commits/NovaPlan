import { useState } from 'react';
import { Plus, Trash2, Flame, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/useStore';
import { format, subDays, eachDayOfInterval } from 'date-fns';

const EMOJIS = ['📚', '🏃', '💧', '🧘', '✍️', '🎯', '🌙', '🍎', '💪', '🎵', '🧠', '📖', '🌅', '🏋️', '🚶'];
const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#14b8a6', '#f97316'];

export default function Habits() {
  const { habits, addHabit, toggleHabitDate, deleteHabit } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', icon: '📚', color: '#6366f1' });

  const today = format(new Date(), 'yyyy-MM-dd');
  const last7Days = eachDayOfInterval({ start: subDays(new Date(), 6), end: new Date() }).map(d => format(d, 'yyyy-MM-dd'));

  const handleAdd = () => {
    if (!form.name.trim()) return;
    addHabit(form);
    setForm({ name: '', icon: '📚', color: '#6366f1' });
    setShowForm(false);
  };

  const totalDoneToday = habits.filter(h => h.completedDates.includes(today)).length;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--fg)]">Habit Tracker</h1>
          <p className="text-sm text-[var(--fg-muted)] mt-0.5">{totalDoneToday}/{habits.length} habits done today</p>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)] text-white text-sm font-semibold hover:opacity-90 transition-opacity">
          <Plus size={16} />New Habit
        </button>
      </div>

      {/* Progress bar */}
      {habits.length > 0 && (
        <div className="nova-card mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-[var(--fg)]">Today's Progress</span>
            <span className="text-sm text-[var(--accent)] font-bold">{Math.round((totalDoneToday / habits.length) * 100)}%</span>
          </div>
          <div className="h-3 bg-[var(--border)] rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(totalDoneToday / habits.length) * 100}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="h-full rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)]"
            />
          </div>
        </div>
      )}

      {/* Habits Grid */}
      <div className="space-y-3">
        <AnimatePresence>
          {habits.length === 0 ? (
            <div className="text-center py-16 text-[var(--fg-muted)]">
              <span className="text-5xl block mb-3">🎯</span>
              <p className="text-sm">No habits yet. Start building good habits!</p>
            </div>
          ) : habits.map(habit => {
            const doneToday = habit.completedDates.includes(today);
            return (
              <motion.div key={habit.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }}
                className="nova-card">
                <div className="flex items-center gap-4">
                  {/* Check button */}
                  <button onClick={() => toggleHabitDate(habit.id, today)}
                    className={`w-12 h-12 rounded-full border-2 flex items-center justify-center text-xl transition-all ${
                      doneToday ? 'border-transparent scale-105' : 'border-[var(--border)] hover:border-[var(--accent)]/50'
                    }`}
                    style={doneToday ? { backgroundColor: habit.color + '40', borderColor: habit.color } : {}}
                  >
                    {doneToday ? <Check size={20} style={{ color: habit.color }} /> : <span>{habit.icon}</span>}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-[var(--fg)]">{habit.name}</span>
                      {habit.streak > 0 && (
                        <span className="flex items-center gap-0.5 text-xs text-orange-400 font-semibold">
                          <Flame size={12} />{habit.streak}d
                        </span>
                      )}
                    </div>

                    {/* Last 7 days */}
                    <div className="flex gap-1 mt-2">
                      {last7Days.map((date, i) => {
                        const done = habit.completedDates.includes(date);
                        const isToday = date === today;
                        return (
                          <button key={date} onClick={() => toggleHabitDate(habit.id, date)}
                            title={date}
                            className={`w-7 h-7 rounded-md text-[9px] font-medium transition-all ${
                              done ? 'text-white' : 'bg-[var(--border)] text-[var(--fg-muted)] hover:opacity-80'
                            } ${isToday ? 'ring-2' : ''}`}
                            style={{
                              backgroundColor: done ? habit.color : undefined,
                              outline: isToday && !done ? `2px solid ${habit.color}40` : undefined,
                            }}
                          >
                            {['S', 'M', 'T', 'W', 'T', 'F', 'S'][(new Date(date).getDay())]}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button onClick={() => deleteHabit(habit.id)} className="p-2 rounded-lg hover:bg-red-500/10 text-[var(--fg-muted)] hover:text-red-400 transition-colors">
                    <Trash2 size={15} />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Form Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={e => { if (e.target === e.currentTarget) setShowForm(false); }}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[var(--card)] rounded-2xl p-6 w-full max-w-sm border border-[var(--border)]">
              <h3 className="font-semibold text-[var(--fg)] text-lg mb-4">New Habit</h3>
              <div className="space-y-4">
                <input className="nova-input" placeholder="Habit name *" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} autoFocus />
                <div>
                  <label className="text-xs text-[var(--fg-muted)] mb-2 block">Choose icon</label>
                  <div className="flex flex-wrap gap-2">
                    {EMOJIS.map(e => (
                      <button key={e} onClick={() => setForm({ ...form, icon: e })}
                        className={`w-9 h-9 rounded-lg text-lg flex items-center justify-center transition-all ${
                          form.icon === e ? 'bg-[var(--accent)]/20 ring-2 ring-[var(--accent)]' : 'bg-[var(--border)] hover:bg-[var(--border)]/80'
                        }`}>{e}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs text-[var(--fg-muted)] mb-2 block">Color</label>
                  <div className="flex gap-2 flex-wrap">
                    {COLORS.map(c => (
                      <button key={c} onClick={() => setForm({ ...form, color: c })}
                        className={`w-7 h-7 rounded-full transition-transform ${form.color === c ? 'scale-125 ring-2 ring-white/50' : 'hover:scale-110'}`}
                        style={{ backgroundColor: c }} />
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex gap-2 mt-5">
                <button onClick={() => setShowForm(false)} className="flex-1 py-2 rounded-lg border border-[var(--border)] text-[var(--fg-muted)] text-sm">Cancel</button>
                <button onClick={handleAdd} className="flex-1 py-2 rounded-lg bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)] text-white text-sm font-semibold">Add Habit</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
