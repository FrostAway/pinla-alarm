import { SoundTrack, SoundType } from '../types';

export const BUILT_IN_SOUNDS: SoundTrack[] = [
  {
    id: 'rain',
    name: 'Mưa Rơi Bên Cửa Sổ',
    description: 'Tiếng mưa rào êm dịu, vỗ về giấc ngủ sâu',
    category: 'nature',
    type: 'rain',
    icon: 'CloudRain',
  },
  {
    id: 'ocean',
    name: 'Sóng Biển Ban Đêm',
    description: 'Từng đợt sóng biển dập dềnh thư thái',
    category: 'nature',
    type: 'ocean',
    icon: 'Waves',
  },
  {
    id: 'forest',
    name: 'Rừng Khuya & Tiếng Suối',
    description: 'Gió nhẹ qua tán lá cùng suối róc rách',
    category: 'nature',
    type: 'forest',
    icon: 'Trees',
  },
  {
    id: 'campfire',
    name: 'Đống Lửa Trại Ấm Áp',
    description: 'Tiếng củi lách tách ấm nồng xua tan mỏi mệt',
    category: 'nature',
    type: 'campfire',
    icon: 'Flame',
  },
  {
    id: 'ambient_chords',
    name: 'Giai Điệu Thiền & Piano',
    description: 'Hợp âm Lofi mơ màng kết nối tâm trí',
    category: 'relax',
    type: 'ambient_chords',
    icon: 'Music',
  },
  {
    id: 'delta_drone',
    name: 'Sóng Não Delta (Ngủ Sâu)',
    description: 'Binaural beats 3Hz kích thích thư giãn sâu',
    category: 'relax',
    type: 'delta_drone',
    icon: 'Moon',
  },
  {
    id: 'pink_noise',
    name: 'Tiếng Ồn Hồng (Pink Noise)',
    description: 'Cân bằng dải âm giúp lọc tiếng ồn xung quanh',
    category: 'noise',
    type: 'pink_noise',
    icon: 'Activity',
  },
  {
    id: 'white_noise',
    name: 'Tiếng Ồn Trắng (White Noise)',
    description: 'Âm thanh êm đềm liên tục bảo vệ giấc ngủ',
    category: 'noise',
    type: 'white_noise',
    icon: 'Radio',
  },
];

