import React, { useState } from 'react';
import { useI18n } from '../i18n/LanguageContext';
import {
  X,
  Smartphone,
  Terminal,
  Copy,
  Check,
  Package,
  FileCode,
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
}

export const BuildGuideModal: React.FC<Props> = ({ isOpen, onClose, isDarkMode }) => {
  const { t, language } = useI18n();
  const [activeTab, setActiveTab] = useState<'capacitor' | 'expo'>('capacitor');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!isOpen) return null;

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const capacitorCommands = `# 1. Install Capacitor for Android & iOS
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios

# 2. Initialize App Configuration
npx cap init "Pinla Alarm" "com.pinla.alarm" --web-dir="dist"

# 3. Build Web Code
npm run build

# 4. Add Android & iOS Platforms
npx cap add android
npx cap add ios

# 5. Sync Web Dist into Native Projects
npx cap sync

# 6. Open Android Studio to build .APK / .AAB
npx cap open android

# 7. Open Xcode on macOS to build .IPA / TestFlight
npx cap open ios`;

  const expoAppCode = `// React Native (Expo) App.tsx - Pinla Alarm Scheduled Music Timer
import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Alert,
} from 'react-native';
import { Audio } from 'expo-av';
import { Play } from 'lucide-react-native';

const ALARMS = [
  { id: '1', title: 'Night Timer 2:00 AM', time: '02:00', durationMin: 30, sound: 'https://cdn.freesound.org/previews/531/531947_11861866-lq.mp3' },
  { id: '2', title: 'Morning Alarm 6:30 AM', time: '06:30', durationMin: 20, sound: 'https://cdn.freesound.org/previews/517/517741_10674066-lq.mp3' },
  { id: '3', title: 'Afternoon Relax 5:00 PM', time: '17:00', durationMin: 45, sound: 'https://cdn.freesound.org/previews/400/400632_5121236-lq.mp3' },
];

export default function App() {
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeAlarm, setActiveAlarm] = useState<any>(null);

  useEffect(() => {
    async function initAudio() {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });
    }
    initAudio();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const hh = now.getHours().toString().padStart(2, '0');
      const mm = now.getMinutes().toString().padStart(2, '0');
      const currentTime = \`\${hh}:\${mm}\`;

      const matched = ALARMS.find((a) => a.time === currentTime);
      if (matched && !isPlaying) {
        startAlarm(matched);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const startAlarm = async (alarm: any) => {
    setActiveAlarm(alarm);
    const { sound: newSound } = await Audio.Sound.createAsync(
      { uri: alarm.sound },
      { shouldPlay: true, isLooping: true, volume: 0.8 }
    );
    setSound(newSound);
    setIsPlaying(true);

    setTimeout(async () => {
      await newSound.stopAsync();
      await newSound.unloadAsync();
      setSound(null);
      setIsPlaying(false);
      Alert.alert('Pinla Alarm', \`Completed \${alarm.durationMin} minutes music playback!\`);
    }, alarm.durationMin * 60 * 1000);
  };

  const stopMusic = async () => {
    if (sound) {
      await sound.stopAsync();
      await sound.unloadAsync();
      setSound(null);
    }
    setIsPlaying(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Text style={styles.headerTitle}>Pinla Alarm</Text>
      <Text style={styles.headerSubtitle}>Multiplatform Music Timer (iOS & Android)</Text>

      {isPlaying && (
        <View style={styles.playingCard}>
          <Text style={styles.playingTitle}>Playing: {activeAlarm?.title}</Text>
          <TouchableOpacity style={styles.stopBtn} onPress={stopMusic}>
            <Text style={styles.stopBtnText}>Stop Now</Text>
          </TouchableOpacity>
        </View>
      )}

      <Text style={styles.sectionHeader}>Scheduled Timers:</Text>
      {ALARMS.map((alarm) => (
        <View key={alarm.id} style={styles.alarmItem}>
          <View>
            <Text style={styles.alarmTime}>{alarm.time}</Text>
            <Text style={styles.alarmTitle}>{alarm.title} • {alarm.durationMin}m</Text>
          </View>
          <TouchableOpacity style={styles.playNowBtn} onPress={() => startAlarm(alarm)}>
            <Play color="#fff" size={18} fill="#fff" />
          </TouchableOpacity>
        </View>
      ))}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#090d16', padding: 20 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#818cf8', marginTop: 10 },
  headerSubtitle: { fontSize: 13, color: '#94a3b8', marginBottom: 20 },
  playingCard: { backgroundColor: '#312e81', padding: 16, borderRadius: 16, marginBottom: 20 },
  playingTitle: { color: '#fff', fontSize: 14, fontWeight: 'bold', marginBottom: 10 },
  stopBtn: { backgroundColor: '#f43f5e', padding: 10, borderRadius: 8, alignItems: 'center' },
  stopBtnText: { color: '#fff', fontWeight: 'bold' },
  sectionHeader: { color: '#cbd5e1', fontSize: 14, fontWeight: 'bold', marginBottom: 10 },
  alarmItem: { backgroundColor: '#1e293b', padding: 16, borderRadius: 16, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  alarmTime: { fontSize: 22, fontWeight: 'bold', color: '#fff', fontFamily: 'monospace' },
  alarmTitle: { color: '#94a3b8', fontSize: 12, marginTop: 4 },
  playNowBtn: { backgroundColor: '#6366f1', width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className={`w-full max-w-2xl rounded-3xl flex flex-col max-h-[92vh] shadow-2xl border transition-colors ${
          isDarkMode
            ? 'bg-slate-900 border-slate-800 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-500 to-cyan-500 flex items-center justify-center text-white shadow-md">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">{t.buildGuideTitle}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.buildGuideSubtitle}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 px-5 pt-3 gap-2">
          <button
            onClick={() => setActiveTab('capacitor')}
            className={`pb-3 px-3 text-xs sm:text-sm font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'capacitor'
                ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>{t.tabCapacitor}</span>
          </button>
          <button
            onClick={() => setActiveTab('expo')}
            className={`pb-3 px-3 text-xs sm:text-sm font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'expo'
                ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <FileCode className="w-4 h-4" />
            <span>{t.tabExpo}</span>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {activeTab === 'capacitor' ? (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-300 leading-relaxed">
                <p className="font-semibold text-slate-100 mb-1">
                  {t.capStep1Title}:
                </p>
                {t.capStep1Desc}
              </div>

              {/* Terminal Code Box */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{language === 'vi' ? 'Các lệnh thực thi trên máy tính của bạn:' : 'Terminal commands to execute:'}</span>
                  </span>
                  <button
                    onClick={() => copyToClipboard(capacitorCommands, 'cap_cmd')}
                    className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 font-medium"
                  >
                    {copiedKey === 'cap_cmd' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'cap_cmd' ? t.capCopied : t.capCopyCommand}</span>
                  </button>
                </div>
                <pre className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-slate-300 font-mono text-xs overflow-x-auto leading-relaxed">
                  {capacitorCommands}
                </pre>
              </div>

              {/* Steps explanation */}
              <div className="space-y-2 text-xs text-slate-400">
                <div className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-indigo-600/30 text-indigo-300 flex items-center justify-center font-bold shrink-0 text-[10px]">
                    1
                  </span>
                  <p>
                    <strong className="text-slate-200">{language === 'vi' ? 'Trên Android:' : 'On Android:'}</strong> {language === 'vi' ? 'Lệnh npx cap open android sẽ mở Android Studio. Bạn chỉ cần bấm Build > Build Bundle(s) / APK(s) > Build APK(s) là có ngay file cài đặt lên điện thoại.' : 'The command npx cap open android will open Android Studio. Select Build > Build Bundle(s) / APK(s) > Build APK(s) to generate the APK.'}
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-indigo-600/30 text-indigo-300 flex items-center justify-center font-bold shrink-0 text-[10px]">
                    2
                  </span>
                  <p>
                    <strong className="text-slate-200">{language === 'vi' ? 'Trên iOS (iPhone/iPad):' : 'On iOS (iPhone/iPad):'}</strong> {language === 'vi' ? 'Lệnh npx cap open ios sẽ mở Xcode trên máy Mac để cài trực tiếp vào iPhone thật hoặc xuất file IPA.' : 'The command npx cap open ios will open Xcode on macOS to install directly to an iPhone or export IPA for App Store / TestFlight.'}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-xs text-cyan-300 leading-relaxed">
                <p className="font-semibold text-slate-100 mb-1">
                  {t.expoTitle}:
                </p>
                {t.expoDesc}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-semibold text-slate-400">
                    {language === 'vi' ? 'File App.tsx cho dự án Expo:' : 'App.tsx file for Expo project:'}
                  </span>
                  <button
                    onClick={() => copyToClipboard(expoAppCode, 'expo_code')}
                    className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 font-medium"
                  >
                    {copiedKey === 'expo_code' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'expo_code' ? t.capCopied : t.capCopyCommand}</span>
                  </button>
                </div>
                <pre className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-slate-300 font-mono text-xs overflow-x-auto max-h-80 leading-relaxed">
                  {expoAppCode}
                </pre>
              </div>

              <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/80 text-xs font-mono text-slate-300 flex items-center justify-between">
                <span>eas build -p android --profile preview</span>
                <span className="text-[11px] text-emerald-400 font-sans">{language === 'vi' ? 'Xuất file APK trực tiếp không cần Android Studio' : 'Export APK directly via cloud without Android Studio'}</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">
          <button
            onClick={onClose}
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
