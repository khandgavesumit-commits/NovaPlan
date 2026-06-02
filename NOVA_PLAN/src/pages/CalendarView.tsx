import { useState, useMemo } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, parseISO, isSameDay, addMonths, subMonths, startOfWeek, endOfWeek, addWeeks, subWeeks } from 'date-fns';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore, Task } from '../store/useStore';

const priorityDot: Record<string, string> = {
  high: 'bg-red-400',
  medium: 'bg-amber-400',
  low: 'bg-green-400',
};

export default function CalendarView() {
  const { tasks, addTask, updateTask } = useStore();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'high' | 'medium' | 'low'>('medium');

  const monthDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentDate), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(currentDate), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, [currentDate]);

  const weekDays = useMemo(() => {
    const start = startOfWeek(currentDate, { weekStartsOn: 1 });
    const end = endOfWeek(currentDate, { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, [currentDate]);

  const days = viewMode === 'month' ? monthDays : weekDays;

  const getTasksForDay = (date: Date) => tasks.filter(t => t.dueDate && isSameDay(parseISO(t.dueDate), date));

  const handleDayClick = (date: Date) => {
    setSelectedDate(date);
    setShowAddTask(false);
  };

  const handleAddTask = () => {
    if (!newTaskTitle.trim() || !selectedDate) return;
    addTask({ title: newTaskTitle, priority: newTaskPriority, status: 'todo', dueDate: format(selectedDate, 'yyyy-MM-dd') });
    setNewTaskTitle('');
    setShowAddTask(false);
  };

  const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--fg)]">Calendar</h1>
          <p className="text-sm text-[var(--fg-muted)] mt-0.5">{format(currentDate, 'MMMM yyyy')}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-[var(--card)] border border-[var(--border)] rounded-lg p-1">
            {(['month', 'week'] as const).map(m => (
              <button key={m} onClick={() => setViewMode(m)}
                className={`px-3 py-1 rounded-md text-sm font-medium transition-all capitalize ${
                  viewMode === m ? 'bg-[var(--accent)] text-white' : 'text-[var(--fg-muted)] hover:text-[var(--fg)]'
                }`}>{m}</button>
            ))}
          </div>
          <button onClick={() => viewMode === 'month' ? setCurrentDate(subMonths(currentDate, 1)) : setCurrentDate(subWeeks(currentDate, 1))}
            className="p-2 rounded-lg border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)] transition-colors">
            <ChevronLeft size={16} />
          </button>
          <button onClick={() => setCurrentDate(new Date())} className="px-3 py-1.5 text-xs rounded-lg border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)] transition-colors">Today</button>
          <button onClick={() => viewMode === 'month' ? setCurrentDate(addMonths(currentDate, 1)) : setCurrentDate(addWeeks(currentDate, 1))}
            className="p-2 rounded-lg border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)] transition-colors">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar Grid */}
        <div className="lg:col-span-2 nova-card">
          <div className="grid grid-cols-7 mb-2">
            {dayLabels.map(d => (
              <div key={d} className="text-center text-xs font-semibold text-[var(--fg-muted)] py-2">{d}</div>
            ))}
          </div>
          <div className={`grid grid-cols-7 gap-1 ${viewMode === 'week' ? '' : ''}`}>
            {days.map((day, i) => {
              const dayTasks = getTasksForDay(day);
              const isCurrentMonth = isSameMonth(day, currentDate);
              const isSelected = selectedDate && isSameDay(day, selectedDate);
              const isTodayDate = isToday(day);
              return (
                <motion.button
                  key={i}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleDayClick(day)}
                  className={`relative p-1.5 rounded-lg text-left transition-all min-h-[${viewMode === 'week' ? '80px' : '60px'}] ${
                    isSelected ? 'bg-[var(--accent)]/20 border border-[var(--accent)]/50' :
                    isTodayDate ? 'bg-[var(--accent)]/10 border border-[var(--accent)]/30' :
                    'hover:bg-[var(--border)]/50 border border-transparent'
                  } ${!isCurrentMonth ? 'opacity-30' : ''}`}
                >
                  <span className={`text-xs font-medium block text-center ${
                    isTodayDate ? 'text-[var(--accent)] font-bold' : 'text-[var(--fg)]'
                  }`}>{format(day, 'd')}</span>
                  <div className="mt-1 space-y-0.5">
                    {dayTasks.slice(0, viewMode === 'week' ? 4 : 2).map(t => (
                      <div key={t.id} className={`text-[9px] px-1 py-0.5 rounded truncate ${
                        t.status === 'done' ? 'line-through opacity-50 bg-[var(--border)]' :
                        t.priority === 'high' ? 'bg-red-500/20 text-red-300' :
                        t.priority === 'medium' ? 'bg-amber-500/20 text-amber-300' :
                        'bg-green-500/20 text-green-300'
                      }`}>{t.title}</div>
                    ))}
                    {dayTasks.length > (viewMode === 'week' ? 4 : 2) && (
                      <div className="text-[9px] text-[var(--fg-muted)] px-1">+{dayTasks.length - (viewMode === 'week' ? 4 : 2)} more</div>
                    )}
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Day Detail */}
        <div className="nova-card">
          {selectedDate ? (
            <>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-[var(--fg)]">{format(selectedDate, 'EEEE')}</h3>
                  <p className="text-sm text-[var(--fg-muted)]">{format(selectedDate, 'MMMM d, yyyy')}</p>
                </div>
                <button onClick={() => setShowAddTask(!showAddTask)}
                  className="p-2 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] hover:bg-[var(--accent)]/20 transition-colors">
                  <Plus size={16} />
                </button>
              </div>

              <AnimatePresence>
                {showAddTask && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden mb-4">
                    <div className="space-y-2 pb-2">
                      <input className="nova-input text-sm" placeholder="Task title" value={newTaskTitle} onChange={e => setNewTaskTitle(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleAddTask()} />
                      <select className="nova-input text-sm" value={newTaskPriority} onChange={e => setNewTaskPriority(e.target.value as any)}>
                        <option value="high">High</option>
                        <option value="medium">Medium</option>
                        <option value="low">Low</option>
                      </select>
                      <button onClick={handleAddTask} className="w-full py-1.5 rounded-lg bg-[var(--accent)] text-white text-sm font-medium">Add Task</button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="space-y-2">
                {getTasksForDay(selectedDate).length === 0 ? (
                  <p className="text-sm text-[var(--fg-muted)] text-center py-8">No tasks this day.<br />Click + to add one.</p>
                ) : getTasksForDay(selectedDate).map(t => (
                  <div key={t.id} className="flex items-start gap-2 p-2.5 rounded-lg bg-[var(--bg)]/50 border border-[var(--border)]">
                    <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${priorityDot[t.priority]}`} />
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm text-[var(--fg)] ${t.status === 'done' ? 'line-through opacity-50' : ''}`}>{t.title}</p>
                      {t.subject && <p className="text-xs text-[var(--fg-muted)]">{t.subject}</p>}
                    </div>
                    <button onClick={() => updateTask(t.id, { status: t.status === 'done' ? 'todo' : 'done' })}
                      className={`text-xs px-2 py-0.5 rounded-full transition-colors ${
                        t.status === 'done' ? 'bg-[var(--accent)]/20 text-[var(--accent)]' : 'bg-[var(--border)] text-[var(--fg-muted)] hover:bg-[var(--accent)]/10'
                      }`}>{t.status === 'done' ? 'Done' : 'Mark done'}</button>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-16 text-[var(--fg-muted)]">
              <p className="text-sm">Select a date to view<br />or add tasks</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
