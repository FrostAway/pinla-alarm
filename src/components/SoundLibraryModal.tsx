import React, { useState, useRef } from 'react';
import { SoundTrack } from '../types';
import { BUILT_IN_SOUNDS, audioEngine } from '../services/audioEngine';
import { saveCustomTrack, deleteCustomTrack } from '../services/db';
import { useI18n } from '../i18n/LanguageContext';
import {
  X,
  Play,
  Square,
  Upload,
  Music,
  CloudRain,
  Waves,
  Trees,
  Flame,
  Moon,
  Activity,
  Radio,
  Trash2,
  Check,
  FileAudio,
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  selectedTrackId: string;
  onSelectTrack: (track: SoundTrack) => void;
  customTracks: SoundTrack[];
  onRefreshCustomTracks: () => void;
  isDarkMode: boolean;
}

export const SoundLibraryModal: React.FC<Props> = ({
  isOpen,
  onClose,
  selectedTrackId,
  onSelectTrack,
  customTracks,
  onRefreshCustomTracks,
  isDarkMode,
}) => {
  const { t, getTrackName, getTrackDescription } = useI18n();
  const [activeTab, setActiveTab] = useState<'built_in' | 'custom'>('built_in');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'nature' | 'relax' | 'noise'>('all');
  const [previewingId, setPreviewingId] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'CloudRain':
        return <CloudRain className="w-5 h-5" />;
      case 'Waves':
        return <Waves className="w-5 h-5" />;
      case 'Trees':
        return <Trees className="w-5 h-5" />;
      case 'Flame':
        return <Flame className="w-5 h-5" />;
      case 'Moon':
        return <Moon className="w-5 h-5" />;
      case 'Activity':
        return <Activity className="w-5 h-5" />;
      case 'Radio':
        return <Radio className="w-5 h-5" />;
      default:
        return <Music className="w-5 h-5" />;
    }
  };

  const handlePreview = async (track: SoundTrack) => {
    if (previewingId === track.id) {
      audioEngine.stopAll();
      setPreviewingId(null);
    } else {
      audioEngine.stopAll();
      setPreviewingId(track.id);
      await audioEngine.playTrack(track);
    }
  };

  const handleSelect = (track: SoundTrack) => {
    if (previewingId) {
      audioEngine.stopAll();
      setPreviewingId(null);
    }
    onSelectTrack(track);
    onClose();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    if (!file.type.startsWith('audio/') && !/\.(mp3|wav|ogg|m4a|aac|flac)$/i.test(file.name)) {
      setUploadError(t.invalidFileError);
      return;
    }

    try {
      const newTrack: SoundTrack = {
        id: `custom_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        name: file.name.replace(/\.[^/.]+$/, ''),
        description: `(${(file.size / (1024 * 1024)).toFixed(1)} MB)`,
        category: 'custom',
        type: 'custom_file',
        icon: 'Music',
        fileBlob: file,
        fileName: file.name,
        fileSize: file.size,
        uploadedAt: Date.now(),
      };

      await saveCustomTrack(newTrack);
      onRefreshCustomTracks();
      setActiveTab('custom');
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err: any) {
      console.error('File upload error:', err);
      setUploadError(t.invalidFileError);
    }
  };

  const handleDeleteCustom = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(t.deleteCustomTrackConfirm)) {
      if (previewingId === id) {
        audioEngine.stopAll();
        setPreviewingId(null);
      }
      await deleteCustomTrack(id);
      onRefreshCustomTracks();
    }
  };

  const filteredBuiltIn = BUILT_IN_SOUNDS.filter((s) => {
    if (categoryFilter === 'all') return true;
    return s.category === categoryFilter;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className={`w-full max-w-lg rounded-3xl flex flex-col max-h-[90dvh] overflow-hidden shadow-2xl border transition-colors ${
          isDarkMode
            ? 'bg-slate-900 border-slate-800 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 shrink-0">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold truncate">{t.soundLibraryTitle}</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
              {t.soundLibrarySubtitle}
            </p>
          </div>
          <button
            onClick={() => {
              if (previewingId) {
                audioEngine.stopAll();
                setPreviewingId(null);
              }
              onClose();
            }}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex overflow-x-auto border-b border-slate-200 dark:border-slate-800 px-4 sm:px-5 pt-3 gap-2 shrink-0">
          <button
            onClick={() => setActiveTab('built_in')}
            className={`pb-3 px-2.5 sm:px-3 text-xs sm:text-sm font-semibold border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              activeTab === 'built_in'
                ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <Moon className="w-4 h-4 shrink-0" />
            <span>{t.tabBuiltIn} ({BUILT_IN_SOUNDS.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('custom')}
            className={`pb-3 px-2.5 sm:px-3 text-xs sm:text-sm font-semibold border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              activeTab === 'custom'
                ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <FileAudio className="w-4 h-4 shrink-0" />
            <span>{t.tabCustomFiles} ({customTracks.length})</span>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-5 space-y-4">
          {activeTab === 'built_in' ? (
            <>
              {/* Category pills */}
              <div className="flex gap-1.5 flex-wrap">
                {[
                  { id: 'all', label: t.filterAll },
                  { id: 'nature', label: t.filterNature },
                  { id: 'relax', label: t.filterRelax },
                  { id: 'noise', label: t.filterNoise },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setCategoryFilter(cat.id as any)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                      categoryFilter === cat.id
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : isDarkMode
                        ? 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Sound cards */}
              <div className="space-y-2.5">
                {filteredBuiltIn.map((track) => {
                  const isSelected = selectedTrackId === track.id;
                  const isPreviewing = previewingId === track.id;
                  const trackName = getTrackName(track);
                  const trackDesc = getTrackDescription(track);

                  return (
                    <div
                      key={track.id}
                      onClick={() => handleSelect(track)}
                      className={`flex items-center justify-between p-3.5 rounded-2xl cursor-pointer transition border ${
                        isSelected
                          ? 'border-indigo-500 bg-indigo-500/10 shadow-sm shadow-indigo-500/10'
                          : isDarkMode
                          ? 'border-slate-800 bg-slate-800/60 hover:bg-slate-800 hover:border-slate-700'
                          : 'border-slate-200 bg-slate-50 hover:bg-slate-100/80 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-indigo-600 text-white'
                              : isDarkMode
                              ? 'bg-slate-700 text-indigo-400'
                              : 'bg-indigo-100 text-indigo-600'
                          }`}
                        >
                          {getIcon(track.icon)}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-sm truncate">{trackName}</span>
                            {isSelected && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-400 shrink-0">
                                {t.selectedTrackBadge}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            {trackDesc}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0 ml-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePreview(track);
                          }}
                          className={`p-2 rounded-full transition ${
                            isPreviewing
                              ? 'bg-indigo-600 text-white animate-pulse'
                              : isDarkMode
                              ? 'hover:bg-slate-700 text-slate-400 hover:text-slate-200'
                              : 'hover:bg-slate-200 text-slate-500 hover:text-slate-800'
                          }`}
                          title={isPreviewing ? t.stopPreviewBtn : t.previewTrackBtn}
                        >
                          {isPreviewing ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                        </button>
                        {isSelected && <Check className="w-5 h-5 text-indigo-500 shrink-0" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="space-y-4">
              {/* Upload box */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition flex flex-col items-center justify-center gap-2 ${
                  isDarkMode
                    ? 'border-slate-700 bg-slate-800/40 hover:bg-slate-800/80 hover:border-indigo-500'
                    : 'border-slate-300 bg-slate-50 hover:bg-indigo-50/50 hover:border-indigo-400'
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
                  <Upload className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                    {t.uploadAudioBtn}
                  </span>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {t.uploadAudioHint}
                  </p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>

              {uploadError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs">
                  {uploadError}
                </div>
              )}

              {/* Custom tracks list */}
              {customTracks.length === 0 ? (
                <div className="text-center py-8 text-slate-500 text-xs">
                  {t.noCustomFilesHint}
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {t.tabCustomFiles} ({customTracks.length})
                  </div>
                  {customTracks.map((track) => {
                    const isSelected = selectedTrackId === track.id;
                    const isPreviewing = previewingId === track.id;

                    return (
                      <div
                        key={track.id}
                        onClick={() => handleSelect(track)}
                        className={`flex items-center justify-between p-3.5 rounded-2xl cursor-pointer transition border ${
                          isSelected
                            ? 'border-indigo-500 bg-indigo-500/10'
                            : isDarkMode
                            ? 'border-slate-800 bg-slate-800/60 hover:bg-slate-800 hover:border-slate-700'
                            : 'border-slate-200 bg-slate-50 hover:bg-slate-100 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-500 flex items-center justify-center shrink-0">
                            <FileAudio className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold text-sm truncate">{track.name}</span>
                              {isSelected && (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-400 shrink-0">
                                  {t.selectedTrackBadge}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                              {track.description}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0 ml-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handlePreview(track);
                            }}
                            className={`p-2 rounded-full transition ${
                              isPreviewing
                                ? 'bg-indigo-600 text-white animate-pulse'
                                : isDarkMode
                                ? 'hover:bg-slate-700 text-slate-400 hover:text-slate-200'
                                : 'hover:bg-slate-200 text-slate-500 hover:text-slate-800'
                            }`}
                            title={isPreviewing ? t.stopPreviewBtn : t.previewTrackBtn}
                          >
                            {isPreviewing ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleDeleteCustom(track.id, e)}
                            className="p-2 rounded-full text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition"
                            title={t.deleteCustomTrackBtn}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          {isSelected && <Check className="w-5 h-5 text-indigo-500 shrink-0" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">
          <button
            onClick={() => {
              if (previewingId) {
                audioEngine.stopAll();
                setPreviewingId(null);
              }
              onClose();
            }}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition ${
              isDarkMode
                ? 'bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700'
                : 'bg-slate-200 hover:bg-slate-300 text-slate-800'
            }`}
          >
            {t.doneBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
