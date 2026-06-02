import { useStore } from './store/useStore';
import Sidebar from './components/Sidebar';
import MobileNav from './components/MobileNav';
import QuickAdd from './components/QuickAdd';
import Onboarding from './pages/Onboarding';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import CalendarView from './pages/CalendarView';
import Timetable from './pages/Timetable';
import Notes from './pages/Notes';
import Habits from './pages/Habits';
import Pomodoro from './pages/Pomodoro';
import Goals from './pages/Goals';
import Reminders from './pages/Reminders';
import { AnimatePresence, motion } from 'framer-motion';

const pages: Record<string, React.ComponentType> = {
  dashboard: Dashboard,
  tasks: Tasks,
  calendar: CalendarView,
  timetable: Timetable,
  notes: Notes,
  habits: Habits,
  pomodoro: Pomodoro,
  goals: Goals,
  reminders: Reminders,
};

export default function App() {
  const { onboarded, activeView } = useStore();

  if (!onboarded) return <Onboarding />;

  const PageComponent = pages[activeView] || Dashboard;

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--bg)]">
      {/* Sidebar - desktop only */}
      <div className="hidden md:flex">
        <Sidebar />
      </div>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto pb-20 md:pb-0 relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className={`h-full ${activeView === 'notes' ? 'flex flex-col' : ''}`}
          >
            <PageComponent />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Mobile bottom nav */}
      <MobileNav />

      {/* Global Quick Add */}
      <QuickAdd />
    </div>
  );
}
