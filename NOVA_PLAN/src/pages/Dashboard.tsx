import { useMemo } from 'react';
import { format, isToday, parseISO, startOfWeek, addDays } from 'date-fns';
import { CheckSquare, Clock, Repeat, Timer, Target, TrendingUp, Flame, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';

const priorityColor: Record<string, string> = {
  high: 'bg-red-500/20 text-red-400 border-red-500/30',
  medium: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  low: 'bg-green-500/20 text-green-400 border-green-500/30',
};

export default function Dashboard() {
  const { tasks, classes, habits, goals, pomodoro, userName, setActiveView } = useStore();

  const today = format(new Date(), 'yyyy-MM-dd');
  const dayOfWeek = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1;

  const todayTasks = useMemo(() => tasks.filter(t => t.dueDate === today && t.status !== 'done').slice(0, 5), [tasks, today]);
  const todayClasses = useMemo(() => classes.filter(c => c.day === dayOfWeek).sort((a, b) => a.startTime.localeCompare(b.startTime)), [classes, dayOfWeek]);
  const todayHabits = useMemo(() => habits.map(h => ({ ...h, done: h.completedDates.includes(today) })), [habits, today]);
  const completedToday = useMemo(() => tasks.filter(t => t.dueDate === today && t.status === 'done').length, [tasks, today]);
  const totalToday = useMemo(() => tasks.filter(t => t.dueDate === today).length, [tasks, today]);
  const totalStreak = useMemo(() => Math.max(...habits.map(h => h.streak), 0), [habits]);

  const cards = [
    { label: "Today's Tasks", value: `${completedToday}/${totalToday}`, icon: CheckSquare, color: 'from-blue-500/20 to-blue-600/10', iconColor: 'text-blue-400', view: 'tasks' },
    { label: 'Classes Today', value: todayClasses.length, icon: Clock, color: 'from-purple-500/20 to-purple-600/10', iconColor: 'text-purple-400', view: 'timetable' },
    { label: 'Best Streak', value: `${totalStreak}d`, icon: Flame, color: 'from-orange-500/20 to-orange-600/10', iconColor: 'text-orange-400', view: 'habits' },
    { label: 'Study Goals', value: goals.length, icon: Target, color: 'from-emerald-500/20 to-emerald-600/10', iconColor: 'text-emerald-400', view: 'goals' },
  ];

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-[var(--fg-muted)] text-sm">{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
        <h1 className="text-2xl font-bold text-[var(--fg)] mt-1">
          {userName ? `Good ${new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, ${userName} 👋` : 'Welcome to NOVA_PLAN'}
        </h1>
      </motion.div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(({ label, value, icon: Icon, color, iconColor, view }, i) => (
          <motion.button
            key={label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            onClick={() => setActiveView(view)}
            className={`nova-card bg-gradient-to-br ${color} text-left hover:scale-[1.02] transition-transform`}
          >
            <Icon size={20} className={iconColor} />
            <div className="mt-3">
              <div className="text-2xl font-bold text-[var(--fg)]">{value}</div>
              <div className="text-xs text-[var(--fg-muted)] mt-0.5">{label}</div>
            </div>
          </motion.button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Tasks */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="nova-card lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-[var(--fg)] flex items-center gap-2"><CheckSquare size={16} className="text-blue-400" />Today's Tasks</h2>
            <button onClick={() => setActiveView('tasks')} className="text-xs text-[var(--accent)] hover:underline">View all</button>
          </div>
          {todayTasks.length === 0 ? (
            <div className="text-center py-8 text-[var(--fg-muted)] text-sm">
              <CheckSquare size={32} className="mx-auto mb-2 opacity-30" />
              No tasks due today. Great job!
            </div>
          ) : (
            <div className="space-y-2">
              {todayTasks.map(task => (
                <div key={task.id} className="flex items-center gap-3 p-3 rounded-lg bg-[var(--bg)]/50 border border-[var(--border)]">
                  <div className={`w-2 h-2 rounded-full ${task.priority === 'high' ? 'bg-red-400' : task.priority === 'medium' ? 'bg-amber-400' : 'bg-green-400'}`} />
                  <span className="flex-1 text-sm text-[var(--fg)] truncate">{task.title}</span>
                  {task.subject && <span className="text-xs text-[var(--fg-muted)] bg-[var(--border)] px-2 py-0.5 rounded-full">{task.subject}</span>}
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${priorityColor[task.priority]}`}>{task.priority}</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Today's Classes */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="nova-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-[var(--fg)] flex items-center gap-2"><Clock size={16} className="text-purple-400" />Classes Today</h2>
            <button onClick={() => setActiveView('timetable')} className="text-xs text-[var(--accent)] hover:underline">View all</button>
          </div>
          {todayClasses.length === 0 ? (
            <div className="text-center py-8 text-[var(--fg-muted)] text-sm">
              <Clock size={32} className="mx-auto mb-2 opacity-30" />
              No classes today.
            </div>
          ) : (
            <div className="space-y-2">
              {todayClasses.map(cls => (
                <div key={cls.id} className="flex items-center gap-3 p-2.5 rounded-lg border border-[var(--border)]">
                  <div className="w-1 self-stretch rounded-full" style={{ backgroundColor: cls.color }} />
                  <div>
                    <div className="text-sm font-medium text-[var(--fg)]">{cls.subject}</div>
                    <div className="text-xs text-[var(--fg-muted)]">{cls.startTime} – {cls.endTime}</div>
                    {cls.location && <div className="text-xs text-[var(--fg-muted)]">{cls.location}</div>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Habits */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="nova-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-[var(--fg)] flex items-center gap-2"><Repeat size={16} className="text-orange-400" />Today's Habits</h2>
            <button onClick={() => setActiveView('habits')} className="text-xs text-[var(--accent)] hover:underline">View all</button>
          </div>
          {todayHabits.length === 0 ? (
            <div className="text-center py-6 text-[var(--fg-muted)] text-sm"><Repeat size={28} className="mx-auto mb-2 opacity-30" />No habits yet.</div>
          ) : (
            <div className="space-y-2">
              {todayHabits.slice(0, 5).map(h => (
                <div key={h.id} className="flex items-center gap-3">
                  <span className="text-lg">{h.icon}</span>
                  <span className="flex-1 text-sm text-[var(--fg)]">{h.name}</span>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                    h.done ? 'bg-[var(--accent)] border-[var(--accent)]' : 'border-[var(--border)]'
                  }`}>
                    {h.done && <span className="text-white text-xs">✓</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Study Goals */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="nova-card lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-[var(--fg)] flex items-center gap-2"><Target size={16} className="text-emerald-400" />Study Goals</h2>
            <button onClick={() => setActiveView('goals')} className="text-xs text-[var(--accent)] hover:underline">Manage</button>
          </div>
          {goals.length === 0 ? (
            <div className="text-center py-6 text-[var(--fg-muted)] text-sm"><Target size={28} className="mx-auto mb-2 opacity-30" />No goals set yet.</div>
          ) : (
            <div className="space-y-3">
              {goals.slice(0, 4).map(g => (
                <div key={g.id}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-[var(--fg)] font-medium">{g.subject}</span>
                    <span className="text-xs text-[var(--fg-muted)]">{g.completedHours}h / {g.targetHours}h</span>
                  </div>
                  <div className="h-2 bg-[var(--border)] rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min((g.completedHours / g.targetHours) * 100, 100)}%` }}
                      transition={{ delay: 0.5, duration: 0.8 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: g.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* Pomodoro Quick Start */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
        className="nova-card bg-gradient-to-r from-[var(--accent)]/10 to-[var(--accent2)]/10 border-[var(--accent)]/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--accent)] to-[var(--accent2)] flex items-center justify-center">
              <Timer size={20} className="text-white" />
            </div>
            <div>
              <div className="font-semibold text-[var(--fg)]">Pomodoro Timer</div>
              <div className="text-xs text-[var(--fg-muted)]">{pomodoro.workMinutes}min work · {pomodoro.breakMinutes}min break · {pomodoro.completedSessions} sessions today</div>
            </div>
          </div>
          <button onClick={() => setActiveView('pomodoro')}
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)] text-white text-sm font-semibold hover:opacity-90 transition-opacity">
            Start Focus
          </button>
        </div>
      </motion.div>
    </div>
  );
}
