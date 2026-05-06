import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc, Timestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Note } from '../types';
import Markdown from 'react-markdown';
import { BookOpen, AlertCircle, Calendar, ChevronLeft } from 'lucide-react';
import { isPast } from 'date-fns';

export default function SharePage() {
  const { userId, noteId } = useParams<{ userId: string; noteId: string }>();
  const [note, setNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchNote() {
      if (!userId || !noteId) return;
      
      try {
        const noteRef = doc(db, `users/${userId}/notes/${noteId}`);
        const snapshot = await getDoc(noteRef);
        
        if (!snapshot.exists()) {
          setError('Note not found or no longer available.');
          return;
        }

        const data = snapshot.data();
        const expiry = data.shareExpiresAt ? (data.shareExpiresAt as Timestamp).toDate() : null;

        if (!data.shared || (expiry && isPast(expiry))) {
          setError('This share link has expired or been disabled.');
          return;
        }

        setNote({
          id: snapshot.id,
          ...data,
          shareExpiresAt: expiry,
          createdAt: (data.createdAt as Timestamp)?.toDate(),
          updatedAt: (data.updatedAt as Timestamp)?.toDate(),
        } as Note);
      } catch (err) {
        console.error('Error fetching shared note:', err);
        setError('Failed to load note. Please try again later.');
      } finally {
        setLoading(false);
      }
    }

    fetchNote();
  }, [userId, noteId]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0a0c]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent shadow-lg shadow-indigo-500/20" />
      </div>
    );
  }

  if (error || !note) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0a0a0c] px-4 text-center">
        <div className="mb-6 rounded-2xl bg-red-500/10 p-6 text-red-400 shadow-xl border border-red-500/20">
          <AlertCircle size={48} />
        </div>
        <h1 className="text-3xl font-black text-white">{error || 'Access Denied'}</h1>
        <p className="mt-4 text-slate-500 max-w-sm mx-auto font-medium">This note is either private, deleted, or the share link has expired.</p>
        <Link to="/" className="mt-10 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-8 py-4 text-sm font-black text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-500 transition-all hover:scale-[1.02] active:scale-[0.98]">
          <BookOpen size={20} />
          Go to CloudNotes
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0c] pb-20">
      <nav className="sticky top-0 z-10 border-b border-slate-800 bg-slate-900/50 backdrop-blur-xl px-4 py-4 shadow-2xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-black text-xl text-indigo-400 tracking-tight">
            <BookOpen size={28} />
            <span>CloudNotes</span>
          </Link>
          <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 bg-slate-800 px-4 py-2 rounded-full uppercase tracking-[0.15em] border border-slate-700">
            <Calendar size={14} className="text-indigo-400" />
            Shared until {note.shareExpiresAt ? note.shareExpiresAt.toLocaleDateString() : 'forever'}
          </div>
        </div>
      </nav>

      <main className="mx-auto mt-16 max-w-4xl px-4 lg:px-0">
        <article className="rounded-[2.5rem] bg-slate-900/40 p-10 shadow-[0_32px_64px_-12px_rgba(0,0,0,0.5)] border border-slate-800 sm:p-16 backdrop-blur-sm">
          <header className="mb-12 border-b border-slate-800/50 pb-12">
            <h1 className="text-5xl font-black text-white tracking-tight leading-tight">{note.title}</h1>
            <div className="mt-6 flex flex-wrap gap-3">
              {note.tags.map((tag, i) => (
                <span key={i} className="rounded-full bg-indigo-500/10 px-3 py-1 text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] border border-indigo-500/20">
                  {tag}
                </span>
              ))}
            </div>
          </header>

          <div className="prose prose-invert prose-indigo max-w-none prose-headings:font-black prose-headings:tracking-tight prose-p:text-slate-400 prose-pre:bg-slate-950 prose-pre:rounded-3xl prose-pre:border prose-pre:border-slate-800 prose-p:leading-relaxed prose-li:text-slate-400">
            <Markdown>{note.body}</Markdown>
          </div>
        </article>
        
        <div className="mt-16 text-center">
          <p className="text-sm font-bold text-slate-600 uppercase tracking-[0.3em]">Created with CloudNotes</p>
        </div>
      </main>
    </div>
  );
}
