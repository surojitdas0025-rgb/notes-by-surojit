import React, { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'light' | 'dark';
type FontSize = 'small' | 'medium' | 'large';

type UIContextType = {
  theme: Theme;
  setTheme: (t: Theme) => void;
  fontSize: FontSize;
  setFontSize: (s: FontSize) => void;
  notificationsEnabled: boolean;
  setNotificationsEnabled: (n: boolean) => void;
};

const UIContext = createContext<UIContextType | undefined>(undefined);

export const UIProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>('light');
  const [fontSize, setFontSizeState] = useState<FontSize>('medium');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as Theme | null;
    const savedFontSize = localStorage.getItem('fontSize') as FontSize | null;
    const savedNotifs = localStorage.getItem('notifications');

    if (savedTheme) setThemeState(savedTheme);
    if (savedFontSize) setFontSizeState(savedFontSize);
    if (savedNotifs !== null) setNotificationsEnabled(savedNotifs === 'true');
  }, []);

  const setTheme = (t: Theme) => {
    setThemeState(t);
    localStorage.setItem('theme', t);
    if (t === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  useEffect(() => {
    setTheme(theme);
  }, [theme]);

  const setFontSize = (s: FontSize) => {
    setFontSizeState(s);
    localStorage.setItem('fontSize', s);
    // Apply classes to body
    document.documentElement.classList.remove('text-sm', 'text-base', 'text-lg');
    if (s === 'small') document.documentElement.classList.add('text-sm');
    if (s === 'medium') document.documentElement.classList.add('text-base');
    if (s === 'large') document.documentElement.classList.add('text-lg');
  };

  useEffect(() => {
    setFontSize(fontSize);
  }, [fontSize]);

  const toggleNotifications = (v: boolean) => {
    setNotificationsEnabled(v);
    localStorage.setItem('notifications', String(v));
  };

  return (
    <UIContext.Provider value={{
      theme, setTheme,
      fontSize, setFontSize,
      notificationsEnabled, setNotificationsEnabled: toggleNotifications
    }}>
      {children}
    </UIContext.Provider>
  );
};

export const useUI = () => {
  const context = useContext(UIContext);
  if (context === undefined) {
    throw new Error('useUI must be used within an UIProvider');
  }
  return context;
};
