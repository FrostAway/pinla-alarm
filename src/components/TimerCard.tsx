import React from 'react';
import { TimerPreset, SoundTrack } from '../types';
import { formatTime12h, getTimeUntil } from '../utils/time';
import { useI18n } from '../i18n/LanguageContext';
import {
  Play,
  Clock,
  Music,
  Edit2,
  Trash2,
  Copy,
  Calendar,
  Volume2,
  Bell,
  Headphones,
} from 'lucide-react';

interface Props {
  timer: TimerPreset;
  soundTrack?: SoundTrack;
  isActive: boolean;
  onStart: (timer: TimerPreset) => void;
  onEdit: (timer: TimerPreset) => void;
  onDelete: (id: string) => void;
  onDuplicate: (timer: TimerPreset) => void;
  onToggleEnabled: (id: string) => void;
  isDarkMode: boolean;
}

export const TimerCard: React.FC<Props> = ({
  timer,
  soundTrack,
  isActive,
  onStart,
  onEdit,
  onDelete,
  onDuplicate,
  onToggleEnabled,
  isDarkMode,
}) => {
  const { t, getTrackName, formatRemainingTime, formatRepeatLabel } = useI18n();

  const time12h = formatTime12h(timer.time);
  const timeUntilObj = getTimeUntil(timer.time, timer.repeatDays, formatRemainingTime);
  const repeatLabel = formatRepeatLabel(timer.repeatDays);
  const soundName = getTrackName(soundTrack);

  return (
    <div
      className={`p-4 sm:p-5 rounded-3xl border transition-all duration-200 relative ${
        isActive
          ? 'ring-2 ring-indigo-500 bg-indigo-500/10 border-indigo-500/50 shadow-xl shadow-indigo-500/15'
          : !timer.enabled
          ? 'opacity-60 bg-slate-900/40 border-slate-800'
          : isDarkMode
          ? 'bg-slate-900/80 border-slate-800/90 hover:border-slate-700 shadow-sm'
          : 'bg-white border-slate-200 hover:border-slate-300 shadow-sm'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        {/* Left Info: Time + Details */}
        <div className="min-w-0 flex-1">
          {/* Header row: Status & Repeat info */}
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ${
                isActive
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 animate-pulse'
                  : timer.enabled
                  ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/20'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              <Bell className="w-3 h-3" />
              <span>{isActive ? t.playingBadge : timer.enabled ? timeUntilObj.text : t.disabledBadge}</span>
            </span>

            <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
              <Calendar className="w-3 h-3 text-slate-500" />
              <span>{repeatLabel}</span>
            </span>

            {timer.headphonesOnly ? (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/25 flex items-center gap-1">
                <Headphones className="w-3 h-3" />
                <span>{t.headphonesOnlyBadge}</span>
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-800 text-slate-400 flex items-center gap-1">
                <Volume2 className="w-3 h-3" />
                <span>{t.speakerAndHeadphonesBadge}</span>
              </span>
            )}
          </div>

          {/* Big Time Display */}
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-xl sm:text-3xl font-black font-mono tabular-nums tracking-tight text-slate-900 dark:text-white">
              {time12h}
            </span>
            <span className="text-xs font-mono font-medium text-slate-500">
              ({timer.time})
            </span>
          </div>

          {/* Alarm Title */}
          <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 truncate mt-1">
            {timer.title}
          </h3>

          {/* Music Track & Play duration */}
          <div className="mt-2.5 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
            <div
              className={`flex items-center gap-1 px-2.5 py-1 rounded-xl border max-w-full ${
                isDarkMode
                  ? 'bg-slate-800/50 border-slate-700/50'
                  : 'bg-slate-100 border-slate-200'
              }`}
            >
              <Music className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400 shrink-0" />
              <span className="truncate max-w-[130px] font-medium text-slate-700 dark:text-slate-300">
                {soundName}
              </span>
            </div>

            <div
              className={`flex items-center gap-1 px-2.5 py-1 rounded-xl border max-w-full ${
                isDarkMode
                  ? 'bg-slate-800/50 border-slate-700/50'
                  : 'bg-slate-100 border-slate-200'
              }`}
            >
              <Clock className="w-3.5 h-3.5 text-sky-500 dark:text-sky-400 shrink-0" />
              <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">
                {t.playForMinsThenStop(timer.playDurationMinutes)}
              </span>
            </div>

            {timer.fadeOutSeconds > 0 && (
              <span className="text-[10px] text-slate-500 dark:text-slate-400">
                ({t.fadeOutSeconds(timer.fadeOutSeconds)})
              </span>
            )}
          </div>
        </div>

        {/* Right Action: Play Now / Test button */}
        <div className="flex flex-col items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onStart(timer)}
            className={`w-12 h-12 rounded-2xl flex items-center justify-center transition shadow-md active:scale-95 ${
              isActive
                ? 'bg-rose-600 text-white animate-pulse'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/25'
            }`}
            title={isActive ? t.previewing : t.previewNow}
          >
            {isActive ? (
              <Volume2 className="w-5 h-5 animate-bounce" />
            ) : (
              <Play className="w-5 h-5 fill-current ml-0.5" />
            )}
          </button>
          <span className="text-[10px] font-semibold text-slate-400">
            {isActive ? t.playingBadge : t.previewNow}
          </span>
        </div>
      </div>

      {/* Bottom Toolbar */}
      <div className="mt-3.5 pt-3 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between gap-2 text-xs">
        {/* Enable / Disable toggle */}
        <label className="flex items-center gap-2 cursor-pointer select-none min-w-0">
          <input
            type="checkbox"
            checked={timer.enabled}
            onChange={() => onToggleEnabled(timer.id)}
            className="sr-only peer"
          />
          <div className="relative shrink-0 w-9 h-5 bg-slate-300 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-4 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
          <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 truncate">
            {timer.enabled ? t.timerEnabledToggle : t.timerDisabledToggle}
          </span>
        </label>

        {/* Edit / Duplicate / Delete actions */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onDuplicate(timer)}
            className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-indigo-500 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            title={t.duplicateTooltip}
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onEdit(timer)}
            className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-indigo-500 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            title={t.editTooltip}
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (confirm(t.deleteConfirm)) {
                onDelete(timer.id);
              }
            }}
            className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-500 dark:hover:text-rose-400 hover:bg-rose-500/10 transition"
            title={t.deleteTooltip}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
