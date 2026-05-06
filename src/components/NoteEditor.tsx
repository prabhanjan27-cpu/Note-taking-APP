import { useState, useEffect } from 'react';
import Markdown from 'react-markdown';
import { Note } from '../types';
import ShareButton from './ShareButton';
import { Save, Eye, Edit3, Tag as TagIcon, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface NoteEditorProps {
  note: Note;
  onUpdate: (id: string, updates: Partial<Note>) => void;
}

export default function NoteEditor({ note, onUpdate }: NoteEditorProps) {
  const [title, setTitle] = useState(note.title);
  const [body, setBody] = useState(note.body);
  const [tagsInput, setTagsInput] = useState(note.tags.join(', '));
  const [isSaving, setIsSaving] = useState(false);
  const [viewMode, setViewMode] = useState<'edit' | 'preview'>('edit');

  useEffect(() => {
    setTitle(note.title);
    setBody(note.body);
    setTagsInput(note.tags.join(', '));
  }, [note.id]);

  // Debounced auto-save
  useEffect(() => {
    const timer = setTimeout(() => {
      const tags = tagsInput.split(',').map(tag => tag.trim()).filter(tag => tag !== '');
      if (title !== note.title || body !== note.body || JSON.stringify(tags) !== JSON.stringify(note.tags)) {
        setIsSaving(true);
        onUpdate(note.id, { title, body, tags });
        setTimeout(() => setIsSaving(false), 800);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [title, body, tagsInput]);

  return (
    <div className="flex h-full flex-col bg-[#0a0a0c] overflow-hidden" id="editor-container">
      {/* Editor Toolbar */}
      <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4 bg-slate-900/20" id="editor-toolbar">
        <div className="flex items-center gap-4">
          <div className="flex rounded-lg bg-slate-800 p-1" id="view-mode-toggle">
            <button
              onClick={() => setViewMode('edit')}
              className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-semibold transition-all ${
                viewMode === 'edit' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-400 hover:text-slate-200'
              }`}
              id="btn-mode-edit"
            >
              <Edit3 size={16} />
              Edit
            </button>
            <button
              onClick={() => setViewMode('preview')}
              className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-semibold transition-all ${
                viewMode === 'preview' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-400 hover:text-slate-200'
              }`}
              id="btn-mode-preview"
            >
              <Eye size={16} />
              Preview
            </button>
          </div>
          
          <AnimatePresence>
            {isSaving && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2 text-xs text-slate-500 font-bold uppercase tracking-widest"
              >
                <Save size={12} className="animate-pulse" />
                Saving...
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <ShareButton note={note} onUpdate={onUpdate} />
      </div>

      {/* Editor Content */}
      <div className="flex-1 overflow-y-auto p-8" id="editor-content">
        <div className="mx-auto max-w-4xl space-y-6">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Note Title"
            className="w-full text-4xl font-black text-white placeholder-slate-800 outline-hidden border-none focus:ring-0 bg-transparent"
            id="editor-title"
          />

          <div className="flex flex-wrap items-center gap-2 border-b border-slate-800/50 pb-4" id="editor-tags">
            <TagIcon size={16} className="text-slate-600" />
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="Add tags (comma separated)..."
              className="flex-1 text-sm text-slate-400 placeholder-slate-700 outline-hidden border-none focus:ring-0 bg-transparent font-medium"
              id="editor-tags-input"
            />
            {note.tags.map((tag, i) => (
              <span key={i} className="flex items-center gap-1 rounded-full bg-indigo-500/10 px-2 py-1 text-[10px] font-bold text-indigo-400 uppercase tracking-widest border border-indigo-500/20">
                {tag}
              </span>
            ))}
          </div>

          <div className="min-h-[500px]" id="main-area">
            {viewMode === 'edit' ? (
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value.slice(0, 100000))}
                placeholder="Start writing in markdown..."
                className="w-full h-full min-h-[500px] resize-none text-lg text-slate-300 placeholder-slate-800 outline-hidden border-none focus:ring-0 font-mono leading-relaxed bg-transparent"
                id="editor-body"
              />
            ) : (
              <div className="prose prose-invert prose-indigo max-w-none prose-headings:font-black prose-p:text-slate-400 prose-pre:bg-slate-900/50 prose-pre:border prose-pre:border-slate-800 prose-pre:rounded-2xl" id="markdown-preview">
                <Markdown>{body || '*No content yet.*'}</Markdown>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
