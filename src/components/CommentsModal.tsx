import React, { useEffect, useState } from 'react';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { Note, Comment } from '../types';
import { X, Send } from 'lucide-react';
import { format } from 'date-fns';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';

export const CommentsModal: React.FC<{ note: Note; onClose: () => void }> = ({ note, onClose }) => {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const q = query(
      collection(db, `notes/${note.id}/comments`),
      orderBy('createdAt', 'asc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setComments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Comment)));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `notes/${note.id}/comments`);
    });
    return () => unsubscribe();
  }, [note.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return alert('Please login to comment');
    if (!newComment.trim()) return;

    setSubmitting(true);
    try {
      await addDoc(collection(db, `notes/${note.id}/comments`), {
        content: newComment.trim(),
        authorName: user.email?.split('@')[0] || 'Anonymous',
        authorId: user.uid,
        createdAt: Date.now()
      });
      setNewComment('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `notes/${note.id}/comments`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-neutral-900/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-white dark:bg-neutral-800 rounded-2xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="px-6 py-4 flex items-center justify-between border-b border-neutral-200 dark:border-neutral-700">
          <h2 className="text-xl font-semibold text-neutral-900 dark:text-white">Discussion</h2>
          <button onClick={onClose} className="p-2 -mr-2 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-700 text-neutral-500 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {comments.length > 0 ? (
            comments.map(c => (
              <div key={c.id} className="flex gap-4">
                <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-blue-700 dark:text-blue-400 font-bold shrink-0">
                  {c.authorName[0]?.toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="flex items-baseline gap-2">
                    <span className="font-semibold text-neutral-900 dark:text-white">{c.authorName}</span>
                    <span className="text-xs text-neutral-500">{format(c.createdAt, 'MMM d, h:mm a')}</span>
                  </div>
                  <p className="mt-1 text-neutral-700 dark:text-neutral-300 whitespace-pre-wrap">{c.content}</p>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-neutral-500">
              No comments yet. Be the first to start the discussion!
            </div>
          )}
        </div>

        <div className="p-4 border-t border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800/50">
          {user ? (
            <form onSubmit={handleSubmit} className="flex gap-2">
              <input
                type="text"
                placeholder="Write a comment..."
                value={newComment}
                onChange={e => setNewComment(e.target.value)}
                className="flex-1 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none transition-shadow text-neutral-900 dark:text-white"
              />
              <button 
                type="submit" 
                disabled={submitting || !newComment.trim()}
                className="w-10 h-10 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white flex items-center justify-center transition-colors"
              >
                <Send className="w-4 h-4 ml-1" />
              </button>
            </form>
          ) : (
            <div className="text-center text-sm text-neutral-500">
              Please login to participate in the discussion.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
