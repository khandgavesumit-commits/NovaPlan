import { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, RotateCcw, Settings, CheckCircle2, Coffee, Timer } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/useStore';

type Phase = 'work' | 'break' | 'longbreak';

export default function Pomodoro() {
  const { pomodoro, updatePomodoro, tasks } = useStore();
  const [phase, setPhase] = useState<Phase>('work');
  const [secondsLeft, setSecondsLeft] = useState(pomodoro.workMinutes * 60);
  const [running, setRunning] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [linkedTask, setLinkedTask] = useState<string>('');
  const [sessionCount, setSessionCount] = useState(0);
  const [settings, setSettings] = useState({ ...pomodoro });
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioRef = useRef<AudioContext | null>(null);

  const totalSeconds = phase === 'work' ? pomodoro.workMinutes * 60 : phase === 'break' ? pomodoro.breakMinutes * 60 : pomodoro.longBreakMinutes * 60;
  const progress = 1 - secondsLeft / totalSeconds;

  const playAlert = useCallback(() => {
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 800;
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.5);
    } catch {}
  }, []);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft(s => {
          if (s <= 1) {
            clearInterval(intervalRef.current!);
            setRunning(false);
            playAlert();
            if (phase === 'work') {
              const newCount = sessionCount + 1;
              setSessionCount(newCount);
              updatePomodoro({ completedSessions: pomodoro.completedSessions + 1 });
              if (newCount % pomodoro.sessionsBeforeLongBreak === 0) {
                setPhase('longbreak');
                return pomodoro.longBreakMinutes * 60;
              } else {
                setPhase('break');
                return pomodoro.breakMinutes * 60;
              }
            } else {
              setPhase('work');
              return pomodoro.workMinutes * 60;
            }
          }
          return s - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running, phase, sessionCount, pomodoro, playAlert, updatePomodoro]);

  const reset = () => {
    setRunning(false);
    setPhase('work');
    setSecondsLeft(pomodoro.workMinutes * 60);
  };

  const switchPhase = (p: Phase) => {
    setRunning(false);
    setPhase(p);
    setSecondsLeft(p === 'work' ? pomodoro.workMinutes * 60 : p === 'break' ? pomodoro.breakMinutes * 60 : pomodoro.longBreakMinutes * 60);
  };

  const applySettings = () => {
    updatePomodoro(settings);
    setSecondsLeft(settings.workMinutes * 60);
    setPhase('work');
    setRunning(false);
    setShowSettings(false);
  };

  const mins = Math.floor(secondsLeft / 60).toString().padStart(2, '0');
  const secs = (secondsLeft % 60).toString().padStart(2, '0');

  const phaseColors = {
    work: { from: 'var(--accent)', to: 'var(--accent2)', label: 'Focus Time', icon: Timer },
    break: { from: '#10b981', to: '#34d399', label: 'Short Break', icon: Coffee },
    longbreak: { from: '#3b82f6', to: '#60a5fa', label: 'Long Break', icon: Coffee },
  };
  const current = phaseColors[phase];
  const PhaseIcon = current.icon;

  const circumference = 2 * Math.PI * 120;

  const pendingTasks = tasks.filter(t => t.status !== 'done');

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--fg)]">Pomodoro Timer</h1>
          <p className="text-sm text-[var(--fg-muted)] mt-0.5">{pomodoro.completedSessions} sessions completed today</p>
        </div>
        <button onClick={() => setShowSettings(true)} className="p-2 rounded-lg border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)] transition-colors">
          <Settings size={18} />
        </button>
      </div>

      {/* Phase selector */}
      <div className="flex bg-[var(--card)] border border-[var(--border)] rounded-xl p-1 mb-8">
        {(['work', 'break', 'longbreak'] as Phase[]).map(p => (
          <button key={p} onClick={() => switchPhase(p)}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all capitalize ${
              phase === p ? 'bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)] text-white' : 'text-[var(--fg-muted)] hover:text-[var(--fg)]'
            }`}>
            {p === 'longbreak' ? 'Long Break' : p === 'break' ? 'Short Break' : 'Focus'}
          </button>
        ))}
      </div>

      {/* Timer circle */}
      <div className="flex flex-col items-center mb-8">
        <div className="relative w-72 h-72">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 280 280">
            <circle cx="140" cy="140" r="120" fill="none" stroke="var(--border)" strokeWidth="8" />
            <motion.circle
              cx="140" cy="140" r="120"
              fill="none"
              stroke="url(#timerGrad)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - progress)}
              transition={{ duration: 0.5 }}
            />
            <defs>
              <linearGradient id="timerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={`var(--accent)`} />
                <stop offset="100%" stopColor={`var(--accent2)`} />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <PhaseIcon size={24} className="text-[var(--accent)] mb-2" />
            <div className="text-6xl font-bold text-[var(--fg)] font-mono tracking-tight">{mins}:{secs}</div>
            <div className="text-sm text-[var(--fg-muted)] mt-1">{current.label}</div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-4 mt-6">
          <button onClick={reset} className="p-3 rounded-full border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)] transition-colors">
            <RotateCcw size={20} />
          </button>
          <button onClick={() => setRunning(!running)}
            className="w-16 h-16 rounded-full bg-gradient-to-br from-[var(--accent)] to-[var(--accent2)] text-white flex items-center justify-center shadow-lg shadow-[var(--accent)]/30 hover:scale-105 transition-transform">
            {running ? <Pause size={28} /> : <Play size={28} className="ml-1" />}
          </button>
          <div className="w-12 h-12" />
        </div>
      </div>

      {/* Session dots */}
      <div className="flex justify-center gap-2 mb-8">
        {Array.from({ length: pomodoro.sessionsBeforeLongBreak }).map((_, i) => (
          <div key={i} className={`w-3 h-3 rounded-full transition-all ${
            i < (sessionCount % pomodoro.sessionsBeforeLongBreak) ? 'bg-[var(--accent)] scale-110' : 'bg-[var(--border)]'
          }`} />
        ))}
      </div>

      {/* Link to task */}
      {pendingTasks.length > 0 && (
        <div className="nova-card">
          <label className="text-sm font-medium text-[var(--fg)] block mb-2">Working on...</label>
          <select className="nova-input" value={linkedTask} onChange={e => setLinkedTask(e.target.value)}>
            <option value="">Select a task (optional)</option>
            {pendingTasks.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
          </select>
          {linkedTask && (
            <div className="mt-2 flex items-center gap-2 text-xs text-[var(--accent)]">
              <CheckCircle2 size={12} />
              Linked to: {pendingTasks.find(t => t.id === linkedTask)?.title}
            </div>
          )}
        </div>
      )}

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={e => { if (e.target === e.currentTarget) setShowSettings(false); }}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[var(--card)] rounded-2xl p-6 w-full max-w-sm border border-[var(--border)]">
              <h3 className="font-semibold text-[var(--fg)] text-lg mb-4">Timer Settings</h3>
              <div className="space-y-4">
                {[{ key: 'workMinutes', label: 'Focus Duration (min)', min: 1, max: 90 },
                  { key: 'breakMinutes', label: 'Short Break (min)', min: 1, max: 30 },
                  { key: 'longBreakMinutes', label: 'Long Break (min)', min: 5, max: 60 },
                  { key: 'sessionsBeforeLongBreak', label: 'Sessions before long break', min: 2, max: 8 }]
                  .map(({ key, label, min, max }) => (
                    <div key={key}>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-sm text-[var(--fg)]">{label}</label>
                        <span className="text-sm font-bold text-[var(--accent)]">{settings[key as keyof typeof settings]}</span>
                      </div>
                      <input type="range" min={min} max={max} value={settings[key as keyof typeof settings] as number}
                        onChange={e => setSettings({ ...settings, [key]: parseInt(e.target.value) })}
                        className="w-full accent-[var(--accent)]" />
                    </div>
                  ))}
              </div>
              <div className="flex gap-2 mt-5">
                <button onClick={() => setShowSettings(false)} className="flex-1 py-2 rounded-lg border border-[var(--border)] text-[var(--fg-muted)] text-sm">Cancel</button>
                <button onClick={applySettings} className="flex-1 py-2 rounded-lg bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)] text-white text-sm font-semibold">Apply</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
