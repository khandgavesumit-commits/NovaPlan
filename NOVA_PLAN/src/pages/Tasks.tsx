import { useState, useMemo } from 'react';
import { Plus, Trash2, Edit3, CheckCircle2, Circle, Clock, Search, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore, Task, Priority, TaskStatus } from '../store/useStore';
import { format, parseISO } from 'date-fns';

const priorityColors: Record<Priority, string> = {
  high: 'text-red-400 bg-red-500/10 border-red-500/20',
  medium: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  low: 'text-green-400 bg-green-500/10 border-green-500/20',
};

const statusLabels: Record<TaskStatus, string> = {
  todo: 'To Do',
  inprogress: 'In Progress',
  done: 'Done',
};

export default function Tasks() {
  const { tasks, addTask, updateTask, deleteTask } = useStore();
  const [search, setSearch] = useState('');
  const [filterPriority, setFilterPriority] = useState<Priority | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<TaskStatus | 'all'>('all');
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ title: '', description: '', dueDate: '', priority: 'medium' as Priority, status: 'todo' as TaskStatus, subject: '' });
  const [view, setView] = useState<'list' | 'kanban'>('list');

  const filtered = useMemo(() => tasks.filter(t => {
    const matchSearch = t.title.toLowerCase().includes(search.toLowerCase()) || (t.subject || '').toLowerCase().includes(search.toLowerCase());
    const matchPriority = filterPriority === 'all' || t.priority === filterPriority;
    const matchStatus = filterStatus === 'all' || t.status === filterStatus;
    return matchSearch && matchPriority && matchStatus;
  }), [tasks, search, filterPriority, filterStatus]);

  const openAdd = () => { setForm({ title: '', description: '', dueDate: '', priority: 'medium', status: 'todo', subject: '' }); setEditId(null); setShowForm(true); };
  const openEdit = (t: Task) => { setForm({ title: t.title, description: t.description || '', dueDate: t.dueDate || '', priority: t.priority, status: t.status, subject: t.subject || '' }); setEditId(t.id); setShowForm(true); };

  const handleSubmit = () => {
    if (!form.title.trim()) return;
    if (editId) updateTask(editId, form);
    else addTask(form);
    setShowForm(false);
  };

  const kanbanCols: TaskStatus[] = ['todo', 'inprogress', 'done'];

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--fg)]">Tasks</h1>
          <p className="text-sm text-[var(--fg-muted)] mt-0.5">{tasks.filter(t => t.status !== 'done').length} pending · {tasks.filter(t => t.status === 'done').length} done</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setView(view === 'list' ? 'kanban' : 'list')} className="px-3 py-1.5 text-xs rounded-lg border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)] transition-colors">
            {view === 'list' ? 'Kanban' : 'List'} View
          </button>
          <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)] text-white text-sm font-semibold hover:opacity-90 transition-opacity">
            <Plus size={16} />Add Task
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="flex items-center gap-2 flex-1 min-w-48 nova-input !py-2">
          <Search size={14} className="text-[var(--fg-muted)]" />
          <input className="flex-1 bg-transparent outline-none text-sm text-[var(--fg)] placeholder:text-[var(--fg-muted)]" placeholder="Search tasks..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="nova-input !py-2 text-sm" value={filterPriority} onChange={e => setFilterPriority(e.target.value as any)}>
          <option value="all">All Priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <select className="nova-input !py-2 text-sm" value={filterStatus} onChange={e => setFilterStatus(e.target.value as any)}>
          <option value="all">All Status</option>
          <option value="todo">To Do</option>
          <option value="inprogress">In Progress</option>
          <option value="done">Done</option>
        </select>
      </div>

      {/* List View */}
      {view === 'list' && (
        <div className="space-y-2">
          <AnimatePresence>
            {filtered.length === 0 ? (
              <div className="text-center py-16 text-[var(--fg-muted)]">
                <CheckCircle2 size={40} className="mx-auto mb-3 opacity-30" />
                <p>No tasks found.</p>
              </div>
            ) : filtered.map(task => (
              <motion.div key={task.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }}
                className="nova-card flex items-start gap-4 hover:border-[var(--accent)]/30 transition-colors">
                <button onClick={() => updateTask(task.id, { status: task.status === 'done' ? 'todo' : 'done' })} className="mt-0.5 shrink-0">
                  {task.status === 'done' ? <CheckCircle2 size={20} className="text-[var(--accent)]" /> : <Circle size={20} className="text-[var(--fg-muted)]" />}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-sm font-medium text-[var(--fg)] ${task.status === 'done' ? 'line-through opacity-50' : ''}`}>{task.title}</span>
                    {task.subject && <span className="text-xs bg-[var(--border)] text-[var(--fg-muted)] px-2 py-0.5 rounded-full">{task.subject}</span>}
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${priorityColors[task.priority]}`}>{task.priority}</span>
                  </div>
                  {task.description && <p className="text-xs text-[var(--fg-muted)] mt-1 truncate">{task.description}</p>}
                  <div className="flex items-center gap-3 mt-2">
                    {task.dueDate && <span className="text-xs text-[var(--fg-muted)] flex items-center gap-1"><Clock size={11} />{format(parseISO(task.dueDate), 'MMM d')}</span>}
                    <select value={task.status} onChange={e => updateTask(task.id, { status: e.target.value as TaskStatus })}
                      className="text-xs bg-transparent text-[var(--fg-muted)] outline-none cursor-pointer">
                      <option value="todo">To Do</option>
                      <option value="inprogress">In Progress</option>
                      <option value="done">Done</option>
                    </select>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={() => openEdit(task)} className="p-1.5 rounded-lg hover:bg-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)] transition-colors"><Edit3 size={14} /></button>
                  <button onClick={() => deleteTask(task.id)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-[var(--fg-muted)] hover:text-red-400 transition-colors"><Trash2 size={14} /></button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Kanban View */}
      {view === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {kanbanCols.map(col => (
            <div key={col} className="bg-[var(--card)] rounded-xl border border-[var(--border)] p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-sm text-[var(--fg)]">{statusLabels[col]}</h3>
                <span className="text-xs bg-[var(--border)] text-[var(--fg-muted)] px-2 py-0.5 rounded-full">{filtered.filter(t => t.status === col).length}</span>
              </div>
              <div className="space-y-2">
                {filtered.filter(t => t.status === col).map(task => (
                  <div key={task.id} className="p-3 bg-[var(--bg)] rounded-lg border border-[var(--border)] group">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm text-[var(--fg)] font-medium">{task.title}</span>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => openEdit(task)} className="p-1 rounded hover:bg-[var(--border)] text-[var(--fg-muted)]"><Edit3 size={12} /></button>
                        <button onClick={() => deleteTask(task.id)} className="p-1 rounded hover:bg-red-500/10 text-[var(--fg-muted)] hover:text-red-400"><Trash2 size={12} /></button>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`text-xs px-1.5 py-0.5 rounded border ${priorityColors[task.priority]}`}>{task.priority}</span>
                      {task.dueDate && <span className="text-xs text-[var(--fg-muted)]">{format(parseISO(task.dueDate), 'MMM d')}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Form Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={e => { if (e.target === e.currentTarget) setShowForm(false); }}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[var(--card)] rounded-2xl p-6 w-full max-w-md border border-[var(--border)]">
              <h3 className="font-semibold text-[var(--fg)] text-lg mb-4">{editId ? 'Edit Task' : 'New Task'}</h3>
              <div className="space-y-3">
                <input className="nova-input" placeholder="Task title *" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
                <textarea className="nova-input" rows={2} placeholder="Description (optional)" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
                <input className="nova-input" placeholder="Subject" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} />
                <div className="grid grid-cols-2 gap-2">
                  <input type="date" className="nova-input" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} />
                  <select className="nova-input" value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value as Priority })}>
                    <option value="high">High Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="low">Low Priority</option>
                  </select>
                </div>
                <select className="nova-input" value={form.status} onChange={e => setForm({ ...form, status: e.target.value as TaskStatus })}>
                  <option value="todo">To Do</option>
                  <option value="inprogress">In Progress</option>
                  <option value="done">Done</option>
                </select>
              </div>
              <div className="flex gap-2 mt-5">
                <button onClick={() => setShowForm(false)} className="flex-1 py-2 rounded-lg border border-[var(--border)] text-[var(--fg-muted)] text-sm hover:text-[var(--fg)] transition-colors">Cancel</button>
                <button onClick={handleSubmit} className="flex-1 py-2 rounded-lg bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)] text-white text-sm font-semibold hover:opacity-90 transition-opacity">
                  {editId ? 'Update' : 'Add Task'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
