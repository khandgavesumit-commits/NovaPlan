import { useState, useMemo } from 'react';
import { Plus, Trash2, Search, BookOpen, Tag, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore, Note } from '../store/useStore';
import { format } from 'date-fns';

export default function Notes() {
  const { notes, addNote, updateNote, deleteNote } = useStore();
  const [search, setSearch] = useState('');
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [filterSubject, setFilterSubject] = useState('all');

  const subjects = useMemo(() => {
    const s = new Set(notes.map(n => n.subject).filter(Boolean));
    return Array.from(s) as string[];
  }, [notes]);

  const filtered = useMemo(() => notes.filter(n => {
    const matchSearch = n.title.toLowerCase().includes(search.toLowerCase()) || n.content.toLowerCase().includes(search.toLowerCase());
    const matchSubject = filterSubject === 'all' || n.subject === filterSubject;
    return matchSearch && matchSubject;
  }).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()), [notes, search, filterSubject]);

  const handleCreateNote = () => {
    if (!newTitle.trim()) return;
    addNote({ title: newTitle, content: '', subject: newSubject });
    setNewTitle('');
    setNewSubject('');
    setShowNew(false);
    // Select the newly created note
    setTimeout(() => {
      const latest = notes[notes.length - 1];
      if (latest) setSelectedNote(latest);
    }, 50);
  };

  const handleContentChange = (id: string, content: string) => {
    updateNote(id, { content });
    if (selectedNote?.id === id) setSelectedNote(prev => prev ? { ...prev, content } : null);
  };

  const subjectColors = ['text-blue-400', 'text-purple-400', 'text-green-400', 'text-amber-400', 'text-pink-400', 'text-cyan-400'];
  const getSubjectColor = (subject: string) => subjectColors[subjects.indexOf(subject) % subjectColors.length];

  return (
    <div className="flex h-full">
      {/* Sidebar */}
      <div className="w-72 shrink-0 border-r border-[var(--border)] flex flex-col h-full">
        <div className="p-4 border-b border-[var(--border)]">
          <div className="flex items-center justify-between mb-3">
            <h1 className="text-lg font-bold text-[var(--fg)]">Notes</h1>
            <button onClick={() => setShowNew(true)} className="p-2 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] hover:bg-[var(--accent)]/20 transition-colors">
              <Plus size={16} />
            </button>
          </div>
          <div className="flex items-center gap-2 nova-input !py-2">
            <Search size={13} className="text-[var(--fg-muted)] shrink-0" />
            <input className="flex-1 bg-transparent outline-none text-sm text-[var(--fg)] placeholder:text-[var(--fg-muted)]" placeholder="Search notes..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          {subjects.length > 0 && (
            <select className="nova-input !py-1.5 text-xs mt-2 w-full" value={filterSubject} onChange={e => setFilterSubject(e.target.value)}>
              <option value="all">All subjects</option>
              {subjects.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          )}
        </div>

        <div className="flex-1 overflow-y-auto py-2">
          <AnimatePresence>
            {filtered.length === 0 ? (
              <div className="text-center py-10 text-[var(--fg-muted)] text-sm px-4">
                <BookOpen size={28} className="mx-auto mb-2 opacity-30" />
                {notes.length === 0 ? 'No notes yet.' : 'No results.'}
              </div>
            ) : filtered.map(note => (
              <motion.button
                key={note.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedNote(note)}
                className={`w-full text-left px-4 py-3 border-b border-[var(--border)]/50 transition-colors ${
                  selectedNote?.id === note.id ? 'bg-[var(--accent)]/10' : 'hover:bg-[var(--border)]/30'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-medium text-[var(--fg)] truncate flex-1">{note.title}</span>
                  {note.subject && (
                    <span className={`text-[10px] shrink-0 ${getSubjectColor(note.subject)}`}>{note.subject}</span>
                  )}
                </div>
                <p className="text-xs text-[var(--fg-muted)] mt-1 truncate">{note.content || 'No content...'}</p>
                <p className="text-[10px] text-[var(--fg-muted)]/60 mt-1">{format(new Date(note.updatedAt), 'MMM d, h:mm a')}</p>
              </motion.button>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {selectedNote ? (
          <>
            <div className="p-4 border-b border-[var(--border)] flex items-center justify-between">
              <div className="flex-1">
                <input
                  className="text-xl font-bold text-[var(--fg)] bg-transparent outline-none w-full"
                  value={notes.find(n => n.id === selectedNote.id)?.title || ''}
                  onChange={e => { updateNote(selectedNote.id, { title: e.target.value }); setSelectedNote(prev => prev ? { ...prev, title: e.target.value } : null); }}
                />
                <div className="flex items-center gap-3 mt-1">
                  {selectedNote.subject && (
                    <span className={`text-xs flex items-center gap-1 ${getSubjectColor(selectedNote.subject)}`}>
                      <Tag size={10} />{selectedNote.subject}
                    </span>
                  )}
                  <span className="text-xs text-[var(--fg-muted)] flex items-center gap-1">
                    <Clock size={10} />Edited {format(new Date(notes.find(n => n.id === selectedNote.id)?.updatedAt || selectedNote.updatedAt), 'MMM d, h:mm a')}
                  </span>
                </div>
              </div>
              <button onClick={() => { deleteNote(selectedNote.id); setSelectedNote(null); }}
                className="p-2 rounded-lg hover:bg-red-500/10 text-[var(--fg-muted)] hover:text-red-400 transition-colors">
                <Trash2 size={16} />
              </button>
            </div>
            <textarea
              className="flex-1 p-6 bg-transparent text-[var(--fg)] text-sm leading-relaxed resize-none outline-none placeholder:text-[var(--fg-muted)]/40"
              placeholder="Start writing your notes here..."
              value={notes.find(n => n.id === selectedNote.id)?.content || ''}
              onChange={e => handleContentChange(selectedNote.id, e.target.value)}
            />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-center">
            <div>
              <BookOpen size={48} className="mx-auto mb-4 text-[var(--fg-muted)] opacity-20" />
              <p className="text-[var(--fg-muted)] text-sm">Select a note to view or edit</p>
              <button onClick={() => setShowNew(true)} className="mt-4 px-4 py-2 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] text-sm hover:bg-[var(--accent)]/20 transition-colors">
                Create new note
              </button>
            </div>
          </div>
        )}
      </div>

      {/* New Note Modal */}
      <AnimatePresence>
        {showNew && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={e => { if (e.target === e.currentTarget) setShowNew(false); }}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[var(--card)] rounded-2xl p-6 w-full max-w-sm border border-[var(--border)]">
              <h3 className="font-semibold text-[var(--fg)] mb-4">New Note</h3>
              <div className="space-y-3">
                <input className="nova-input" placeholder="Note title *" value={newTitle} onChange={e => setNewTitle(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleCreateNote()} autoFocus />
                <input className="nova-input" placeholder="Subject tag (optional)" value={newSubject} onChange={e => setNewSubject(e.target.value)} />
              </div>
              <div className="flex gap-2 mt-4">
                <button onClick={() => setShowNew(false)} className="flex-1 py-2 rounded-lg border border-[var(--border)] text-[var(--fg-muted)] text-sm">Cancel</button>
                <button onClick={handleCreateNote} className="flex-1 py-2 rounded-lg bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)] text-white text-sm font-semibold">Create</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
