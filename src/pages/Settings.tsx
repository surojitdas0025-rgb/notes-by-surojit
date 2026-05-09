import React from 'react';
import { useUI } from '../context/UIContext';
import { Moon, Sun, Type, Bell } from 'lucide-react';

export const Settings: React.FC = () => {
  const { theme, setTheme, fontSize, setFontSize, notificationsEnabled, setNotificationsEnabled } = useUI();

  return (
    <div className="max-w-2xl mx-auto w-full space-y-8 animate-in fade-in duration-500 py-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-white">Settings</h1>
        <p className="text-neutral-500 mt-2">Customize your viewing experience</p>
      </div>

      <div className="bg-white dark:bg-neutral-800 rounded-2xl border border-neutral-200 dark:border-neutral-700 overflow-hidden shadow-sm divide-y divide-neutral-100 dark:divide-neutral-700">
        
        {/* Appearance */}
        <div className="p-6">
          <div className="flex items-center gap-3 mb-4 text-lg font-semibold text-neutral-900 dark:text-white">
            <Sun className="w-5 h-5 text-neutral-500 hidden dark:block" />
            <Moon className="w-5 h-5 text-neutral-500 dark:hidden" />
            Appearance
          </div>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setTheme('light')}
              className={`p-4 rounded-xl border text-left transition-all ${
                theme === 'light' 
                ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-900/10' 
                : 'border-neutral-200 dark:border-neutral-700 hover:border-neutral-300 dark:hover:border-neutral-600'
              }`}
            >
              <div className="font-medium text-neutral-900 dark:text-white mb-1">Light Mode</div>
              <div className="text-sm text-neutral-500">Classic bright appearance</div>
            </button>
            <button
              onClick={() => setTheme('dark')}
              className={`p-4 rounded-xl border text-left transition-all ${
                theme === 'dark' 
                ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-900/10' 
                : 'border-neutral-200 dark:border-neutral-700 hover:border-neutral-300 dark:hover:border-neutral-600'
              }`}
            >
              <div className="font-medium text-neutral-900 dark:text-white mb-1">Dark Mode</div>
              <div className="text-sm text-neutral-500">Easy on the eyes</div>
            </button>
          </div>
        </div>

        {/* Font Size */}
        <div className="p-6">
          <div className="flex items-center gap-3 mb-4 text-lg font-semibold text-neutral-900 dark:text-white">
            <Type className="w-5 h-5 text-neutral-500" />
            Text Size
          </div>
          <div className="flex flex-wrap gap-3">
            {(['small', 'medium', 'large'] as const).map((size) => (
              <button
                key={size}
                onClick={() => setFontSize(size)}
                className={`px-5 py-2.5 rounded-full border text-sm font-medium capitalize transition-all ${
                  fontSize === size 
                  ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' 
                  : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-700/50'
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        {/* Notifications */}
        <div className="p-6 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-1 text-lg font-semibold text-neutral-900 dark:text-white">
              <Bell className="w-5 h-5 text-neutral-500" />
              Notifications
            </div>
            <p className="text-sm text-neutral-500">Alerts for new uploads and comments</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input 
              type="checkbox" 
              className="sr-only peer" 
              checked={notificationsEnabled}
              onChange={(e) => setNotificationsEnabled(e.target.checked)}
            />
            <div className="w-14 h-7 bg-neutral-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-neutral-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
          </label>
        </div>

      </div>
    </div>
  );
};
