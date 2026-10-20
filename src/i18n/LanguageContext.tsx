import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language, TranslationSchema } from './types';
import { viTranslations, enTranslations } from './translations';
import { SoundTrack } from '../types';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: TranslationSchema;
  getTrackName: (track?: SoundTrack | null) => string;
  getTrackDescription: (track?: SoundTrack | null) => string;
  formatRemainingTime: (diffMins: number) => string;
  formatRepeatLabel: (repeatDays?: number[]) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('pinla_language');
      if (saved === 'vi' || saved === 'en') {
        return saved;
      }
      // Check browser language
      const browserLang = navigator.language.toLowerCase();
      if (browserLang.startsWith('vi')) return 'vi';
      if (browserLang.startsWith('en')) return 'en';
    }
    return 'vi'; // Default to Vietnamese
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('pinla_language', lang);
    }
  };

  const toggleLanguage = () => {
    setLanguage(language === 'vi' ? 'en' : 'vi');
  };

  const t = language === 'vi' ? viTranslations : enTranslations;

  const getTrackName = (track?: SoundTrack | null): string => {
    if (!track) return t.defaultSoundName;
    if (track.category === 'custom') return track.name;
    const soundTrans = t.soundNames[track.id];
    return soundTrans ? soundTrans.name : track.name;
  };

  const getTrackDescription = (track?: SoundTrack | null): string => {
    if (!track) return '';
    if (track.category === 'custom') {
      return language === 'vi' ? 'Tệp người dùng tải lên' : 'User uploaded file';
    }
    const soundTrans = t.soundNames[track.id];
    return soundTrans ? soundTrans.description : track.description;
  };

  const formatRemainingTime = (diffMins: number): string => {
    const diffHrs = Math.floor(diffMins / 60);
    const remainMins = diffMins % 60;

    if (diffHrs > 24) {
      const days = Math.floor(diffHrs / 24);
      const remH = diffHrs % 24;
      return t.inDaysHours(days, remH);
    } else if (diffHrs > 0) {
      return t.inHoursMins(diffHrs, remainMins);
    } else {
      return t.inMins(remainMins);
    }
  };

  const formatRepeatLabel = (repeatDays?: number[]): string => {
    if (!repeatDays || repeatDays.length === 0) return t.repeatOnce;
    if (repeatDays.length === 7) return t.repeatDaily;
    if (
      repeatDays.length === 5 &&
      [1, 2, 3, 4, 5].every((d) => repeatDays.includes(d))
    ) {
      return t.repeatWeekdays;
    }
    if (
      repeatDays.length === 2 &&
      repeatDays.includes(0) &&
      repeatDays.includes(6)
    ) {
      return t.repeatWeekends;
    }

    return repeatDays.map((d) => t.daysShort[d] || d).join(', ');
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        t,
        getTrackName,
        getTrackDescription,
        formatRemainingTime,
        formatRepeatLabel,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useI18n = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useI18n must be used within a LanguageProvider');
  }
  return context;
};
