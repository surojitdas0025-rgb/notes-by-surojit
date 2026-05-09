import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SUBJECTS } from '../lib/constants';
import { collection, query, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Note } from '../types';
import { NoteCard } from '../components/NoteCard';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';

export const Home: React.FC = () => {
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('search');
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchSearchNotes() {
      if (!searchQuery) return;
      setLoading(true);
      try {
        const q = query(collection(db, 'notes'), orderBy('uploadDate', 'desc'), limit(50));
        const snapshot = await getDocs(q);
        const allNotes = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Note));
        const filtered = allNotes.filter(n => 
          n.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
          n.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (n.searchKeywords && n.searchKeywords.some(k => k.toLowerCase().includes(searchQuery.toLowerCase())))
        );
        setNotes(filtered);
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'notes');
      } finally {
        setLoading(false);
      }
    }
    fetchSearchNotes();
  }, [searchQuery]);

  if (searchQuery) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">Search Results for "{searchQuery}"</h1>
        {loading ? (
          <div className="flex justify-center py-12"><div className="w-8 h-8 rounded-full border-4 border-blue-500 border-t-transparent animate-spin"/></div>
        ) : notes.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {notes.map(note => <NoteCard key={note.id} note={note} />)}
          </div>
        ) : (
          <div className="text-center py-12 bg-neutral-100 dark:bg-neutral-800/50 rounded-2xl">
            <h3 className="text-lg font-medium text-neutral-900 dark:text-white">No notes found</h3>
            <p className="text-neutral-500 mt-2">Try adjusting your search terms.</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-900 dark:text-white">Subjects</h1>
        <p className="text-neutral-500 mt-2 text-lg">Select a subject to view related notes.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {SUBJECTS.map((subject) => (
          <Link
            key={subject.id}
            to={`/subject/${subject.id}`}
            className="group relative overflow-hidden flex flex-col bg-white dark:bg-neutral-800 rounded-2xl border border-neutral-200 dark:border-neutral-700 p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
          >
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-4 ${subject.color}`}>
              {subject.icon}
            </div>
            <h2 className="text-xl font-semibold text-neutral-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              {subject.name}
            </h2>
            <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
              <svg className="w-5 h-5 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};
