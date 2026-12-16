import React, { useState, useEffect } from 'react';
import { headphoneDetector } from '../services/headphoneDetector';
import { audioEngine } from '../services/audioEngine';
import { AudioOutputDeviceInfo } from '../types';
import { useI18n } from '../i18n/LanguageContext';
import {
  X,
  Headphones,
  CheckCircle2,
  AlertTriangle,
  Volume2,
  RefreshCw,
  ShieldCheck,
  Info,
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
}

export const HeadphoneModal: React.FC<Props> = ({ isOpen, onClose, isDarkMode }) => {
  const { t } = useI18n();
  const [isConnected, setIsConnected] = useState(true);
  const [deviceName, setDeviceName] = useState(t.defaultHeadphonesName);
  const [devices, setDevices] = useState<AudioOutputDeviceInfo[]>([]);
  const [selectedSinkId, setSelectedSinkId] = useState<string>('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(false);

  const refreshDevices = async () => {
    setIsRefreshing(true);
    const info = await headphoneDetector.getAudioDevices();
    setIsConnected(info.headphonesConnected);
    setDeviceName(info.deviceName || t.defaultHeadphonesName);
    setDevices(info.devices);
    setIsRefreshing(false);
  };

  useEffect(() => {
    if (isOpen) {
      refreshDevices();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleToggleManual = (connected: boolean) => {
    setIsConnected(connected);
    headphoneDetector.setManualStatus(
      connected,
      connected ? t.manualConnectedText : t.manualDisconnectedText
    );
  };

  const handleRequestPermission = async () => {
    const granted = await headphoneDetector.requestPermissions();
    setPermissionGranted(granted);
    refreshDevices();
  };

  const handleSelectOutput = async (deviceId: string) => {
    setSelectedSinkId(deviceId);
    await audioEngine.setAudioSinkId(deviceId);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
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
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center text-white shadow-md shrink-0">
              <Headphones className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold truncate">{t.headphoneModalHeader}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {t.headphoneModalSubtitle}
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

        {/* Body */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-5 space-y-4">
          {/* Current Connection Status Box */}
          <div
            className={`p-3.5 sm:p-4 rounded-2xl border flex items-center justify-between gap-3 ${
              isConnected
                ? 'bg-emerald-500/10 border-emerald-500/30'
                : 'bg-amber-500/10 border-amber-500/30'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  isConnected
                    ? 'bg-emerald-500/20 text-emerald-500 dark:text-emerald-400'
                    : 'bg-amber-500/20 text-amber-500 dark:text-amber-400'
                }`}
              >
                {isConnected ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : (
                  <AlertTriangle className="w-5 h-5" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate">
                  {isConnected ? t.headphoneDetectedStatus : t.headphoneNotDetectedStatus}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                  {deviceName}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={refreshDevices}
              className={`p-2 rounded-xl transition shrink-0 ${
                isDarkMode
                  ? 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                  : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
              }`}
              title={t.rescanDevices}
            >
              <RefreshCw
                className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`}
              />
            </button>
          </div>

          {/* Quick Override Switch */}
          <div
            className={`p-4 rounded-2xl border space-y-2.5 ${
              isDarkMode ? 'bg-slate-800/50 border-slate-700/80' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                  {t.manualStatusToggleTitle}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5">
                  {t.manualStatusToggleDesc}
                </span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={isConnected}
                  onChange={(e) => handleToggleManual(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-10 h-5 bg-slate-300 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-5 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
              </label>
            </div>
          </div>

          {/* How it works info */}
          <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-700 dark:text-indigo-300 space-y-2">
            <div className="font-bold text-slate-900 dark:text-slate-200 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-indigo-500 dark:text-indigo-400 shrink-0" />
              <span>{t.howItWorksTitle}</span>
            </div>
            <ul className="list-disc list-inside space-y-1.5 text-slate-700 dark:text-slate-300 text-[11px] leading-relaxed">
              <li>
                <strong>{t.howItWorksRule1Title}</strong> {t.howItWorksRule1Desc}
              </li>
              <li>
                <strong>{t.howItWorksRule2Title}</strong> {t.howItWorksRule2Desc}
              </li>
              <li>
                <strong>{t.howItWorksRule3Title}</strong> {t.howItWorksRule3Desc}
              </li>
            </ul>
          </div>

          {/* Device output routing if supported */}
          {devices.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {t.audioOutputDevicesTitle}
                </span>
              </div>
              <div className="space-y-1.5">
                {devices.map((d) => (
                  <button
                    key={d.deviceId}
                    type="button"
                    onClick={() => handleSelectOutput(d.deviceId)}
                    className={`w-full p-3 rounded-xl border text-left text-xs font-semibold flex items-center justify-between transition ${
                      selectedSinkId === d.deviceId
                        ? 'bg-indigo-600 text-white border-indigo-500'
                        : isDarkMode
                        ? 'bg-slate-800/60 border-slate-700 text-slate-300 hover:bg-slate-800'
                        : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {d.isHeadphone ? (
                        <Headphones className="w-4 h-4 text-cyan-400 shrink-0" />
                      ) : (
                        <Volume2 className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                      <span className="truncate">{d.label}</span>
                    </div>
                    {d.isHeadphone && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-bold shrink-0">
                        {t.headphonesButtonLabel}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Permission trigger if labels are hidden */}
          {!permissionGranted && (
            <div className="text-center pt-2">
              <button
                type="button"
                onClick={handleRequestPermission}
                className="text-xs font-semibold text-indigo-400 hover:underline flex items-center justify-center gap-1 mx-auto"
              >
                <Info className="w-3.5 h-3.5" />
                <span>{t.requestPermissionBtn}</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold text-white transition"
          >
            {t.doneBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
