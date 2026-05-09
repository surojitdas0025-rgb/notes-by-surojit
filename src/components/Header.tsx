import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, Settings as SettingsIcon, LogOut, BookOpen, UserCircle, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Header: React.FC = () => {
  const { user, isAdmin, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate(`/`);
    }
  };

  const isHome = location.pathname === '/';

  return (
    <header className="sticky top-0 z-50 w-full border-b border-indigo-200 dark:border-indigo-900 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-neutral-900 dark:to-indigo-950/30 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        <div className="flex items-center gap-3 shrink-0">
          {!isHome && (
            <button 
              onClick={() => navigate(-1)} 
              className="p-2 -ml-2 rounded-full hover:bg-white/50 dark:hover:bg-neutral-800 transition-colors tooltip-trigger text-indigo-600 dark:text-indigo-400"
              title="Go Back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <Link to="/" className="flex items-center gap-2 font-bold text-xl tracking-tight text-indigo-900 dark:text-indigo-100 hover:opacity-80 transition-opacity">
            <BookOpen className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            <div className="flex flex-col">
              <span className="hidden sm:inline leading-none">Notes by Surojit</span>
              <span className="hidden sm:inline text-[10px] text-indigo-500 dark:text-indigo-400 mt-0.5 tracking-wider font-bold">CREATED BY SUROJIT</span>
            </div>
          </Link>
        </div>
        
        <form onSubmit={handleSearch} className="flex-1 max-w-lg mx-auto relative group">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="w-4 h-4 text-indigo-400 group-focus-within:text-indigo-600 transition-colors" />
          </div>
          <input
            type="text"
            placeholder="Search notes, subjects..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/70 dark:bg-neutral-800/80 border border-indigo-100 dark:border-indigo-900/50 rounded-full py-2.5 pl-10 pr-4 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-neutral-900 dark:text-white placeholder-neutral-500 shadow-sm"
          />
        </form>

        <nav className="flex items-center gap-2 sm:gap-3 shrink-0">
          {isAdmin && (
            <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-600 text-white shadow-sm">
              Admin
            </span>
          )}
          
          <Link to="/settings" className="p-2 rounded-full hover:bg-white/50 dark:hover:bg-neutral-800 transition-colors text-indigo-600 dark:text-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500" title="Settings">
            <SettingsIcon className="w-5 h-5" />
          </Link>
          
          {user ? (
            <button onClick={() => logout()} className="p-2 rounded-full hover:bg-white/50 dark:hover:bg-neutral-800 transition-colors text-indigo-600 dark:text-indigo-400 tooltip-trigger focus:outline-none focus:ring-2 focus:ring-indigo-500" title="Logout">
              <LogOut className="w-5 h-5" />
            </button>
          ) : (
            <Link to="/admin" className="p-2 rounded-full hover:bg-white/50 dark:hover:bg-neutral-800 transition-colors text-indigo-600 dark:text-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500" title="Admin Login">
              <UserCircle className="w-5 h-5" />
            </Link>
          )}
        </nav>

      </div>
    </header>
  );
};
