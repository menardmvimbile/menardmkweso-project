import { createContext, useContext, useState, useCallback, useEffect } from 'react';

const LanguageContext = createContext(null);

const translations = {
  en: {
    home: 'Home',
    rooms: 'Rooms',
    news: 'News',
    contact: 'Contact',
    login: 'Login',
    book_now: 'Book Now',
    my_profile: 'My Profile',
    admin_dashboard: 'Admin Dashboard',
    sign_out: 'Sign Out',
    admin_panel: 'Admin Panel',
    welcome_back: 'Welcome back',
    dashboard: 'Dashboard',
    bookings: 'Bookings',
    reports: 'Reports',
    users: 'Users'
  },
  sw: {
    home: 'Mwanzo',
    rooms: 'Vyumba',
    news: 'Habari',
    contact: 'Mawasiliano',
    login: 'Ingia',
    book_now: 'Weka Nafasi',
    my_profile: 'Wasifu Wangu',
    admin_dashboard: 'Dashibodi ya Usimamizi',
    sign_out: 'Ondoka',
    admin_panel: 'Jopo la Usimamizi',
    welcome_back: 'Karibu tena',
    dashboard: 'Dashibodi',
    bookings: 'Uhifadhi',
    reports: 'Ripoti',
    users: 'Watumiaji'
  }
};

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('language') || 'en';
  });

  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  const t = useCallback((key) => {
    return translations[language][key] || key;
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
};
