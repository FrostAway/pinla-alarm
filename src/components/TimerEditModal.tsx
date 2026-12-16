import React, { useState } from 'react';
import { TimerPreset, SoundTrack } from '../types';
import { from24h, to24h, formatTime12h, getTimeUntil } from '../utils/time';
import { useI18n } from '../i18n/LanguageContext';
import {
  X,
  Clock,
  Music,
  Sliders,
  Calendar,
  Save,
  ChevronRight,
  Bell,
  Headphones,
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSave: (timer: TimerPreset) => void;
  initialTimer?: TimerPreset | null;
  customTracks: SoundTrack[];
  onOpenSoundPicker: () => void;
  selectedTrack: SoundTrack;
  isDarkMode: boolean;
}

export const TimerEditModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onSave,
  initialTimer,
  selectedTrack,
  onOpenSoundPicker,
  isDarkMode,
}) => {
  const { t, getTrackName, getTrackDescription, formatRemainingTime } = useI18n();

  const initialTimeObj = from24h(initialTimer?.time || '02:00');
  const [hour12, setHour12] = useState<number>(initialTimeObj.hour12);
  const [minute, setMinute] = useState<number>(initialTimeObj.minute);
  const [period, setPeriod] = useState<'AM' | 'PM'>(initialTimeObj.period);

  const [title, setTitle] = useState(
    initialTimer?.title || t.quickPresetNight
  );
  const [playDurationMinutes, setPlayDurationMinutes] = useState<number>(
    initialTimer?.playDurationMinutes || 30
  );
  const [fadeOutSeconds, setFadeOutSeconds] = useState(
    initialTimer?.fadeOutSeconds ?? 30
  );
  const [endAction, setEndAction] = useState<'stop' | 'pink_noise' | 'chime'>(
    initialTimer?.endAction || 'stop'
  );
  const [repeatDays, setRepeatDays] = useState<number[]>(
    initialTimer?.repeatDays || [1, 2, 3, 4, 5, 6, 0] // Default to daily
  );
  const [headphonesOnly, setHeadphonesOnly] = useState<boolean>(
    initialTimer?.headphonesOnly ?? true // Default to true (headphones only)
  );

  const [validationError, setValidationError] = useState<string | null>(null);

  if (!isOpen) return null;

  const currentTime24 = to24h(hour12, minute, period);
  const timeUntilObj = getTimeUntil(currentTime24, repeatDays, formatRemainingTime);

  const quickTimes = [
    { label: '2:00 AM', h: 2, m: 0, p: 'AM' as const, title: t.quickPresetNight },
    { label: '3:00 AM', h: 3, m: 0, p: 'AM' as const, title: t.quickPresetLate },
    { label: '5:00 AM', h: 5, m: 0, p: 'AM' as const, title: t.quickPresetEarly },
    { label: '6:30 AM', h: 6, m: 30, p: 'AM' as const, title: t.quickPresetMorning },
    { label: '5:00 PM', h: 5, m: 0, p: 'PM' as const, title: t.quickPresetAfternoon },
    { label: '10:30 PM', h: 10, m: 30, p: 'PM' as const, title: t.quickPresetSleep },
  ];

  const quickDurations = [15, 30, 45, 60, 90, 120];

  const daysOfWeek = [
    { num: 1, label: t.daysShort[1] || 'T2' },
    { num: 2, label: t.daysShort[2] || 'T3' },
    { num: 3, label: t.daysShort[3] || 'T4' },
    { num: 4, label: t.daysShort[4] || 'T5' },
    { num: 5, label: t.daysShort[5] || 'T6' },
    { num: 6, label: t.daysShort[6] || 'T7' },
    { num: 0, label: t.daysShort[0] || 'CN' },
  ];

  const toggleDay = (day: number) => {
    setRepeatDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort()
    );
  };

  const handleSave = () => {
    if (playDurationMinutes <= 0) {
      setValidationError(t.durationValidationError);
      return;
    }

    const timerToSave: TimerPreset = {
      id:
        initialTimer?.id ||
        `alarm_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      title: title.trim() || `${t.appName} ${formatTime12h(currentTime24)}`,
      time: currentTime24,
      playDurationMinutes,
      soundTrackId: selectedTrack.id,
      fadeOutSeconds,
      endAction,
      enabled: initialTimer ? initialTimer.enabled : true,
      repeatDays,
      headphonesOnly,
      createdAt: initialTimer?.createdAt || Date.now(),
    };

    onSave(timerToSave);
    onClose();
  };

  const trackName = getTrackName(selectedTrack);
  const trackDesc = getTrackDescription(selectedTrack);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className={`w-full max-w-lg rounded-3xl flex flex-col max-h-[90dvh] overflow-hidden shadow-2xl border transition-colors ${
          isDarkMode
            ? 'bg-slate-900 border-slate-800 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-md shrink-0">
              <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold truncate">
                {initialTimer ? t.editModalEditTitle : t.editModalCreateTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {t.editModalSubtitle}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-5 space-y-5">
          {/* 1. Mốc Thời Gian Phát Nhạc (2 AM, 3 AM, 5 PM...) */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-indigo-400 mb-2 flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              <span>{t.timeTargetSection}</span>
            </label>

            {/* Large 12H Time Picker */}
            <div
              className={`p-3 sm:p-4 rounded-3xl border flex flex-wrap sm:flex-nowrap items-center justify-center gap-2 sm:gap-3.5 ${
                isDarkMode ? 'bg-slate-800/80 border-slate-700' : 'bg-slate-50 border-slate-200'
              }`}
            >
              {/* Hours */}
              <div className="flex flex-col items-center">
                <span className="text-[10px] uppercase font-bold text-slate-400 mb-1">{t.hourLabel}</span>
                <div className="flex items-center gap-1 sm:gap-1.5">
                  <button
                    type="button"
                    onClick={() => setHour12((h) => (h === 1 ? 12 : h - 1))}
                    className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl font-bold flex items-center justify-center text-base transition ${
                      isDarkMode
                        ? 'bg-slate-700/70 hover:bg-slate-700 text-slate-100'
                        : 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                    }`}
                  >
                    -
                  </button>
                  <span className="w-9 sm:w-12 text-center font-mono tabular-nums font-black text-2xl sm:text-3xl">
                    {hour12.toString().padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setHour12((h) => (h === 12 ? 1 : h + 1))}
                    className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl font-bold flex items-center justify-center text-base transition ${
                      isDarkMode
                        ? 'bg-slate-700/70 hover:bg-slate-700 text-slate-100'
                        : 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                    }`}
                  >
                    +
                  </button>
                </div>
              </div>

              <span className="text-2xl sm:text-3xl font-black text-slate-500 pt-3 sm:pt-4">:</span>

              {/* Minutes */}
              <div className="flex flex-col items-center">
                <span className="text-[10px] uppercase font-bold text-slate-400 mb-1">{t.minuteLabel}</span>
                <div className="flex items-center gap-1 sm:gap-1.5">
                  <button
                    type="button"
                    onClick={() => setMinute((m) => (m === 0 ? 55 : Math.max(0, m - 5)))}
                    className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl font-bold flex items-center justify-center text-base transition ${
                      isDarkMode
                        ? 'bg-slate-700/70 hover:bg-slate-700 text-slate-100'
                        : 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                    }`}
                  >
                    -
                  </button>
                  <span className="w-9 sm:w-12 text-center font-mono tabular-nums font-black text-2xl sm:text-3xl">
                    {minute.toString().padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMinute((m) => (m >= 55 ? 0 : m + 5))}
                    className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl font-bold flex items-center justify-center text-base transition ${
                      isDarkMode
                        ? 'bg-slate-700/70 hover:bg-slate-700 text-slate-100'
                        : 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                    }`}
                  >
                    +
                  </button>
                </div>
              </div>

              {/* AM / PM toggle */}
              <div className="flex flex-row sm:flex-col gap-1.5 sm:gap-1 w-full sm:w-auto justify-center pt-2 sm:pt-0 sm:ml-1 border-t sm:border-t-0 border-slate-200 dark:border-slate-700/60">
                <button
                  type="button"
                  onClick={() => setPeriod('AM')}
                  className={`flex-1 sm:flex-none px-3 py-1.5 rounded-xl font-bold text-xs transition ${
                    period === 'AM'
                      ? 'bg-indigo-600 text-white shadow-md'
                      : isDarkMode
                      ? 'bg-slate-700/60 text-slate-300 hover:text-white'
                      : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                  }`}
                >
                  AM
                </button>
                <button
                  type="button"
                  onClick={() => setPeriod('PM')}
                  className={`flex-1 sm:flex-none px-3 py-1.5 rounded-xl font-bold text-xs transition ${
                    period === 'PM'
                      ? 'bg-purple-600 text-white shadow-md'
                      : isDarkMode
                      ? 'bg-slate-700/60 text-slate-300 hover:text-white'
                      : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                  }`}
                >
                  PM
                </button>
              </div>
            </div>

            {/* Time until helper */}
            <div className="mt-2 text-center text-xs font-semibold text-emerald-400">
              {formatTime12h(currentTime24)} ({currentTime24}) — {timeUntilObj.text}
            </div>

            {/* Quick time chips */}
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {quickTimes.map((qt) => (
                <button
                  key={qt.label}
                  type="button"
                  onClick={() => {
                    setHour12(qt.h);
                    setMinute(qt.m);
                    setPeriod(qt.p);
                    setTitle(qt.title);
                  }}
                  className={`px-2.5 py-1 rounded-xl text-xs font-medium border transition ${
                    hour12 === qt.h && minute === qt.m && period === qt.p
                      ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                      : isDarkMode
                      ? 'bg-slate-800/60 border-slate-700 text-slate-300 hover:bg-slate-700'
                      : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {qt.label}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Tên Gợi Nhớ */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              {t.timerTitleLabel}
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.timerTitlePlaceholder}
              className={`w-full px-4 py-2.5 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 transition ${
                isDarkMode
                  ? 'bg-slate-800/80 border-slate-700 text-white placeholder-slate-500'
                  : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
              }`}
            />
          </div>

          {/* 3. Thời Gian Phát Nhạc Rồi Tự Tắt */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                <Sliders className="w-4 h-4" />
                <span>{t.playDurationLabel}</span>
              </label>
              <span className="text-xs font-black text-indigo-400">
                {playDurationMinutes} {t.secondsSuffix === 'giây' ? 'phút' : 'mins'}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {quickDurations.map((dur) => (
                <button
                  key={dur}
                  type="button"
                  onClick={() => setPlayDurationMinutes(dur)}
                  className={`flex-1 min-w-[65px] py-2 rounded-xl text-xs font-bold text-center border transition ${
                    playDurationMinutes === dur
                      ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                      : isDarkMode
                      ? 'bg-slate-800/60 border-slate-700 text-slate-300 hover:bg-slate-700'
                      : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {dur} {t.secondsSuffix === 'giây' ? 'phút' : 'm'}
                </button>
              ))}
            </div>

            {/* Custom minute slider */}
            <div className="mt-3 flex items-center gap-3">
              <input
                type="range"
                min="5"
                max="180"
                step="5"
                value={playDurationMinutes}
                onChange={(e) => setPlayDurationMinutes(parseInt(e.target.value, 10))}
                className="flex-1 h-2 bg-slate-300 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
              <span className="text-xs font-mono tabular-nums font-bold text-slate-700 dark:text-slate-300 w-12 text-right shrink-0">
                {playDurationMinutes}m
              </span>
            </div>
          </div>

          {/* 4. Chọn Bản Nhạc / Tệp */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-indigo-400 mb-1.5 flex items-center gap-1.5">
              <Music className="w-4 h-4" />
              <span>{t.soundSelectLabel}</span>
            </label>
            <div
              onClick={onOpenSoundPicker}
              className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition ${
                isDarkMode
                  ? 'bg-slate-800/60 border-slate-700 hover:bg-slate-800 hover:border-indigo-500'
                  : 'bg-slate-50 border-slate-200 hover:bg-slate-100 hover:border-indigo-400'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center shrink-0">
                  <Music className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="font-semibold text-sm truncate">{trackName}</div>
                  <div className="text-xs text-slate-400 truncate">
                    {trackDesc}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 text-xs font-bold text-indigo-400 shrink-0 ml-2">
                <span>{t.changeSoundBtn}</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* 4. Chế độ chỉ phát qua tai nghe */}
          <div
            className={`p-4 rounded-2xl border transition-all ${
              headphonesOnly
                ? 'bg-cyan-500/10 border-cyan-500/30'
                : isDarkMode
                ? 'bg-slate-800/40 border-slate-700'
                : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                    headphonesOnly
                      ? 'bg-cyan-500/20 text-cyan-300'
                      : 'bg-slate-700/60 text-slate-400'
                  }`}
                >
                  <Headphones className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-bold text-xs text-slate-900 dark:text-slate-100">
                      {t.headphonesOnlyLabel}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    {t.headphonesOnlyDesc}
                  </p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-1">
                <input
                  type="checkbox"
                  checked={headphonesOnly}
                  onChange={(e) => setHeadphonesOnly(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-10 h-5 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-5 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-cyan-500"></div>
              </label>
            </div>
          </div>

          {/* 5. Giảm âm dần (Fade-out) */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-slate-400">
                {t.fadeOutLabel}
              </span>
              <span className="text-xs font-bold text-indigo-400">
                {fadeOutSeconds} {t.secondsSuffix}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[
                { sec: 15, label: `15s` },
                { sec: 30, label: `30s` },
                { sec: 60, label: `60s` },
                { sec: 120, label: `120s` },
              ].map((f) => (
                <button
                  key={f.sec}
                  type="button"
                  onClick={() => setFadeOutSeconds(f.sec)}
                  className={`py-2 px-1 rounded-xl text-xs font-medium text-center transition border ${
                    fadeOutSeconds === f.sec
                      ? 'bg-indigo-600 text-white border-indigo-500'
                      : isDarkMode
                      ? 'bg-slate-800/60 border-slate-700 text-slate-400 hover:bg-slate-700'
                      : 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* 6. Lặp lại các ngày trong tuần */}
          <div
            className={`p-4 rounded-2xl border space-y-2.5 ${
              isDarkMode ? 'bg-slate-800/40 border-slate-700' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5 min-w-0">
                <Calendar className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span className="truncate">{t.repeatSectionLabel}</span>
              </span>
              <button
                type="button"
                onClick={() =>
                  setRepeatDays(
                    repeatDays.length === 7 ? [] : [1, 2, 3, 4, 5, 6, 0]
                  )
                }
                className="text-[11px] font-bold text-indigo-500 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
              >
                {repeatDays.length === 7 ? t.repeatOnce : t.repeatDaily}
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
              {daysOfWeek.map((d) => {
                const isSelected = repeatDays.includes(d.num);
                return (
                  <button
                    key={d.num}
                    type="button"
                    onClick={() => toggleDay(d.num)}
                    className={`h-9 w-full rounded-xl text-xs font-bold transition flex items-center justify-center ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : isDarkMode
                        ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                    }`}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
          </div>

          {validationError && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium">
              {validationError}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-3.5 sm:p-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className={`px-4 sm:px-5 py-3 rounded-2xl text-sm font-semibold transition whitespace-nowrap shrink-0 ${
              isDarkMode
                ? 'bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700'
                : 'bg-slate-200 hover:bg-slate-300 text-slate-800'
            }`}
          >
            {t.cancelBtn}
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="flex-1 min-w-0 px-3 sm:px-4 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-xs sm:text-sm font-bold text-white shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-1.5 sm:gap-2 transition"
          >
            <Save className="w-4 h-4 shrink-0" />
            <span className="truncate">{t.saveTimerBtn} ({formatTime12h(currentTime24)})</span>
          </button>
        </div>
      </div>
    </div>
  );
};