class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private customAudioEl: HTMLAudioElement | null = null;
  private activeNodes: { stop?: () => void; intervalId?: any }[] = [];
  private currentVolume = 0.8;
  private isMuted = false;
  private currentTrackName = '';
  private currentTrackSubtitle = '';
  private fadeInterval: any = null;

  private ensureAudioContext(): AudioContext {
    if (!this.ctx || this.ctx.state === 'closed') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch((err) => console.warn('Could not resume audio context:', err));
    }
    if (!this.masterGain && this.ctx) {
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.currentVolume, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  public setVolume(volume: number) {
    this.currentVolume = Math.max(0, Math.min(1, volume));
    if (this.ctx && this.masterGain && !this.isMuted) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(this.currentVolume, this.ctx.currentTime, 0.05);
    }
    if (this.customAudioEl && !this.isMuted) {
      this.customAudioEl.volume = this.currentVolume;
    }
  }

  public getVolume(): number {
    return this.currentVolume;
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    this.setVolume(this.currentVolume);
    if (this.isMuted) {
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
      }
      if (this.customAudioEl) {
        this.customAudioEl.volume = 0;
      }
    }
    return this.isMuted;
  }

  private currentSinkId: string = '';

  public async setAudioSinkId(deviceId: string): Promise<boolean> {
    this.currentSinkId = deviceId;
    try {
      if (this.customAudioEl && 'setSinkId' in this.customAudioEl) {
        await (this.customAudioEl as any).setSinkId(deviceId);
      }
      if (this.ctx && 'setSinkId' in this.ctx) {
        await (this.ctx as any).setSinkId(deviceId);
      }
      return true;
    } catch (e) {
      console.warn('Could not setSinkId:', e);
      return false;
    }
  }

  public stopAll() {
    if (this.fadeInterval) {
      clearInterval(this.fadeInterval);
      this.fadeInterval = null;
    }

    // Stop synthesized nodes
    this.activeNodes.forEach((node) => {
      try {
        if (node.stop) node.stop();
        if (node.intervalId) clearInterval(node.intervalId);
      } catch (err) {
        // ignore
      }
    });
    this.activeNodes = [];

    // Stop custom audio element
    if (this.customAudioEl) {
      this.customAudioEl.pause();
      this.customAudioEl.src = '';
      this.customAudioEl.remove();
      this.customAudioEl = null;
    }

    this.updateMediaSession(false);
  }

  public async playTrack(
    track: SoundTrack,
    onMediaPlay?: () => void,
    onMediaPause?: () => void
  ): Promise<void> {
    this.stopAll();
    const ctx = this.ensureAudioContext();

    this.currentTrackName = track.name;
    this.currentTrackSubtitle = track.category === 'custom' ? 'Tệp người dùng' : 'Pinla Thư Giãn';

    // Reset master gain back to current target volume
    if (this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.currentVolume, ctx.currentTime);
    }

    if (this.currentSinkId) {
      if ('setSinkId' in ctx) {
        try {
          await (ctx as any).setSinkId(this.currentSinkId);
        } catch (e) {
          // ignore
        }
      }
    }

    if (track.type === 'custom_file' && track.fileBlob) {
      // Play custom user file via HTML5 Audio
      const blobUrl = URL.createObjectURL(track.fileBlob);
      const audio = new Audio();
      audio.src = blobUrl;
      audio.loop = true;
      audio.volume = this.isMuted ? 0 : this.currentVolume;

      if (this.currentSinkId && 'setSinkId' in audio) {
        try {
          await (audio as any).setSinkId(this.currentSinkId);
        } catch (e) {
          // ignore
        }
      }

      await audio.play();
      this.customAudioEl = audio;
    } else {
      // Procedural synthesizer
      this.playProceduralSound(track.type as SoundType, ctx);
    }

    this.setupMediaSession(onMediaPlay, onMediaPause);
    this.updateMediaSession(true);
  }

  public playChime() {
    try {
      const ctx = this.ensureAudioContext();
      const now = ctx.currentTime;
      const frequencies = [528, 660, 792, 1056]; // Calming Solfeggio / Bell harmonic

      frequencies.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.15);

        gain.gain.setValueAtTime(0, now + idx * 0.15);
        gain.gain.linearRampToValueAtTime(0.2 / (idx + 1), now + idx * 0.15 + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.15 + 2.5);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + idx * 0.15);
        osc.stop(now + idx * 0.15 + 3.0);
      });
    } catch (err) {
      console.warn('Could not play chime:', err);
    }
  }

  public startFadeOut(durationSeconds: number, onComplete: () => void) {
    if (this.fadeInterval) clearInterval(this.fadeInterval);

    const steps = 30;
    const intervalMs = (durationSeconds * 1000) / steps;
    const startingVolume = this.currentVolume;
    let currentStep = 0;

    this.fadeInterval = setInterval(() => {
      currentStep++;
      const ratio = Math.max(0, 1 - currentStep / steps);
      const nextVol = startingVolume * ratio;

      if (this.ctx && this.masterGain && !this.isMuted) {
        this.masterGain.gain.setValueAtTime(nextVol, this.ctx.currentTime);
      }
      if (this.customAudioEl && !this.isMuted) {
        this.customAudioEl.volume = nextVol;
      }

      if (currentStep >= steps) {
        clearInterval(this.fadeInterval);
        this.fadeInterval = null;
        this.stopAll();
        onComplete();
      }
    }, intervalMs);
  }

  private playProceduralSound(type: SoundType, ctx: AudioContext) {
    if (!this.masterGain) return;

    if (type === 'white_noise' || type === 'pink_noise') {
      this.setupNoise(type, ctx);
    } else if (type === 'rain') {
      this.setupRain(ctx);
    } else if (type === 'ocean') {
      this.setupOcean(ctx);
    } else if (type === 'forest') {
      this.setupForest(ctx);
    } else if (type === 'campfire') {
      this.setupCampfire(ctx);
    } else if (type === 'delta_drone') {
      this.setupDeltaDrone(ctx);
    } else if (type === 'ambient_chords') {
      this.setupAmbientChords(ctx);
    }
  }

  // --- PROCEDURAL GENERATORS ---

  private setupNoise(type: 'white_noise' | 'pink_noise', ctx: AudioContext) {
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      if (type === 'pink_noise') {
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
        b6 = white * 0.115926;
      } else {
        data[i] = white * 0.15;
      }
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = type === 'pink_noise' ? 1400 : 2500;

    noise.connect(filter);
    filter.connect(this.masterGain!);
    noise.start();

    this.activeNodes.push({ stop: () => noise.stop() });
  }

  private setupRain(ctx: AudioContext) {
    // Rain background: Pink noise with lowpass filter
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 1.5;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1100;

    const rainGain = ctx.createGain();
    rainGain.gain.value = 0.8;

    noise.connect(filter);
    filter.connect(rainGain);
    rainGain.connect(this.masterGain!);
    noise.start();

    // Occasional gentle water drops
    const dropInterval = setInterval(() => {
      if (Math.random() > 0.4) {
        const osc = ctx.createOscillator();
        const dropGain = ctx.createGain();
        osc.type = 'sine';
        const startFreq = 800 + Math.random() * 800;
        osc.frequency.setValueAtTime(startFreq, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(startFreq * 1.5, ctx.currentTime + 0.08);

        dropGain.gain.setValueAtTime(0.05, ctx.currentTime);
        dropGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

        osc.connect(dropGain);
        dropGain.connect(this.masterGain!);
        osc.start();
        osc.stop(ctx.currentTime + 0.09);
      }
    }, 280);

    this.activeNodes.push({
      stop: () => noise.stop(),
      intervalId: dropInterval,
    });
  }

  private setupOcean(ctx: AudioContext) {
    // Ocean waves using slow LFO on filtered noise
    const bufferSize = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.5;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 450;
    filter.Q.value = 2.5;

    const swellGain = ctx.createGain();
    swellGain.gain.value = 0.5;

    // LFO for periodic wave rolling in and out (~10-12s cycle)
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.09; // ~11 seconds wave

    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 350;

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    noise.connect(filter);
    filter.connect(swellGain);
    swellGain.connect(this.masterGain!);

    noise.start();
    lfo.start();

    this.activeNodes.push({
      stop: () => {
        noise.stop();
        lfo.stop();
      },
    });
  }

  private setupForest(ctx: AudioContext) {
    // Breeze + periodic gentle acoustic birds
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.0990460;
      b1 = 0.96300 * b1 + white * 0.2965164;
      b2 = 0.57000 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2) * 0.05;
    }

    const wind = ctx.createBufferSource();
    wind.buffer = buffer;
    wind.loop = true;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'lowpass';
    windFilter.frequency.value = 600;

    wind.connect(windFilter);
    windFilter.connect(this.masterGain!);
    wind.start();

    const birdInterval = setInterval(() => {
      if (Math.random() > 0.6) {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';

        const baseF = 2400 + Math.random() * 800;
        osc.frequency.setValueAtTime(baseF, now);
        osc.frequency.linearRampToValueAtTime(baseF + 400, now + 0.08);
        osc.frequency.linearRampToValueAtTime(baseF - 200, now + 0.16);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.04, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);

        osc.connect(gain);
        gain.connect(this.masterGain!);
        osc.start(now);
        osc.stop(now + 0.3);
      }
    }, 2500);

    this.activeNodes.push({
      stop: () => wind.stop(),
      intervalId: birdInterval,
    });
  }

  private setupCampfire(ctx: AudioContext) {
    // Warm low drone
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = 68;
    const oscGain = ctx.createGain();
    oscGain.gain.value = 0.12;

    osc.connect(oscGain);
    oscGain.connect(this.masterGain!);
    osc.start();

    // Crackling wood sparks
    const crackleInterval = setInterval(() => {
      if (Math.random() > 0.25) {
        const count = 1 + Math.floor(Math.random() * 3);
        for (let i = 0; i < count; i++) {
          const sparkBuffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.02), ctx.sampleRate);
          const sData = sparkBuffer.getChannelData(0);
          for (let j = 0; j < sData.length; j++) {
            sData[j] = (Math.random() * 2 - 1) * Math.exp(-j / (sData.length * 0.2));
          }
          const spark = ctx.createBufferSource();
          spark.buffer = sparkBuffer;
          const sparkGain = ctx.createGain();
          sparkGain.gain.value = 0.15 + Math.random() * 0.2;

          spark.connect(sparkGain);
          sparkGain.connect(this.masterGain!);
          spark.start(ctx.currentTime + i * 0.05);
        }
      }
    }, 350);

    this.activeNodes.push({
      stop: () => osc.stop(),
      intervalId: crackleInterval,
    });
  }

  private setupDeltaDrone(ctx: AudioContext) {
    // 108Hz Left, 111Hz Right for 3Hz Delta wave binaural beat
    const merger = ctx.createChannelMerger(2);

    const oscL = ctx.createOscillator();
    oscL.type = 'sine';
    oscL.frequency.value = 108;

    const oscR = ctx.createOscillator();
    oscR.type = 'sine';
    oscR.frequency.value = 111; // 3Hz difference

    // Warm sub harmonic
    const subOsc = ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.value = 54;

    const gainL = ctx.createGain();
    const gainR = ctx.createGain();
    const gainSub = ctx.createGain();

    gainL.gain.value = 0.25;
    gainR.gain.value = 0.25;
    gainSub.gain.value = 0.15;

    oscL.connect(gainL);
    oscR.connect(gainR);
    subOsc.connect(gainSub);

    gainL.connect(merger, 0, 0); // left channel
    gainR.connect(merger, 0, 1); // right channel
    gainSub.connect(this.masterGain!);
    merger.connect(this.masterGain!);

    oscL.start();
    oscR.start();
    subOsc.start();

    this.activeNodes.push({
      stop: () => {
        oscL.stop();
        oscR.stop();
        subOsc.stop();
      },
    });
  }

  private setupAmbientChords(ctx: AudioContext) {
    // Dreamy Lofi pentatonic chord arpeggios
    // Notes: C3, G3, A3, D4, E4, G4, A4
    const notes = [130.81, 196.0, 220.0, 293.66, 329.63, 392.0, 440.0];
    const chords = [
      [130.81, 196.0, 293.66, 329.63], // Cmaj9
      [110.0, 164.81, 220.0, 329.63],  // Am7
      [87.31, 130.81, 196.0, 261.63],  // Fmaj7
      [98.0, 146.83, 220.0, 293.66],   // Gsus4
    ];

    let chordIdx = 0;
    const playChordStep = () => {
      const currentChord = chords[chordIdx % chords.length];
      chordIdx++;

      currentChord.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = freq;

        const now = ctx.currentTime + i * 0.35;
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.08, now + 1.2);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 7.0);

        osc.connect(gain);
        gain.connect(this.masterGain!);

        osc.start(now);
        osc.stop(now + 7.5);
      });
    };

    playChordStep();
    const chordInterval = setInterval(playChordStep, 7500);

    this.activeNodes.push({
      intervalId: chordInterval,
    });
  }

  // --- MEDIA SESSION API (Lock screen / Notification center support) ---
  private setupMediaSession(onPlay?: () => void, onPause?: () => void) {
    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: this.currentTrackName || 'Hẹn giờ phát nhạc',
        artist: 'Pinla Alarm',
        album: this.currentTrackSubtitle || 'Thư giãn & Giấc ngủ',
        artwork: [
          { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
        ],
      });

      navigator.mediaSession.setActionHandler('play', () => {
        if (onPlay) onPlay();
      });
      navigator.mediaSession.setActionHandler('pause', () => {
        if (onPause) onPause();
      });
      navigator.mediaSession.setActionHandler('stop', () => {
        this.stopAll();
      });
    }
  }

  private updateMediaSession(isPlaying: boolean) {
    if ('mediaSession' in navigator) {
      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
    }
  }
}

export const audioEngine = new AudioEngine();
