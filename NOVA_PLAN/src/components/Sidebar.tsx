import { motion } from 'framer-motion';
import {
  LayoutDashboard, CheckSquare, Calendar, Clock, BookOpen,
  Repeat, Timer, Target, Bell, ChevronLeft, ChevronRight, Sparkles
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { useState } from 'react';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'timetable', label: 'Timetable', icon: Clock },
  { id: 'notes', label: 'Notes', icon: BookOpen },
  { id: 'habits', label: 'Habits', icon: Repeat },
  { id: 'pomodoro', label: 'Pomodoro', icon: Timer },
  { id: 'goals', label: 'Study Goals', icon: Target },
  { id: 'reminders', label: 'Reminders', icon: Bell },
];

export default function Sidebar() {
  const { activeView, setActiveView, userName } = useStore();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <motion.aside
      animate={{ width: collapsed ? 64 : 220 }}
      transition={{ duration: 0.25, ease: 'easeInOut' }}
      className="relative flex flex-col bg-[var(--sidebar-bg)] border-r border-[var(--border)] h-screen overflow-hidden shrink-0 z-20"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-[var(--border)]">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--accent)] to-[var(--accent2)] flex items-center justify-center shrink-0">
          <Sparkles size={16} className="text-white" />
        </div>
        {!collapsed && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="font-bold text-[var(--fg)] tracking-tight text-base"
          >
            NOVA<span className="text-[var(--accent)]">_PLAN</span>
          </motion.span>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 overflow-y-auto">
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveView(id)}
            className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-all relative group ${
              activeView === id
                ? 'text-[var(--accent)] font-semibold'
                : 'text-[var(--fg-muted)] hover:text-[var(--fg)]'
            }`}
          >
            {activeView === id && (
              <motion.div
                layoutId="sidebar-indicator"
                className="absolute inset-0 bg-[var(--accent)]/10 rounded-lg mx-2"
                transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
              />
            )}
            <Icon size={18} className="shrink-0 relative z-10" />
            {!collapsed && (
              <span className="relative z-10 whitespace-nowrap">{label}</span>
            )}
          </button>
        ))}
      </nav>

      {/* User */}
      {!collapsed && userName && (
        <div className="px-4 py-3 border-t border-[var(--border)]">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[var(--accent)] to-[var(--accent2)] flex items-center justify-center text-white text-xs font-bold">
              {userName[0]?.toUpperCase()}
            </div>
            <span className="text-xs text-[var(--fg-muted)] truncate">{userName}</span>
          </div>
        </div>
      )}

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[var(--sidebar-bg)] border border-[var(--border)] flex items-center justify-center text-[var(--fg-muted)] hover:text-[var(--accent)] transition-colors z-30"
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>
    </motion.aside>
  );
}
