import { useState } from 'react';
import { Plus, Trash2, Edit3, Target, TrendingUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore, StudyGoal } from '../store/useStore';
import { format, parseISO } from 'date-fns';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#14b8a6', '#f97316'];

export default function Goals() {
  const { goals, addGoal, updateGoal, deleteGoal } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ subject: '', targetHours: 10, completedHours: 0, deadline: '', color: '#6366f1' });
  const [logId, setLogId] = useState<string | null>(null);
  const [logHours, setLogHours] = useState('');

  const openAdd = () => { setForm({ subject: '', targetHours: 10, completedHours: 0, deadline: '', color: '#6366f1' }); setEditId(null); setShowForm(true); };
  const openEdit = (g: StudyGoal) => { setForm({ subject: g.subject, targetHours: g.targetHours, completedHours: g.completedHours, deadline: g.deadline || '', color: g.color }); setEditId(g.id); setShowForm(true); };

  const handleSubmit = () => {
    if (!form.subject.trim()) return;
    if (editId) updateGoal(editId, form);
    else addGoal(form);
    setShowForm(false);
  };

  const handleLog = (id: string) => {
    const h = parseFloat(logHours);
    if (isNaN(h) || h <= 0) return;
    const goal = goals.find(g => g.id === id);
    if (goal) updateGoal(id, { completedHours: Math.min(goal.completedHours + h, goal.targetHours) });
    setLogId(null);
    setLogHours('');
  };

  const totalTarget = goals.reduce((a, g) => a + g.targetHours, 0);
  const totalCompleted = goals.reduce((a, g) => a + g.completedHours, 0);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--fg)]">Study Goals</h1>
          <p className="text-sm text-[var(--fg-muted)] mt-0.5">{totalCompleted.toFixed(1)}h / {totalTarget}h total</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)] text-white text-sm font-semibold hover:opacity-90 transition-opacity">
          <Plus size={16} />New Goal
        </button>
      </div>

      {/* Overall progress */}
      {goals.length > 0 && (
        <div className="nova-card mb-6 bg-gradient-to-br from-[var(--accent)]/10 to-[var(--accent2)]/5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--accent)] to-[var(--accent2)] flex items-center justify-center">
              <TrendingUp size={22} className="text-white" />
            </div>
            <div className="flex-1">
              <div className="flex justify-between mb-1">
                <span className="text-sm font-semibold text-[var(--fg)]">Overall Progress</span>
                <span className="text-sm font-bold text-[var(--accent)]">{totalTarget > 0 ? Math.round((totalCompleted / totalTarget) * 100) : 0}%</span>
              </div>
              <div className="h-2.5 bg-[var(--border)] rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${totalTarget > 0 ? (totalCompleted / totalTarget) * 100 : 0}%` }}
                  transition={{ duration: 0.8 }}
                  className="h-full rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)]"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Goals grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <AnimatePresence>
          {goals.length === 0 ? (
            <div className="col-span-2 text-center py-16 text-[var(--fg-muted)]">
              <Target size={40} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm">No study goals yet. Set your first goal!</p>
            </div>
          ) : goals.map(goal => {
            const pct = Math.min((goal.completedHours / goal.targetHours) * 100, 100);
            const remaining = Math.max(goal.targetHours - goal.completedHours, 0);
            return (
              <motion.div key={goal.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                className="nova-card">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: goal.color }} />
                    <h3 className="font-semibold text-[var(--fg)]">{goal.subject}</h3>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(goal)} className="p-1.5 rounded hover:bg-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)] transition-colors"><Edit3 size={13} /></button>
                    <button onClick={() => deleteGoal(goal.id)} className="p-1.5 rounded hover:bg-red-500/10 text-[var(--fg-muted)] hover:text-red-400 transition-colors"><Trash2 size={13} /></button>
                  </div>
                </div>

                <div className="flex items-end justify-between mb-2">
                  <span className="text-3xl font-bold text-[var(--fg)]">{goal.completedHours}<span className="text-sm font-normal text-[var(--fg-muted)]">/</span><span className="text-lg text-[var(--fg-muted)]">{goal.targetHours}h</span></span>
                  <span className="text-sm font-bold" style={{ color: goal.color }}>{Math.round(pct)}%</span>
                </div>

                <div className="h-2 bg-[var(--border)] rounded-full overflow-hidden mb-3">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.8 }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: goal.color }}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-xs text-[var(--fg-muted)]">
                    {remaining > 0 ? `${remaining}h remaining` : '✅ Goal achieved!'}
                    {goal.deadline && ` · Due ${format(parseISO(goal.deadline), 'MMM d')}`}
                  </div>
                  {logId === goal.id ? (
                    <div className="flex items-center gap-1">
                      <input type="number" min="0.5" max="24" step="0.5" className="nova-input !py-1 !px-2 w-16 text-xs" placeholder="hrs" value={logHours} onChange={e => setLogHours(e.target.value)} autoFocus />
                      <button onClick={() => handleLog(goal.id)} className="px-2 py-1 rounded bg-[var(--accent)] text-white text-xs">Log</button>
                      <button onClick={() => setLogId(null)} className="px-2 py-1 rounded border border-[var(--border)] text-xs text-[var(--fg-muted)]">✕</button>
                    </div>
                  ) : (
                    <button onClick={() => setLogId(goal.id)} className="text-xs px-3 py-1 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] hover:bg-[var(--accent)]/20 transition-colors">+ Log hours</button>
                  )}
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
              <h3 className="font-semibold text-[var(--fg)] text-lg mb-4">{editId ? 'Edit Goal' : 'New Goal'}</h3>
              <div className="space-y-3">
                <input className="nova-input" placeholder="Subject *" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} />
                <div>
                  <label className="text-xs text-[var(--fg-muted)] mb-1 block">Target Hours: <strong className="text-[var(--fg)]">{form.targetHours}h</strong></label>
                  <input type="range" min="1" max="200" value={form.targetHours} onChange={e => setForm({ ...form, targetHours: parseInt(e.target.value) })} className="w-full accent-[var(--accent)]" />
                </div>
                <div>
                  <label className="text-xs text-[var(--fg-muted)] mb-1 block">Completed Hours: <strong className="text-[var(--fg)]">{form.completedHours}h</strong></label>
                  <input type="range" min="0" max={form.targetHours} value={form.completedHours} onChange={e => setForm({ ...form, completedHours: parseInt(e.target.value) })} className="w-full accent-[var(--accent)]" />
                </div>
                <input type="date" className="nova-input" value={form.deadline} onChange={e => setForm({ ...form, deadline: e.target.value })} />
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
                <button onClick={handleSubmit} className="flex-1 py-2 rounded-lg bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)] text-white text-sm font-semibold">Save</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
