import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, CheckSquare, Clock, Repeat, Timer, Target, ArrowRight } from 'lucide-react';
import { useStore } from '../store/useStore';

const features = [
  { icon: CheckSquare, label: 'Task Manager', desc: 'Organize tasks with priority & due dates', color: 'text-blue-400' },
  { icon: Clock, label: 'Timetable', desc: 'Weekly class schedule at a glance', color: 'text-purple-400' },
  { icon: Repeat, label: 'Habit Tracker', desc: 'Build streaks & daily check-ins', color: 'text-orange-400' },
  { icon: Timer, label: 'Pomodoro', desc: 'Focus sessions with customizable timers', color: 'text-red-400' },
  { icon: Target, label: 'Study Goals', desc: 'Track hours by subject', color: 'text-emerald-400' },
];

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const { setUserName, setOnboarded, addTask, addClass, addHabit } = useStore();

  const handleFinish = () => {
    if (name.trim()) setUserName(name.trim());
    // Seed some sample data
    addTask({ title: 'Read Chapter 5 – Biology', priority: 'high', status: 'todo', dueDate: new Date().toISOString().split('T')[0], subject: 'Biology' });
    addTask({ title: 'Complete Math Assignment', priority: 'medium', status: 'todo', dueDate: new Date().toISOString().split('T')[0], subject: 'Math' });
    addTask({ title: 'Review lecture notes', priority: 'low', status: 'inprogress', subject: 'Physics' });
    addClass({ subject: 'Mathematics', day: 0, startTime: '09:00', endTime: '10:30', location: 'Room 101', color: '#6366f1' });
    addClass({ subject: 'Physics', day: 1, startTime: '11:00', endTime: '12:30', location: 'Lab B', color: '#8b5cf6' });
    addClass({ subject: 'Biology', day: 2, startTime: '14:00', endTime: '15:30', location: 'Room 205', color: '#10b981' });
    addClass({ subject: 'English', day: 3, startTime: '10:00', endTime: '11:30', location: 'Room 302', color: '#f59e0b' });
    addHabit({ name: 'Read for 30 mins', icon: '📚', color: '#6366f1' });
    addHabit({ name: 'Morning exercise', icon: '🏃', color: '#10b981' });
    addHabit({ name: 'Review notes', icon: '✍️', color: '#f59e0b' });
    setOnboarded(true);
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center p-6">
      <div className="w-full max-w-lg">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div key="welcome" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="text-center">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[var(--accent)] to-[var(--accent2)] flex items-center justify-center mx-auto mb-6 shadow-lg shadow-[var(--accent)]/30">
                <Sparkles size={36} className="text-white" />
              </div>
              <h1 className="text-4xl font-bold text-[var(--fg)] mb-2">NOVA<span className="text-[var(--accent)]">_PLAN</span></h1>
              <p className="text-[var(--fg-muted)] text-lg mb-8">Your all-in-one student productivity platform</p>
              <div className="grid grid-cols-1 gap-3 mb-8 text-left">
                {features.map(({ icon: Icon, label, desc, color }) => (
                  <div key={label} className="flex items-center gap-3 p-3 rounded-xl bg-[var(--card)] border border-[var(--border)]">
                    <Icon size={20} className={color} />
                    <div>
                      <div className="text-sm font-semibold text-[var(--fg)]">{label}</div>
                      <div className="text-xs text-[var(--fg-muted)]">{desc}</div>
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={() => setStep(1)}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)] text-white font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity">
                Get Started <ArrowRight size={18} />
              </button>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div key="name" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="text-center">
              <div className="text-5xl mb-6">👋</div>
              <h2 className="text-2xl font-bold text-[var(--fg)] mb-2">What's your name?</h2>
              <p className="text-[var(--fg-muted)] mb-8">We'll personalize your dashboard</p>
              <input
                className="nova-input text-center text-lg mb-6 w-full"
                placeholder="Your name..."
                value={name}
                onChange={e => setName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleFinish()}
                autoFocus
              />
              <div className="flex gap-3">
                <button onClick={() => setStep(0)} className="flex-1 py-3 rounded-xl border border-[var(--border)] text-[var(--fg-muted)] font-medium hover:text-[var(--fg)] transition-colors">Back</button>
                <button onClick={handleFinish}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)] text-white font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity">
                  Launch App <ArrowRight size={18} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
