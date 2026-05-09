import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { UIProvider, useUI } from './context/UIContext';
import { Home } from './pages/Home';
import { SubjectFolder } from './pages/SubjectFolder';
import { AdminLogin } from './pages/AdminLogin';
import { Settings } from './pages/Settings';
import { Header } from './components/Header';

export default function App() {
  return (
    <UIProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 transition-colors duration-200 flex flex-col font-sans relative overflow-hidden">
            {/* Background elements for attractiveness */}
            <div className="absolute top-0 inset-x-0 h-64 bg-gradient-to-b from-indigo-100/60 to-transparent dark:from-indigo-900/20 dark:to-transparent pointer-events-none -z-10" />
            
            <Header />
            <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10 flex flex-col relative z-0">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/subject/:subjectId" element={<SubjectFolder />} />
                <Route path="/admin" element={<AdminLogin />} />
                <Route path="/settings" element={<Settings />} />
              </Routes>
            </main>
            
            <footer className="w-full py-6 text-center border-t border-indigo-100 dark:border-indigo-900/50 bg-white/40 dark:bg-neutral-900/40 backdrop-blur-md relative z-0 mt-auto">
              <p className="text-sm text-neutral-500 dark:text-neutral-400 font-medium tracking-wide uppercase">
                CREATED BY <span className="text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-50 dark:bg-indigo-900/30 px-2 py-1 rounded-md ml-1">SUROJIT</span>
              </p>
            </footer>
          </div>
        </BrowserRouter>
      </AuthProvider>
    </UIProvider>
  );
}
