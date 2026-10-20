import { AudioOutputDeviceInfo } from '../types';

class HeadphoneDetector {
  private listeners: (() => void)[] = [];
  private isManualHeadphonesConnected: boolean = true; // default assumed connected for convenient preview
  private currentHeadphoneName: string = 'Tai nghe mặc định (Headphones)';
  private isDetected: boolean = false;

  constructor() {
    if (typeof window !== 'undefined' && navigator.mediaDevices) {
      navigator.mediaDevices.addEventListener('devicechange', () => {
        this.notifyChange();
      });
    }
  }

  public subscribe(callback: () => void): () => void {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== callback);
    };
  }

  private notifyChange() {
    this.listeners.forEach((l) => {
      try {
        l();
      } catch (e) {
        console.error(e);
      }
    });
  }

  public async getAudioDevices(): Promise<{
    headphonesConnected: boolean;
    deviceName: string;
    devices: AudioOutputDeviceInfo[];
  }> {
    if (typeof window === 'undefined' || !navigator.mediaDevices?.enumerateDevices) {
      return {
        headphonesConnected: this.isManualHeadphonesConnected,
        deviceName: this.currentHeadphoneName,
        devices: [],
      };
    }

    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const audioOutputs = devices.filter((d) => d.kind === 'audiooutput');

      const mappedDevices: AudioOutputDeviceInfo[] = audioOutputs.map((d) => {
        const label = d.label.toLowerCase();
        const isHeadphone =
          label.includes('headphone') ||
          label.includes('headset') ||
          label.includes('earphone') ||
          label.includes('airpod') ||
          label.includes('buds') ||
          label.includes('bluetooth') ||
          label.includes('wireless') ||
          label.includes('tai nghe') ||
          label.includes('cáp') ||
          label.includes('external');

        return {
          deviceId: d.deviceId,
          label: d.label || `Thiết bị phát âm thanh (${d.deviceId.slice(0, 5)}...)`,
          isHeadphone,
        };
      });

      const detectedHeadphone = mappedDevices.find((d) => d.isHeadphone);

      if (detectedHeadphone) {
        this.isDetected = true;
        this.currentHeadphoneName = detectedHeadphone.label;
        return {
          headphonesConnected: true,
          deviceName: detectedHeadphone.label,
          devices: mappedDevices,
        };
      }

      // If browser doesn't expose labels (labels are empty strings until mic permission is granted):
      const hasMultipleOutputs = mappedDevices.length > 1;
      const connected = hasMultipleOutputs || this.isManualHeadphonesConnected;

      return {
        headphonesConnected: connected,
        deviceName: connected
          ? this.currentHeadphoneName
          : 'Chưa phát hiện tai nghe',
        devices: mappedDevices,
      };
    } catch (err) {
      console.warn('Could not enumerate audio devices:', err);
      return {
        headphonesConnected: this.isManualHeadphonesConnected,
        deviceName: this.currentHeadphoneName,
        devices: [],
      };
    }
  }

  public setManualStatus(connected: boolean, name?: string) {
    this.isManualHeadphonesConnected = connected;
    if (name) this.currentHeadphoneName = name;
    this.notifyChange();
  }

  public getManualStatus(): boolean {
    return this.isManualHeadphonesConnected;
  }

  public async requestPermissions(): Promise<boolean> {
    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((track) => track.stop());
        this.notifyChange();
        return true;
      }
      return false;
    } catch (e) {
      console.warn('Audio permission dismissed or denied:', e);
      return false;
    }
  }
}

export const headphoneDetector = new HeadphoneDetector();
