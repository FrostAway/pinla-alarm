import React, { useState, useEffect, useRef } from 'react';
import { TimerPreset, SoundTrack, ActiveTimer } from './types';
import { BUILT_IN_SOUNDS, audioEngine } from './services/audioEngine';
import { getCustomTracks } from './services/db';
import { headphoneDetector } from './services/headphoneDetector';
import { OfflineIndicator } from './components/OfflineIndicator';
import { TimerCard } from './components/TimerCard';
import { ActiveTimerDisplay } from './components/ActiveTimerDisplay';
import { TimerEditModal } from './components/TimerEditModal';
import { SoundLibraryModal } from './components/SoundLibraryModal';
import { HeadphoneModal } from './components/HeadphoneModal';
import { formatTime12h, getTimeUntil } from './utils/time';
import { useI18n } from './i18n/LanguageContext';
import {
  Moon,
  Sun,
  Plus,
  Music,
  Clock,
  Bell,
  Headphones,
  Globe,
} from 'lucide-react';

const INITIAL_TIMERS: TimerPreset[] = [];

export default function App() {
  const {
    language,
    toggleLanguage,
    t,
    getTrackName,
    formatRemainingTime,
  } = useI18n();

  // Theme state
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('nocturne_theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return true;
  });

  // Timers list (Default to empty array - no default presets)
  const [timers, setTimers] = useState<TimerPreset[]>(() => {
    if (typeof window !== 'undefined') {
      // Clear legacy storage keys containing default timers
      if (!localStorage.getItem('nocturne_clean_empty_timers_v1')) {
        localStorage.removeItem('nocturne_scheduled_alarms');
        localStorage.removeItem('nocturne_scheduled_alarms_v2');
        localStorage.removeItem('nocturne_scheduled_alarms_v3');
        localStorage.setItem('nocturne_clean_empty_timers_v1', 'true');
        localStorage.setItem('nocturne_scheduled_alarms_v4', JSON.stringify([]));
        return [];
      }

      const saved = localStorage.getItem('nocturne_scheduled_alarms_v4');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          // fallback
        }
      }
    }
    return INITIAL_TIMERS;
  });

  // Custom user uploaded tracks
  const [customTracks, setCustomTracks] = useState<SoundTrack[]>([]);

  // Headphone connection status
  const [isHeadphonesConnected, setIsHeadphonesConnected] = useState(true);
  const [headphoneName, setHeadphoneName] = useState(t.defaultHeadphonesName);

  // Active playing timer
  const [activeTimer, setActiveTimer] = useState<ActiveTimer | null>(null);
  const [volume, setVolume] = useState(() => audioEngine.getVolume());
  const [isMuted, setIsMuted] = useState(false);

  // Modals
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingTimer, setEditingTimer] = useState<TimerPreset | null>(null);
  const [isSoundPickerOpen, setIsSoundPickerOpen] = useState(false);
  const [selectedSoundTrackId, setSelectedSoundTrackId] = useState<string>('rain');
  const [isHeadphoneModalOpen, setIsHeadphoneModalOpen] = useState(false);

  // Real-time clock string
  const [currentTimeStr, setCurrentTimeStr] = useState('');
  const [currentDateStr, setCurrentDateStr] = useState('');

  // Interval timer ref
  const timerIntervalRef = useRef<any>(null);
  const lastTriggeredMinuteRef = useRef<string>('');

  // Persist timers
  useEffect(() => {
    localStorage.setItem('nocturne_scheduled_alarms_v4', JSON.stringify(timers));
  }, [timers]);

  // Persist theme
  useEffect(() => {
    localStorage.setItem('nocturne_theme', isDarkMode ? 'dark' : 'light');
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Load custom tracks from IndexedDB
  const refreshCustomTracks = async () => {
    try {
      const tracks = await getCustomTracks();
      setCustomTracks(tracks);
    } catch (e) {
      console.warn('Error loading custom tracks:', e);
    }
  };

  useEffect(() => {
    refreshCustomTracks();
  }, []);

  // Monitor headphone device connection status
  useEffect(() => {
    const updateHeadphones = async () => {
      const info = await headphoneDetector.getAudioDevices();
      setIsHeadphonesConnected(info.headphonesConnected);
      setHeadphoneName(info.deviceName || t.defaultHeadphonesName);

      // If playing with headphonesOnly mode and headphones get unplugged, auto-pause
      setActiveTimer((prev) => {
        if (
          prev &&
          prev.state === 'playing' &&
          prev.headphonesOnly &&
          !info.headphonesConnected
        ) {
          audioEngine.stopAll();
          return {
            ...prev,
            state: 'waiting_headphones',
          };
        }
        return prev;
      });
    };

    updateHeadphones();
    const unsubscribe = headphoneDetector.subscribe(updateHeadphones);
    return () => unsubscribe();
  }, [t.defaultHeadphonesName]);

  // Update real-time clock and check scheduled alarms every second
  useEffect(() => {
    const checkScheduledAlarms = () => {
      const now = new Date();
      const hh = now.getHours().toString().padStart(2, '0');
      const mm = now.getMinutes().toString().padStart(2, '0');
      const currentHM = `${hh}:${mm}`;
      const currentDay = now.getDay();

      setCurrentTimeStr(formatTime12h(currentHM));
      setCurrentDateStr(
        now.toLocaleDateString(language === 'vi' ? 'vi-VN' : 'en-US', {
          weekday: 'long',
          day: 'numeric',
          month: language === 'vi' ? 'numeric' : 'short',
          year: 'numeric',
        })
      );

      // Trigger alarm at exact minute
      if (lastTriggeredMinuteRef.current !== currentHM) {
        lastTriggeredMinuteRef.current = currentHM;

        const matchedTimer = timers.find((t) => {
          if (!t.enabled || t.time !== currentHM) return false;
          if (t.repeatDays && t.repeatDays.length > 0) {
            return t.repeatDays.includes(currentDay);
          }
          return true;
        });

        if (matchedTimer && (!activeTimer || activeTimer.state !== 'playing')) {
          handleStartTimer(matchedTimer);
        }
      }
    };

    checkScheduledAlarms();
    const interval = setInterval(checkScheduledAlarms, 1000);
    return () => clearInterval(interval);
  }, [timers, activeTimer, language]);

  // Handle active playback countdown loop
  useEffect(() => {
    if (activeTimer && activeTimer.state === 'playing') {
      timerIntervalRef.current = setInterval(() => {
        setActiveTimer((prev) => {
          if (!prev) return null;

          if (prev.remainingSeconds <= 1) {
            // Expired! Stop music
            clearInterval(timerIntervalRef.current);
            handleTimerCompleted(prev);
            return null;
          }

          const nextRemaining = prev.remainingSeconds - 1;
          const isEnteringFade =
            nextRemaining <= prev.fadeOutSeconds && prev.state !== 'fading';

          if (isEnteringFade) {
            audioEngine.startFadeOut(prev.fadeOutSeconds, () => {
              // fade out completed
            });
            return {
              ...prev,
              remainingSeconds: nextRemaining,
              state: 'fading',
            };
          }

          return {
            ...prev,
            remainingSeconds: nextRemaining,
          };
        });
      }, 1000);
    } else {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [activeTimer?.state]);

  const handleTimerCompleted = (timer: ActiveTimer) => {
    audioEngine.stopAll();

    if (timer.endAction === 'chime') {
      audioEngine.playChime();
    } else if (timer.endAction === 'pink_noise') {
      const pinkSound = BUILT_IN_SOUNDS.find((s) => s.type === 'pink_noise');
      if (pinkSound) {
        audioEngine.setVolume(0.2);
        audioEngine.playTrack(pinkSound);
      }
    }
  };

  // Helper to get track by ID
  const getTrackById = (id: string): SoundTrack => {
    const builtIn = BUILT_IN_SOUNDS.find((s) => s.id === id);
    if (builtIn) return builtIn;

    const custom = customTracks.find((s) => s.id === id);
    if (custom) return custom;

    return BUILT_IN_SOUNDS[0]; // fallback to Rain
  };

  // Trigger or Preview Timer
  const handleStartTimer = async (timer: TimerPreset) => {
    // If clicking on already active timer, show modal/controls
    if (activeTimer?.presetId === timer.id) {
      if (activeTimer.state === 'paused') {
        handleResume();
      }
      return;
    }

    const track = getTrackById(timer.soundTrackId);
    const playSeconds = timer.playDurationMinutes * 60;

    // Check headphone restriction
    if (timer.headphonesOnly) {
      const info = await headphoneDetector.getAudioDevices();
      if (!info.headphonesConnected) {
        // Headphones NOT connected! Do NOT play through speaker.
        audioEngine.stopAll();
        setActiveTimer({
          presetId: timer.id,
          title: timer.title,
          scheduledTime: timer.time,
          totalSeconds: playSeconds,
          remainingSeconds: playSeconds,
          soundTrackId: timer.soundTrackId,
          state: 'waiting_headphones',
          fadeOutSeconds: timer.fadeOutSeconds,
          endAction: timer.endAction,
          headphonesOnly: true,
          startedAt: Date.now(),
          initialVolume: volume,
        });

        if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
          try {
            navigator.vibrate([200, 100, 200]);
          } catch (e) {
            // vibration fallback
          }
        }
        return;
      }
    }

    // Stop previous audio
    audioEngine.stopAll();

    // Start playback
    await audioEngine.playTrack(
      track,
      () => {
        setActiveTimer((prev) => (prev ? { ...prev, state: 'playing' } : null));
      },
      () => {
        setActiveTimer((prev) => (prev ? { ...prev, state: 'paused' } : null));
      }
    );

    setActiveTimer({
      presetId: timer.id,
      title: timer.title,
      scheduledTime: timer.time,
      totalSeconds: playSeconds,
      remainingSeconds: playSeconds,
      soundTrackId: timer.soundTrackId,
      state: 'playing',
      fadeOutSeconds: timer.fadeOutSeconds,
      endAction: timer.endAction,
      headphonesOnly: timer.headphonesOnly,
      startedAt: Date.now(),
      initialVolume: volume,
    });
  };

  const handlePause = () => {
    audioEngine.stopAll();
    setActiveTimer((prev) => (prev ? { ...prev, state: 'paused' } : null));
  };

  const handleResume = async () => {
    if (!activeTimer) return;
    const track = getTrackById(activeTimer.soundTrackId);
    await audioEngine.playTrack(track);
    setActiveTimer((prev) => (prev ? { ...prev, state: 'playing' } : null));
  };

  const handleStop = () => {
    audioEngine.stopAll();
    setActiveTimer(null);
  };

  const handleAddMinutes = (mins: number) => {
    setActiveTimer((prev) => {
      if (!prev) return null;
      const extraSec = mins * 60;
      return {
        ...prev,
        remainingSeconds: prev.remainingSeconds + extraSec,
        totalSeconds: prev.totalSeconds + extraSec,
        state: prev.state === 'waiting_headphones' ? 'waiting_headphones' : 'playing',
      };
    });
  };

  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol);
    audioEngine.setVolume(newVol);
    if (isMuted && newVol > 0) setIsMuted(false);
  };

  const handleToggleMute = () => {
    const nextMuted = audioEngine.toggleMute();
    setIsMuted(nextMuted);
  };

  // CRUD for timers
  const handleSaveTimer = (timer: TimerPreset) => {
    setTimers((prev) => {
      const idx = prev.findIndex((t) => t.id === timer.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = timer;
        return next;
      }
      return [timer, ...prev];
    });
  };

  const handleDeleteTimer = (id: string) => {
    if (activeTimer?.presetId === id) {
      handleStop();
    }
    setTimers((prev) => prev.filter((t) => t.id !== id));
  };

  const handleClearAllTimers = () => {
    if (activeTimer) {
      handleStop();
    }
    setTimers([]);
    if (typeof window !== 'undefined') {
      localStorage.setItem('nocturne_scheduled_alarms_v4', JSON.stringify([]));
    }
  };

  const handleDuplicateTimer = (timer: TimerPreset) => {
    const copyLabel = language === 'vi' ? 'Bản sao' : 'Copy';
    const copy: TimerPreset = {
      ...timer,
      id: `alarm_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: `${timer.title} (${copyLabel})`,
      createdAt: Date.now(),
    };
    setTimers((prev) => [copy, ...prev]);
  };

  const handleToggleEnabled = (id: string) => {
    setTimers((prev) =>
      prev.map((t) => (t.id === id ? { ...t, enabled: !t.enabled } : t))
    );
  };

  // Switch sound for active timer
  const handleSelectSoundTrack = async (track: SoundTrack) => {
    setSelectedSoundTrackId(track.id);

    if (activeTimer) {
      setActiveTimer((prev) => (prev ? { ...prev, soundTrackId: track.id } : null));
      if (activeTimer.state === 'playing') {
        await audioEngine.playTrack(track);
      }
    }
  };

  // Override to play speaker anyway
  const handlePlayThroughSpeakerAnyway = async () => {
    if (!activeTimer) return;
    const track = getTrackById(activeTimer.soundTrackId);
    await audioEngine.playTrack(track);
    setActiveTimer((prev) => (prev ? { ...prev, state: 'playing' } : null));
  };

  // Confirm headphones plugged
  const handleConfirmHeadphonesPlugged = async () => {
    headphoneDetector.setManualStatus(true, t.manualConnectedText);
    setIsHeadphonesConnected(true);
    if (activeTimer) {
      const track = getTrackById(activeTimer.soundTrackId);
      await audioEngine.playTrack(track);
      setActiveTimer((prev) => (prev ? { ...prev, state: 'playing' } : null));
    }
  };

  // Find nearest upcoming alarm
  const enabledTimers = timers.filter((t) => t.enabled);
  const nextAlarm = enabledTimers.reduce<{ timer: TimerPreset; totalMinutes: number; text: string } | null>(
    (closest, current) => {
      const info = getTimeUntil(current.time, current.repeatDays, formatRemainingTime);
      if (!closest || info.totalMinutes < closest.totalMinutes) {
        return { timer: current, totalMinutes: info.totalMinutes, text: info.text };
      }
      return closest;
    },
    null
  );

  return (
    <div
      className={`min-h-dvh w-full overflow-x-hidden transition-colors duration-300 ${
        isDarkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-100 text-slate-900'
      }`}
    >
      <OfflineIndicator />

      {/* Main Mobile-First Responsive Container */}
      <main className="max-w-2xl lg:max-w-4xl mx-auto w-full px-3.5 sm:px-6 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(5rem,calc(env(safe-area-inset-bottom)+3rem))]">
        {/* Top Header */}
        <header className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800/80 mb-5 gap-2">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25 shrink-0">
              <Moon className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-black tracking-tight flex items-center gap-1.5 min-w-0">
                <span className="truncate">{t.appName}</span>
                <span className="hidden sm:inline-block text-[10px] px-1.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-400 font-bold shrink-0 whitespace-nowrap">
                  {t.appBadge}
                </span>
              </h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {t.appSubtitle}
              </p>
            </div>
          </div>

          {/* Right Toolbar: Language switch, Headphone Status & Theme toggle */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Language Switch Button (VI / EN) */}
            <button
              type="button"
              onClick={toggleLanguage}
              className={`inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-2 rounded-2xl border text-xs font-bold transition active:scale-95 whitespace-nowrap shrink-0 ${
                isDarkMode
                  ? 'bg-slate-900 border-slate-800 text-indigo-300 hover:bg-slate-800 hover:border-slate-700'
                  : 'bg-white border-slate-200 text-indigo-700 hover:bg-slate-50 shadow-sm'
              }`}
              title={t.switchLanguage}
            >
              <Globe className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <span className="flex items-center gap-0.5 text-[11px]">
                <span className={language === 'vi' ? 'text-indigo-500 dark:text-indigo-400 font-black' : 'text-slate-400 font-medium'}>
                  VI
                </span>
                <span className="text-slate-400 dark:text-slate-500 text-[10px]">/</span>
                <span className={language === 'en' ? 'text-indigo-500 dark:text-indigo-400 font-black' : 'text-slate-400 font-medium'}>
                  EN
                </span>
              </span>
            </button>

            {/* Compact Headphone Status Button */}
            <button
              type="button"
              onClick={() => setIsHeadphoneModalOpen(true)}
              className={`inline-flex items-center gap-1.5 px-2 sm:px-3 py-2 rounded-2xl border text-xs font-semibold transition active:scale-95 whitespace-nowrap shrink-0 ${
                isHeadphonesConnected
                  ? isDarkMode
                    ? 'bg-cyan-950/40 border-cyan-500/40 text-cyan-300 hover:bg-cyan-900/50'
                    : 'bg-cyan-50 border-cyan-200 text-cyan-700 hover:bg-cyan-100 shadow-sm'
                  : isDarkMode
                  ? 'bg-amber-950/30 border-amber-500/40 text-amber-300 hover:bg-amber-900/40'
                  : 'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100 shadow-sm'
              }`}
              title={
                isHeadphonesConnected
                  ? `${headphoneName} • ${t.headphonesConnected}`
                  : t.headphonesDisconnected
              }
            >
              <Headphones className="w-4 h-4 shrink-0 text-current" />
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  isHeadphonesConnected ? 'bg-cyan-400' : 'bg-amber-400 animate-pulse'
                }`}
              />
              <span className="hidden sm:inline">
                {isHeadphonesConnected ? t.headphonesButtonLabel : t.headphonesUnpluggedLabel}
              </span>
            </button>

            {/* Theme Toggle Button */}
            <button
              type="button"
              onClick={() => setIsDarkMode((d) => !d)}
              className={`p-2 sm:p-2.5 rounded-2xl transition border shrink-0 ${
                isDarkMode
                  ? 'bg-slate-900 border-slate-800 text-amber-300 hover:bg-slate-800'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm'
              }`}
              title={isDarkMode ? t.switchToLight : t.switchToDark}
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Real-time Clock & Next Alarm Banner */}
        <div className="mb-5 p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-indigo-950/90 via-slate-900/95 to-purple-950/90 border border-indigo-500/20 shadow-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block mb-0.5 truncate">
                {currentDateStr || t.currentTimeBanner}
              </span>
              <div className="text-xl sm:text-3xl font-black font-mono tabular-nums tracking-tight text-white flex items-center gap-2">
                <Clock className="w-5 h-5 sm:w-6 sm:h-6 text-indigo-400 shrink-0" />
                <span className="truncate">{currentTimeStr || '--:-- --'}</span>
              </div>
            </div>

            {nextAlarm && (
              <div className="sm:text-right pt-2.5 border-t border-white/10 sm:pt-0 sm:border-t-0 shrink-0">
                <div className="flex items-center sm:justify-end gap-1 mb-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                    <Bell className="w-3 h-3 shrink-0" />
                    <span>{t.upcomingAlarm}</span>
                  </span>
                  {nextAlarm.timer.headphonesOnly && (
                    <span title={t.headphonesOnlyBadge}>
                      <Headphones className="w-3 h-3 text-cyan-400 shrink-0" />
                    </span>
                  )}
                </div>
                <div className="text-base font-bold text-white font-mono tabular-nums">
                  {formatTime12h(nextAlarm.timer.time)}
                </div>
                <div className="text-[11px] text-slate-300 font-medium mt-0.5">
                  {nextAlarm.text}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Active Alarm Player (if music is currently triggered/playing) */}
        {activeTimer && (
          <div className="mb-6 animate-in fade-in slide-in-from-top-3 duration-300">
            <ActiveTimerDisplay
              activeTimer={activeTimer}
              currentTrack={getTrackById(activeTimer.soundTrackId)}
              onPause={handlePause}
              onResume={handleResume}
              onStop={handleStop}
              onAddMinutes={handleAddMinutes}
              volume={volume}
              onVolumeChange={handleVolumeChange}
              isMuted={isMuted}
              onToggleMute={handleToggleMute}
              onOpenSoundPicker={() => setIsSoundPickerOpen(true)}
              onPlayThroughSpeakerAnyway={handlePlayThroughSpeakerAnyway}
              onConfirmHeadphonesPlugged={handleConfirmHeadphonesPlugged}
              isDarkMode={isDarkMode}
            />
          </div>
        )}

        {/* Section Header: Alarms List */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3.5 gap-2.5">
          <div className="min-w-0">
            <h2 className="text-base font-bold flex items-center gap-2 min-w-0">
              <Bell className="w-4 h-4 text-indigo-400 shrink-0" />
              <span className="truncate">{t.timersSectionTitle}</span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 shrink-0">
                {timers.length}
              </span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2 sm:truncate">
              {t.timersSectionDesc}
            </p>
          </div>

          <div className="flex items-center justify-end gap-2 shrink-0">
            {timers.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (confirm(t.clearAllConfirm)) {
                    handleClearAllTimers();
                  }
                }}
                className="inline-flex items-center justify-center px-3 py-2 rounded-xl border border-rose-500/30 text-rose-500 dark:text-rose-400 hover:bg-rose-500/10 text-xs font-medium transition whitespace-nowrap shrink-0 flex-nowrap"
                title={t.clearAll}
              >
                <span className="whitespace-nowrap">{t.clearAll}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setEditingTimer(null);
                setSelectedSoundTrackId('rain');
                setIsEditModalOpen(true);
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/25 transition active:scale-95 whitespace-nowrap shrink-0 flex-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span className="whitespace-nowrap">{t.addTimer}</span>
            </button>
          </div>
        </div>

        {/* Timers List */}
        {timers.length === 0 ? (
          <div
            className={`p-5 sm:p-8 rounded-3xl border text-center flex flex-col items-center justify-center transition-all ${
              isDarkMode
                ? 'bg-slate-900/40 border-slate-800'
                : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <div className="w-14 h-14 rounded-3xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mb-3">
              <Bell className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold mb-1">
              {t.noTimersTitle}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto mb-4 leading-relaxed">
              {t.noTimersDesc}
            </p>
            <button
              type="button"
              onClick={() => {
                setEditingTimer(null);
                setSelectedSoundTrackId('rain');
                setIsEditModalOpen(true);
              }}
              className="inline-flex items-center justify-center gap-2 max-w-full px-4 sm:px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/25 transition active:scale-95"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span className="truncate">{t.addNewTimerBtn}</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            {timers.map((timer) => (
              <TimerCard
                key={timer.id}
                timer={timer}
                soundTrack={getTrackById(timer.soundTrackId)}
                isActive={activeTimer?.presetId === timer.id}
                onStart={handleStartTimer}
                onEdit={(t) => {
                  setEditingTimer(t);
                  setSelectedSoundTrackId(t.soundTrackId);
                  setIsEditModalOpen(true);
                }}
                onDelete={handleDeleteTimer}
                onDuplicate={handleDuplicateTimer}
                onToggleEnabled={handleToggleEnabled}
                isDarkMode={isDarkMode}
              />
            ))}
          </div>
        )}

        {/* Bottom Section: Sound Library */}
        <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800/80 space-y-3">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-1">
            {t.toolsSectionTitle}
          </div>

          {/* Sound Library Card */}
          <div>
            <button
              type="button"
              onClick={() => setIsSoundPickerOpen(true)}
              className={`w-full p-3.5 rounded-2xl border flex items-center justify-between gap-2 transition text-left group ${
                isDarkMode
                  ? 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-800/50'
                  : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50 shadow-sm'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-violet-500/10 text-violet-500 dark:text-violet-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
                  <Music className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                    {t.soundLibraryCardTitle}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {t.soundLibraryCardSub(BUILT_IN_SOUNDS.length, customTracks.length)}
                  </div>
                </div>
              </div>
              <span className="text-xs font-bold text-violet-500 dark:text-violet-400 group-hover:translate-x-1 transition shrink-0 ml-1">
                &rarr;
              </span>
            </button>
          </div>
        </div>

        {/* Footer info */}
        <footer className="mt-8 text-center text-xs text-slate-500 space-y-1 px-2">
          <p>
            {t.footerHeadphonesNote}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-500">
            {t.footerMediaSessionNote}
          </p>
        </footer>
      </main>

      {/* MODALS */}

      {/* 1. Timer Edit / Create Modal */}
      <TimerEditModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingTimer(null);
        }}
        onSave={handleSaveTimer}
        initialTimer={editingTimer}
        selectedTrack={getTrackById(selectedSoundTrackId)}
        onOpenSoundPicker={() => setIsSoundPickerOpen(true)}
        customTracks={customTracks}
        isDarkMode={isDarkMode}
      />

      {/* 2. Sound & Files Library Modal */}
      <SoundLibraryModal
        isOpen={isSoundPickerOpen}
        onClose={() => setIsSoundPickerOpen(false)}
        selectedTrackId={selectedSoundTrackId}
        onSelectTrack={handleSelectSoundTrack}
        customTracks={customTracks}
        onRefreshCustomTracks={refreshCustomTracks}
        isDarkMode={isDarkMode}
      />

      {/* 3. Headphone Control & Settings Modal */}
      <HeadphoneModal
        isOpen={isHeadphoneModalOpen}
        onClose={() => setIsHeadphoneModalOpen(false)}
        isDarkMode={isDarkMode}
      />
    </div>
  );
}
