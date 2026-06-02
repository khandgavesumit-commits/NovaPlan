import { LayoutDashboard, CheckSquare, Calendar, Timer, Repeat } from 'lucide-react';
import { useStore } from '../store/useStore';
import { motion } from 'framer-motion';

const mobileItems = [
  { id: 'dashboard', icon: LayoutDashboard, label: 'Home' },
  { id: 'tasks', icon: CheckSquare, label: 'Tasks' },
  { id: 'calendar', icon: Calendar, label: 'Calendar' },
  { id: 'pomodoro', icon: Timer, label: 'Focus' },
  { id: 'habits', icon: Repeat, label: 'Habits' },
];

export default function MobileNav() {
  const { activeView, setActiveView } = useStore();
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-[var(--sidebar-bg)] border-t border-[var(--border)] flex md:hidden z-50">
      {mobileItems.map(({ id, icon: Icon, label }) => (
        <button
          key={id}
          onClick={() => setActiveView(id)}
          className="flex-1 flex flex-col items-center justify-center py-2 gap-0.5 relative"
        >
          {activeView === id && (
            <motion.div
              layoutId="mobile-indicator"
              className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-[var(--accent)] rounded-full"
            />
          )}
          <Icon size={20} className={activeView === id ? 'text-[var(--accent)]' : 'text-[var(--fg-muted)]'} />
          <span className={`text-[10px] ${activeView === id ? 'text-[var(--accent)] font-semibold' : 'text-[var(--fg-muted)]'}`}>{label}</span>
        </button>
      ))}
    </nav>
  );
}
