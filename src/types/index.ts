export type SoundType =
  | 'rain'
  | 'ocean'
  | 'forest'
  | 'campfire'
  | 'delta_drone'
  | 'ambient_chords'
  | 'white_noise'
  | 'pink_noise';

export interface SoundTrack {
  id: string;
  name: string;
  description: string;
  category: 'nature' | 'relax' | 'noise' | 'custom';
  type: SoundType | 'custom_file';
  icon: string;
  duration?: number;
  fileBlob?: Blob;
  fileName?: string;
  fileSize?: number;
  uploadedAt?: number;
}

export interface TimerPreset {
  id: string;
  title: string;
  time: string; // "HH:MM" 24h format (e.g. "02:00", "03:00", "17:00" = 5:00 PM)
  playDurationMinutes: number; // Thời gian phát nhạc trước khi tự tắt (VD: 15p, 30p, 45p, 60p)
  soundTrackId: string;
  fadeOutSeconds: number; // Giảm âm dần trước khi tắt (VD: 30s, 60s)
  endAction: 'stop' | 'pink_noise' | 'chime';
  enabled: boolean;
  repeatDays: number[]; // [0,1,2,3,4,5,6] (0 = CN, 1 = T2, ..., 6 = T7), empty = chỉ phát 1 lần gần nhất
  headphonesOnly: boolean; // Chỉ phát qua tai nghe (Bluetooth / tai nghe có dây). Không phát ra loa ngoài.
  label?: string;
  createdAt: number;
}

export type PlaybackState = 'idle' | 'playing' | 'paused' | 'fading' | 'completed' | 'waiting_headphones';

export interface ActiveTimer {
  presetId: string;
  title: string;
  scheduledTime: string;
  totalSeconds: number;
  remainingSeconds: number;
  soundTrackId: string;
  state: PlaybackState;
  fadeOutSeconds: number;
  endAction: 'stop' | 'pink_noise' | 'chime';
  headphonesOnly: boolean;
  startedAt: number;
  initialVolume: number;
}

export interface AudioOutputDeviceInfo {
  deviceId: string;
  label: string;
  isHeadphone: boolean;
}
