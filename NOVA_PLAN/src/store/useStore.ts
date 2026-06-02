import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { format, addDays, startOfWeek } from 'date-fns';

export type Priority = 'high' | 'medium' | 'low';
export type TaskStatus = 'todo' | 'inprogress' | 'done';

export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate?: string; // ISO date string
  priority: Priority;
  status: TaskStatus;
  subject?: string;
  createdAt: string;
  pomodoroLinked?: boolean;
}

export interface ClassEntry {
  id: string;
  subject: string;
  day: number; // 0=Mon, 6=Sun
  startTime: string; // HH:MM
  endTime: string;
  location?: string;
  color: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  subject?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Habit {
  id: string;
  name: string;
  icon: string;
  color: string;
  completedDates: string[]; // ISO date strings
  streak: number;
  createdAt: string;
}

export interface StudyGoal {
  id: string;
  subject: string;
  targetHours: number;
  completedHours: number;
  deadline?: string;
  color: string;
}

export interface Reminder {
  id: string;
  title: string;
  datetime: string;
  enabled: boolean;
  triggered: boolean;
}

export interface PomodoroSession {
  taskId?: string;
  workMinutes: number;
  breakMinutes: number;
  longBreakMinutes: number;
  sessionsBeforeLongBreak: number;
  completedSessions: number;
}

interface AppStore {
  // Tasks
  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;

  // Classes
  classes: ClassEntry[];
  addClass: (entry: Omit<ClassEntry, 'id'>) => void;
  updateClass: (id: string, updates: Partial<ClassEntry>) => void;
  deleteClass: (id: string) => void;

  // Notes
  notes: Note[];
  addNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateNote: (id: string, updates: Partial<Note>) => void;
  deleteNote: (id: string) => void;

  // Habits
  habits: Habit[];
  addHabit: (habit: Omit<Habit, 'id' | 'createdAt' | 'completedDates' | 'streak'>) => void;
  toggleHabitDate: (id: string, date: string) => void;
  deleteHabit: (id: string) => void;

  // Study Goals
  goals: StudyGoal[];
  addGoal: (goal: Omit<StudyGoal, 'id'>) => void;
  updateGoal: (id: string, updates: Partial<StudyGoal>) => void;
  deleteGoal: (id: string) => void;

  // Reminders
  reminders: Reminder[];
  addReminder: (reminder: Omit<Reminder, 'id' | 'triggered'>) => void;
  updateReminder: (id: string, updates: Partial<Reminder>) => void;
  deleteReminder: (id: string) => void;
  markReminderTriggered: (id: string) => void;

  // Pomodoro
  pomodoro: PomodoroSession;
  updatePomodoro: (updates: Partial<PomodoroSession>) => void;

  // UI
  activeView: string;
  setActiveView: (view: string) => void;
  userName: string;
  setUserName: (name: string) => void;
  onboarded: boolean;
  setOnboarded: (v: boolean) => void;
}

const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

const computeStreak = (dates: string[]): number => {
  if (dates.length === 0) return 0;
  const sorted = [...dates].sort().reverse();
  const today = format(new Date(), 'yyyy-MM-dd');
  if (sorted[0] !== today) return 0;
  let streak = 1;
  for (let i = 1; i < sorted.length; i++) {
    const expected = format(addDays(new Date(sorted[0]), -i), 'yyyy-MM-dd');
    if (sorted[i] === expected) streak++;
    else break;
  }
  return streak;
};

export const useStore = create<AppStore>()(
  persist(
    (set) => ({
      tasks: [],
      addTask: (task) => set((s) => ({ tasks: [...s.tasks, { ...task, id: uid(), createdAt: new Date().toISOString() }] })),
      updateTask: (id, updates) => set((s) => ({ tasks: s.tasks.map(t => t.id === id ? { ...t, ...updates } : t) })),
      deleteTask: (id) => set((s) => ({ tasks: s.tasks.filter(t => t.id !== id) })),

      classes: [],
      addClass: (entry) => set((s) => ({ classes: [...s.classes, { ...entry, id: uid() }] })),
      updateClass: (id, updates) => set((s) => ({ classes: s.classes.map(c => c.id === id ? { ...c, ...updates } : c) })),
      deleteClass: (id) => set((s) => ({ classes: s.classes.filter(c => c.id !== id) })),

      notes: [],
      addNote: (note) => set((s) => ({ notes: [...s.notes, { ...note, id: uid(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }] })),
      updateNote: (id, updates) => set((s) => ({ notes: s.notes.map(n => n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n) })),
      deleteNote: (id) => set((s) => ({ notes: s.notes.filter(n => n.id !== id) })),

      habits: [],
      addHabit: (habit) => set((s) => ({ habits: [...s.habits, { ...habit, id: uid(), createdAt: new Date().toISOString(), completedDates: [], streak: 0 }] })),
      toggleHabitDate: (id, date) => set((s) => ({
        habits: s.habits.map(h => {
          if (h.id !== id) return h;
          const has = h.completedDates.includes(date);
          const newDates = has ? h.completedDates.filter(d => d !== date) : [...h.completedDates, date];
          return { ...h, completedDates: newDates, streak: computeStreak(newDates) };
        })
      })),
      deleteHabit: (id) => set((s) => ({ habits: s.habits.filter(h => h.id !== id) })),

      goals: [],
      addGoal: (goal) => set((s) => ({ goals: [...s.goals, { ...goal, id: uid() }] })),
      updateGoal: (id, updates) => set((s) => ({ goals: s.goals.map(g => g.id === id ? { ...g, ...updates } : g) })),
      deleteGoal: (id) => set((s) => ({ goals: s.goals.filter(g => g.id !== id) })),

      reminders: [],
      addReminder: (r) => set((s) => ({ reminders: [...s.reminders, { ...r, id: uid(), triggered: false }] })),
      updateReminder: (id, updates) => set((s) => ({ reminders: s.reminders.map(r => r.id === id ? { ...r, ...updates } : r) })),
      deleteReminder: (id) => set((s) => ({ reminders: s.reminders.filter(r => r.id !== id) })),
      markReminderTriggered: (id) => set((s) => ({ reminders: s.reminders.map(r => r.id === id ? { ...r, triggered: true } : r) })),

      pomodoro: {
        workMinutes: 25,
        breakMinutes: 5,
        longBreakMinutes: 15,
        sessionsBeforeLongBreak: 4,
        completedSessions: 0,
      },
      updatePomodoro: (updates) => set((s) => ({ pomodoro: { ...s.pomodoro, ...updates } })),

      activeView: 'dashboard',
      setActiveView: (view) => set({ activeView: view }),
      userName: '',
      setUserName: (name) => set({ userName: name }),
      onboarded: false,
      setOnboarded: (v) => set({ onboarded: v }),
    }),
    { name: 'nova-plan-storage' }
  )
);
