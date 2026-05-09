import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { SUBJECTS } from '../lib/constants';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Note } from '../types';
import { NoteCard } from '../components/NoteCard';
import { UploadModal } from '../components/UploadModal';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Plus } from 'lucide-react';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';

export const SubjectFolder: React.FC = () => {
  const { subjectId } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [isUploadModalOpen, setUploadModalOpen] = useState(false);

  const subject = SUBJECTS.find(s => s.id === subjectId);

  const fetchNotes = async () => {
    if (!subject) return;
    setLoading(true);
    try {
      const q = query(
        collection(db, 'notes'), 
        where('subject', '==', subject.id)
      );
      const snapshot = await getDocs(q);
      const fetchedNotes = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Note));
      // Manual sort since compound queries require composite index
      fetchedNotes.sort((a, b) => b.uploadDate - a.uploadDate);
      setNotes(fetchedNotes);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'notes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, [subjectId]);

  if (!subject) {
    return <div className="text-center py-20 font-medium text-lg">Subject not found.</div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-indigo-100 dark:border-indigo-900/50 pb-6">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 sm:hidden -ml-2 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors tooltip-trigger" title="Go Back">
            <ArrowLeft className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
          </button>
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight flex items-center gap-4 text-neutral-900 dark:text-white">
              <span className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0 shadow-sm ${subject.color}`}>
                {subject.icon}
              </span>
              {subject.name}
            </h1>
            <p className="text-neutral-500 mt-2 sm:ml-16">Browse notes and study materials</p>
          </div>
        </div>
        
        {isAdmin && (
          <button 
            onClick={() => setUploadModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white px-5 py-2.5 rounded-xl font-medium shadow-md hover:shadow-lg transition-all focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-neutral-900 w-full sm:w-auto"
          >
            <Plus className="w-5 h-5" />
            <span>Upload Notes</span>
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="w-10 h-10 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin"/></div>
      ) : notes.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-in fade-in duration-500 slide-in-from-bottom-4">
          {notes.map(note => <NoteCard key={note.id} note={note} />)}
        </div>
      ) : (
        <div className="text-center py-24 bg-white/50 dark:bg-neutral-800/40 rounded-3xl border border-dashed border-indigo-200 dark:border-indigo-900/50 shadow-sm">
          <div className="w-20 h-20 bg-indigo-50 dark:bg-indigo-900/30 rounded-full flex items-center justify-center text-4xl mb-4 mx-auto text-indigo-300 dark:text-indigo-700">
            <Plus className="w-10 h-10" />
          </div>
          <h3 className="text-xl font-semibold text-neutral-900 dark:text-white">No notes available yet</h3>
          <p className="text-neutral-500 mt-2 max-w-sm mx-auto">Check back later or if you're an admin, upload some materials to help students.</p>
          {isAdmin && (
            <button 
              onClick={() => setUploadModalOpen(true)}
              className="mt-8 inline-flex items-center gap-2 bg-white dark:bg-neutral-800 border border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 px-6 py-3 rounded-xl font-medium transition-colors shadow-sm"
            >
              <Plus className="w-5 h-5" /> Upload the first note
            </button>
          )}
        </div>
      )}

      {isUploadModalOpen && (
        <UploadModal 
          preselectedSubject={subject.id} 
          onClose={() => setUploadModalOpen(false)} 
          onSuccess={fetchNotes}
        />
      )}
    </div>
  );
};
