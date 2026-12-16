import React from 'react';
import { ActiveTimer, SoundTrack } from '../types';
import { formatTime12h } from '../utils/time';
import { useI18n } from '../i18n/LanguageContext';
import {
  Play,
  Pause,
  Square,
  Plus,
  Volume2,
  VolumeX,
  Bell,
  Music,
  Headphones,
  AlertTriangle,
} from 'lucide-react';

interface Props {
  activeTimer: ActiveTimer | null;
  currentTrack: SoundTrack | null;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onAddMinutes: (mins: number) => void;
  volume: number;
  onVolumeChange: (vol: number) => void;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenSoundPicker: () => void;
  onPlayThroughSpeakerAnyway: () => void;
  onConfirmHeadphonesPlugged: () => void;
  isDarkMode: boolean;
}

export const ActiveTimerDisplay: React.FC<Props> = ({
  activeTimer,
  currentTrack,
  onPause,
  onResume,
  onStop,
  onAddMinutes,
  volume,
  onVolumeChange,
  isMuted,
  onToggleMute,
  onOpenSoundPicker,
  onPlayThroughSpeakerAnyway,
  onConfirmHeadphonesPlugged,
  isDarkMode,
}) => {
  const { t, getTrackName } = useI18n();

  if (!activeTimer) return null;

  const {
    remainingSeconds,
    totalSeconds,
    state,
    title,
    scheduledTime,
    fadeOutSeconds,
    headphonesOnly,
  } = activeTimer;

  // Format time remaining
  const hrs = Math.floor(remainingSeconds / 3600);
  const mins = Math.floor((remainingSeconds % 3600) / 60);
  const secs = remainingSeconds % 60;

  const formattedTime =
    hrs > 0
      ? `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs
          .toString()
          .padStart(2, '0')}`
      : `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

  // Circular progress calculation
  const radius = 95;
  const circumference = 2 * Math.PI * radius;
  const progressRatio = totalSeconds > 0 ? remainingSeconds / totalSeconds : 0;
  const strokeDashoffset = circumference * (1 - progressRatio);

  const isFading = state === 'fading' || remainingSeconds <= fadeOutSeconds;
  const trackName = getTrackName(currentTrack);

  return (
    <div
      className={`rounded-3xl p-6 sm:p-7 shadow-2xl border transition-all relative overflow-hidden ${
        isDarkMode
          ? 'bg-gradient-to-b from-slate-900 via-indigo-950/40 to-slate-900 border-indigo-500/30'
          : 'bg-gradient-to-b from-white via-indigo-50/50 to-white border-indigo-200'
      }`}
    >
      {/* Background ambient glow circle */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top status bar */}
      <div className="flex items-center justify-between mb-3 relative z-10 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              state === 'playing'
                ? 'bg-emerald-400 animate-ping'
                : state === 'fading'
                ? 'bg-amber-400 animate-pulse'
                : state === 'waiting_headphones'
                ? 'bg-amber-400 animate-bounce'
                : 'bg-slate-400'
            }`}
          />
          <span className="text-xs font-bold tracking-wide uppercase text-indigo-400 flex items-center gap-1.5">
            <Bell className="w-3.5 h-3.5" />
            <span>
              {state === 'playing'
                ? t.playingState
                : state === 'fading'
                ? t.fadingState
                : state === 'waiting_headphones'
                ? t.waitingHeadphonesState
                : t.pausedState}
            </span>
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {headphonesOnly && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 flex items-center gap-1">
              <Headphones className="w-3 h-3" />
              <span>{t.headphonesOnlyBadge}</span>
            </span>
          )}

          {scheduledTime && (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-600/20 text-indigo-300 border border-indigo-500/30">
              {t.scheduledAt(formatTime12h(scheduledTime))}
            </span>
          )}
        </div>
      </div>

      {/* Waiting for Headphones Notice Alert */}
      {state === 'waiting_headphones' && (
        <div className="mb-4 p-3.5 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-amber-200 text-xs flex flex-col gap-2 relative z-20 animate-in fade-in">
          <div className="flex items-center gap-2 font-bold text-amber-100">
            <AlertTriangle className="w-4 h-4 text-amber-400 animate-bounce" />
            <span>{t.waitingAlertTitle}</span>
          </div>
          <p className="text-[11px] text-amber-300/90 leading-relaxed">
            {t.waitingAlertDesc}
          </p>
          <div className="flex flex-col sm:flex-row gap-2 mt-1">
            <button
              type="button"
              onClick={onConfirmHeadphonesPlugged}
              className="flex-1 py-2.5 px-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs transition shadow-md flex items-center justify-center gap-1.5"
            >
              <Headphones className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t.pluggedInPlayNow}</span>
            </button>
            <button
              type="button"
              onClick={onPlayThroughSpeakerAnyway}
              className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition whitespace-nowrap"
            >
              {t.playThroughSpeakerAnyway}
            </button>
          </div>
        </div>
      )}

      {/* Center Countdown Ring */}
      <div className="flex flex-col items-center justify-center my-3 relative z-10">
        <div className="relative w-48 h-48 sm:w-60 sm:h-60 max-w-full flex items-center justify-center">
          <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 240 240">
            {/* Background ring */}
            <circle
              cx="120"
              cy="120"
              r={radius}
              stroke="currentColor"
              strokeWidth="10"
              className={isDarkMode ? 'text-slate-800' : 'text-slate-200'}
              fill="transparent"
            />
            {/* Animated progress ring */}
            <circle
              cx="120"
              cy="120"
              r={radius}
              stroke="url(#timerGrad)"
              strokeWidth="10"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-linear"
              fill="transparent"
            />
            <defs>
              <linearGradient id="timerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="50%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#a855f7" />
              </linearGradient>
            </defs>
          </svg>

          {/* Center Info */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-0.5">
              {t.autoStopIn}
            </span>
            <div className="text-3xl sm:text-5xl font-black tracking-tight tabular-nums font-mono drop-shadow-md">
              {formattedTime}
            </div>
            <span className="text-xs font-medium text-indigo-500 dark:text-indigo-300 max-w-[145px] sm:max-w-[175px] truncate mt-1">
              {title}
            </span>

            {/* Audio Wave Bars visualizer */}
            {state === 'playing' && (
              <div className="flex items-center gap-1 mt-2.5 h-4">
                {[4, 12, 8, 16, 10, 6, 14, 8].map((h, i) => (
                  <span
                    key={i}
                    className="w-1 bg-cyan-400 rounded-full animate-pulse"
                    style={{
                      height: `${h}px`,
                      animationDuration: `${0.4 + (i % 3) * 0.2}s`,
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Current Playing Track Pill */}
        {currentTrack && (
          <button
            type="button"
            onClick={onOpenSoundPicker}
            className={`mt-2 max-w-full flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium border transition ${
              isDarkMode
                ? 'bg-slate-800/80 border-slate-700 text-slate-200 hover:border-indigo-400'
                : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-400 shadow-sm'
            }`}
          >
            <Music className="w-3.5 h-3.5 text-indigo-400 animate-spin shrink-0" style={{ animationDuration: '8s' }} />
            <span className="font-semibold truncate max-w-[140px] sm:max-w-[180px]">{trackName}</span>
            <span className="text-[10px] text-indigo-500 dark:text-indigo-400 underline ml-0.5 whitespace-nowrap shrink-0">{t.changeTrack}</span>
          </button>
        )}
      </div>

      {/* Extension buttons (+5m, +15m, +30m) */}
      <div className="flex flex-wrap items-center justify-center gap-2 my-3 relative z-10">
        <button
          type="button"
          onClick={() => onAddMinutes(5)}
          className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border transition active:scale-95 ${
            isDarkMode
              ? 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700'
              : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
          }`}
          title={t.add5Mins}
        >
          <Plus className="w-3.5 h-3.5 text-indigo-400" />
          <span>{t.add5Mins}</span>
        </button>

        <button
          type="button"
          onClick={() => onAddMinutes(15)}
          className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border transition active:scale-95 ${
            isDarkMode
              ? 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700'
              : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
          }`}
          title={t.add15Mins}
        >
          <Plus className="w-3.5 h-3.5 text-indigo-400" />
          <span>{t.add15Mins}</span>
        </button>

        <button
          type="button"
          onClick={() => onAddMinutes(30)}
          className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border transition active:scale-95 ${
            isDarkMode
              ? 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700'
              : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
          }`}
          title={t.add30Mins}
        >
          <Plus className="w-3.5 h-3.5 text-indigo-400" />
          <span>{t.add30Mins}</span>
        </button>
      </div>

      {/* Main Playback Controls */}
      <div className="flex items-center justify-center gap-4 relative z-10 my-2">
        {/* Stop button */}
        <button
          type="button"
          onClick={onStop}
          className="p-3.5 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition active:scale-95"
          title={t.stop}
        >
          <Square className="w-5 h-5 fill-current" />
        </button>

        {/* Play / Pause toggle */}
        {state === 'playing' || state === 'fading' ? (
          <button
            type="button"
            onClick={onPause}
            className="p-5 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-xl shadow-indigo-500/30 transition active:scale-95"
            title={t.pause}
          >
            <Pause className="w-6 h-6 fill-current" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onResume}
            className="p-5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-xl shadow-emerald-500/30 transition active:scale-95"
            title={t.resume}
          >
            <Play className="w-6 h-6 fill-current ml-0.5" />
          </button>
        )}
      </div>

      {/* Volume slider & mute toggle */}
      <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center gap-3 relative z-10">
        <button
          type="button"
          onClick={onToggleMute}
          className="text-slate-400 hover:text-indigo-400 transition"
          title={isMuted ? t.unmute : t.mute}
        >
          {isMuted || volume === 0 ? (
            <VolumeX className="w-4 h-4 text-rose-400" />
          ) : (
            <Volume2 className="w-4 h-4" />
          )}
        </button>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={isMuted ? 0 : volume}
          onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
          className="flex-1 h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
        />
        <span className="text-[11px] font-mono font-medium text-slate-400 w-8 text-right">
          {Math.round((isMuted ? 0 : volume) * 100)}%
        </span>
      </div>
    </div>
  );
};
