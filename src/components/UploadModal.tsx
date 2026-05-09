import React, { useState, useRef } from 'react';
import { db, storage } from '../lib/firebase';
import { collection, doc, setDoc } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { useAuth } from '../context/AuthContext';
import { SUBJECTS } from '../lib/constants';
import { X, UploadCloud, File as FileIcon, CheckCircle2, AlertCircle } from 'lucide-react';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';

type Props = {
  preselectedSubject?: string;
  onClose: () => void;
  onSuccess: () => void;
};

type UploadItem = {
  id: string;
  file: File;
  title: string;
  progress: number;
  status: 'pending' | 'uploading' | 'done' | 'error';
  errorMessage?: string;
};

export const UploadModal: React.FC<Props> = ({ preselectedSubject, onClose, onSuccess }) => {
  const { user } = useAuth();
  const [subject, setSubject] = useState(preselectedSubject || SUBJECTS[0].id);
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const [isUploadingAny, setIsUploadingAny] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFilesAdded = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    
    const newUploads = Array.from(files).map(file => ({
      id: Math.random().toString(36).substring(7),
      file,
      // Default title to filename without extension
      title: file.name.replace(/\.[^/.]+$/, ""), 
      progress: 0,
      status: 'pending' as const
    }));
    
    setUploads(prev => [...prev, ...newUploads]);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    handleFilesAdded(e.dataTransfer.files);
  };

  const removeUpload = (id: string) => {
    if (isUploadingAny) return;
    setUploads(prev => prev.filter(u => u.id !== id));
  };

  const updateTitle = (id: string, newTitle: string) => {
    setUploads(prev => prev.map(u => u.id === id ? { ...u, title: newTitle } : u));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || user.email !== 'surojitdas0025@gmail.com') return;
    
    const pendingUploads = uploads.filter(u => u.status === 'pending' || u.status === 'error');
    if (pendingUploads.length === 0) return;

    setIsUploadingAny(true);

    const uploadPromises = pendingUploads.map(async (item) => {
      if (!item.title.trim()) {
        setUploads(prev => prev.map(u => u.id === item.id ? { ...u, status: 'error', errorMessage: 'Title required' } : u));
        return;
      }

      setUploads(prev => prev.map(u => u.id === item.id ? { ...u, status: 'uploading' } : u));

      try {
        const storageRef = ref(storage, `notes/${Date.now()}_${item.id}_${item.file.name}`);
        const uploadTask = uploadBytesResumable(storageRef, item.file);

        return new Promise<void>((resolve, reject) => {
          uploadTask.on(
            'state_changed',
            (snapshot) => {
              const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
              setUploads(prev => prev.map(u => u.id === item.id ? { ...u, progress } : u));
            },
            (error) => {
              console.error("Upload error", error);
              setUploads(prev => prev.map(u => u.id === item.id ? { ...u, status: 'error', errorMessage: 'Upload failed' } : u));
              reject(error);
            },
            async () => {
              try {
                const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                
                const newDocRef = doc(collection(db, 'notes'));
                const keywords = `${item.title} ${subject}`.toLowerCase().split(' ').filter(k => k.trim());
                
                await setDoc(newDocRef, {
                  title: item.title,
                  subject,
                  fileUrl: downloadURL,
                  fileName: item.file.name,
                  uploaderName: user.email?.split('@')[0] || 'Admin',
                  uploaderId: user.uid,
                  uploadDate: Date.now(),
                  likesCount: 0,
                  searchKeywords: keywords
                });

                setUploads(prev => prev.map(u => u.id === item.id ? { ...u, status: 'done', progress: 100 } : u));
                resolve();
              } catch (err) {
                setUploads(prev => prev.map(u => u.id === item.id ? { ...u, status: 'error', errorMessage: 'Database error' } : u));
                reject(err);
              }
            }
          );
        });
      } catch (err) {
        setUploads(prev => prev.map(u => u.id === item.id ? { ...u, status: 'error', errorMessage: 'Initialization failed' } : u));
      }
    });

    await Promise.allSettled(uploadPromises);
    setIsUploadingAny(false);
    
    // Check if everything is done
    setUploads(prev => {
      const allDone = prev.every(u => u.status === 'done');
      if (allDone) {
        setTimeout(() => {
          onSuccess();
          onClose();
        }, 800);
      }
      return prev;
    });
  };

  const allDone = uploads.length > 0 && uploads.every(u => u.status === 'done');
  const hasPending = uploads.some(u => u.status === 'pending' || u.status === 'error');

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-neutral-900/60 backdrop-blur-sm" onClick={!isUploadingAny ? onClose : undefined} />
      <div className="relative w-full max-w-2xl bg-white dark:bg-neutral-800 rounded-3xl shadow-2xl p-6 md:p-8 animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
        
        <div className="flex items-center justify-between mb-6 shrink-0">
          <h2 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center">
              <UploadCloud className="text-indigo-600 dark:text-indigo-400 w-5 h-5" />
            </div>
            Upload Notes
          </h2>
          {!isUploadingAny && (
            <button onClick={onClose} className="p-3 -mr-3 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-700 text-neutral-500 transition-colors">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto pr-2 space-y-6">
          <div className="bg-indigo-50/50 dark:bg-indigo-900/10 p-5 rounded-2xl border border-indigo-100 dark:border-indigo-800/30">
            <label className="block text-sm font-semibold text-indigo-900 dark:text-indigo-300 mb-2">Subject</label>
            <select
              value={subject}
              onChange={e => setSubject(e.target.value)}
              disabled={isUploadingAny}
              className="w-full bg-white dark:bg-neutral-900 border border-indigo-200 dark:border-indigo-800 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none transition-shadow text-neutral-900 dark:text-white shadow-sm font-medium disabled:opacity-70"
            >
              {SUBJECTS.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          <div>
            <div 
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => !isUploadingAny && fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all ${
                isUploadingAny 
                ? 'opacity-50 cursor-not-allowed border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800/50'
                : 'cursor-pointer hover:bg-indigo-50/50 dark:hover:bg-indigo-900/10 hover:border-indigo-300 dark:hover:border-indigo-700 border-indigo-200 dark:border-indigo-800/50 bg-white dark:bg-neutral-900/50'
              }`}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={(e) => handleFilesAdded(e.target.files)} 
                className="hidden"
                accept="application/pdf,image/*"
                multiple
                disabled={isUploadingAny}
              />
              
              <div className="flex flex-col items-center gap-3">
                <div className="w-14 h-14 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-sm">
                  <UploadCloud className="w-7 h-7" />
                </div>
                <div>
                  <p className="font-semibold text-indigo-900 dark:text-indigo-200 text-lg">
                    Select multiple files or drag & drop
                  </p>
                  <p className="text-sm text-neutral-500 mt-1">PDF, JPG, PNG, WEBP up to 50MB</p>
                </div>
              </div>
            </div>
          </div>

          {uploads.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-semibold text-neutral-900 dark:text-white flex items-center justify-between">
                <span>Selected Files ({uploads.length})</span>
                {allDone && <span className="text-green-600 text-sm flex items-center gap-1"><CheckCircle2 className="w-4 h-4"/> All Done!</span>}
              </h3>
              <div className="space-y-3">
                {uploads.map((item) => (
                  <div key={item.id} className="relative bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 rounded-xl p-4 shadow-sm overflow-hidden group">
                    {/* Progress Bar Background */}
                    {item.status === 'uploading' && (
                      <div 
                        className="absolute inset-y-0 left-0 bg-indigo-50 dark:bg-indigo-900/20 transition-all duration-300 ease-out" 
                        style={{ width: `${item.progress}%` }} 
                      />
                    )}
                    
                    <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-4">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                          item.status === 'done' ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' :
                          item.status === 'error' ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' :
                          'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400'
                        }`}>
                          {item.status === 'done' ? <CheckCircle2 className="w-5 h-5" /> : 
                           item.status === 'error' ? <AlertCircle className="w-5 h-5" /> : 
                           <FileIcon className="w-5 h-5" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <input 
                            type="text" 
                            value={item.title}
                            onChange={(e) => updateTitle(item.id, e.target.value)}
                            disabled={isUploadingAny || item.status === 'done'}
                            className="bg-transparent font-medium text-neutral-900 dark:text-white placeholder-neutral-400 outline-none w-full border-b border-transparent focus:border-indigo-300 dark:focus:border-indigo-700 transition-colors disabled:opacity-100 truncate"
                            placeholder="Note Title"
                          />
                          <div className="text-xs text-neutral-500 truncate flex items-center mt-1">
                            {item.file.name} ({(item.file.size / 1024 / 1024).toFixed(2)} MB)
                            {item.status === 'error' && <span className="text-red-500 ml-2 font-medium">• {item.errorMessage}</span>}
                            {item.status === 'uploading' && <span className="text-indigo-600 dark:text-indigo-400 ml-2 font-medium">• {Math.round(item.progress)}%</span>}
                          </div>
                        </div>
                      </div>

                      {!isUploadingAny && item.status !== 'done' && (
                        <button 
                          onClick={() => removeUpload(item.id)}
                          className="p-2 text-neutral-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors shrink-0 opacity-0 group-hover:opacity-100"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 pt-6 border-t border-neutral-100 dark:border-neutral-800 shrink-0">
          <button 
            onClick={handleSubmit}
            disabled={isUploadingAny || !hasPending}
            className="w-full bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 disabled:from-indigo-300 disabled:to-blue-300 dark:disabled:from-indigo-900/50 dark:disabled:to-blue-900/50 disabled:cursor-not-allowed text-white font-semibold py-3.5 px-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
          >
            {isUploadingAny ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Uploading Files...
              </>
            ) : allDone ? (
              <>
                <CheckCircle2 className="w-5 h-5" />
                Upload Complete
              </>
            ) : (
              <>
                <UploadCloud className="w-5 h-5" />
                Upload {uploads.filter(u => u.status === 'pending' || u.status === 'error').length} Files
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
