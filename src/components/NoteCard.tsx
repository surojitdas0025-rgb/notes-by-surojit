import React, { useState } from 'react';
import { format } from 'date-fns';
import { Download, Heart, MessageSquare } from 'lucide-react';
import { Note } from '../types';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { doc, setDoc, deleteDoc, runTransaction } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { CommentsModal } from './CommentsModal';

export const NoteCard: React.FC<{ note: Note }> = ({ note }) => {
  const { user } = useAuth();
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const [isLiking, setIsLiking] = useState(false);

  const handleDownload = async () => {
    try {
      const response = await fetch(note.fileUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = note.fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
    } catch (error) {
      console.error('Error downloading the file', error);
      // Fallback
      window.open(note.fileUrl, '_blank');
    }
  };

  const handleLike = async () => {
    if (!user) return alert('Please login to like notes');
    if (isLiking) return;
    setIsLiking(true);

    try {
      const likeRef = doc(db, `notes/${note.id}/likes/${user.uid}`);
      const noteRef = doc(db, `notes/${note.id}`);
      
      await runTransaction(db, async (transaction) => {
        const likeDoc = await transaction.get(likeRef);
        const noteDoc = await transaction.get(noteRef);
        if (!noteDoc.exists()) throw new Error('Note does not exist');
        
        let newLikesCount = noteDoc.data().likesCount || 0;
        
        if (likeDoc.exists()) {
          transaction.delete(likeRef);
          newLikesCount = Math.max(0, newLikesCount - 1);
        } else {
          transaction.set(likeRef, { createdAt: Date.now() });
          newLikesCount++;
        }
        transaction.update(noteRef, { likesCount: newLikesCount });
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `notes/${note.id}/likes`);
    } finally {
      setIsLiking(false);
    }
  };

  const isImage = note.fileUrl.match(/\.(jpeg|jpg|gif|png|webp)$/i) != null || note.fileUrl.includes('alt=media');

  return (
    <>
      <div className="flex flex-col bg-white dark:bg-neutral-800 rounded-2xl border border-neutral-200 dark:border-neutral-700 overflow-hidden hover:shadow-lg transition-all duration-300">
        <div className="h-48 bg-neutral-100 dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-700 relative flex items-center justify-center overflow-hidden">
          {isImage ? (
            <img src={note.fileUrl} alt={note.title} className="object-cover w-full h-full" />
          ) : (
            <div className="text-neutral-400 flex flex-col items-center">
              <svg className="w-12 h-12 mb-2" fill="currentColor" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm-1 2.5L18.5 10H13V4.5zM6 20V4h5v7h7v9H6z"/></svg>
              <span className="text-sm font-medium uppercase">{note.fileName.split('.').pop()}</span>
            </div>
          )}
          <div className="absolute top-3 left-3 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-sm px-2 py-1 rounded-md text-xs font-semibold text-neutral-800 dark:text-neutral-200 border border-neutral-200 dark:border-neutral-700 shadow-sm">
            {note.subject}
          </div>
        </div>
        
        <div className="p-5 flex-1 flex flex-col">
          <h3 className="font-semibold text-lg text-neutral-900 dark:text-white line-clamp-2 mb-1">{note.title}</h3>
          <p className="text-sm text-neutral-500 mb-4">By {note.uploaderName} • {format(note.uploadDate, 'MMM d, yyyy')}</p>
          
          <div className="mt-auto flex items-center gap-2 pt-4 border-t border-neutral-100 dark:border-neutral-700">
            <button 
              onClick={handleLike}
              disabled={isLiking}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-pink-50 dark:bg-pink-900/20 hover:bg-pink-100 dark:hover:bg-pink-900/40 text-pink-600 dark:text-pink-400 font-medium transition-colors tooltip-trigger"
              title="Like Note"
            >
              <Heart className="w-4 h-4" />
              <span>{note.likesCount || 0}</span>
            </button>
            
            <button 
              onClick={() => setIsCommentsOpen(true)}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 font-medium transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Chat</span>
            </button>
            
            <button 
              onClick={handleDownload}
              className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white font-medium shadow-sm transition-colors"
              title="Download Note"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
      
      {isCommentsOpen && (
        <CommentsModal note={note} onClose={() => setIsCommentsOpen(false)} />
      )}
    </>
  );
};
