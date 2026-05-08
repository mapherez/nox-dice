export type SoundEffect =
  | 'bank'
  | 'bust'
  | 'hot-dice'
  | 'impact'
  | 'roll'
  | 'score'
  | 'select'
  | 'win';

type AudioSettings = {
  musicVolume: number;
  sfxVolume: number;
};

type BrowserWithWebkitAudio = Window &
  typeof globalThis & {
    webkitAudioContext?: typeof AudioContext;
  };

class NoxAudioEngine {
  private context: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private ambientStarted = false;
  private musicVolume = 0.7;
  private sfxVolume = 0.8;

  applySettings(settings: AudioSettings): void {
    this.musicVolume = clampVolume(settings.musicVolume);
    this.sfxVolume = clampVolume(settings.sfxVolume);

    if (this.musicGain) {
      this.rampGain(this.musicGain, volumeToGain(this.musicVolume) * 0.22);
    }

    if (this.sfxGain) {
      this.rampGain(this.sfxGain, volumeToGain(this.sfxVolume));
    }
  }

  async unlock(): Promise<void> {
    const context = this.ensureContext();

    if (!context) return;

    this.startAmbientMusic();

    if (context.state === 'suspended') {
      await context.resume();
    }
  }

  play(effect: SoundEffect): void {
    if (this.sfxVolume <= 0) return;

    const context = this.ensureContext();

    if (!context || !this.sfxGain) return;

    if (context.state === 'suspended') {
      void context.resume();
    }

    switch (effect) {
      case 'roll':
        this.playNoise(0.2, 0.18, 'bandpass', 720);
        this.playTone(95, 0.16, 0.08, 'sawtooth', 72);
        break;
      case 'impact':
        this.playTone(64, 0.16, 0.16, 'sine', 42);
        this.playNoise(0.08, 0.12, 'lowpass', 340);
        break;
      case 'select':
        this.playTone(520, 0.07, 0.07, 'square', 780);
        break;
      case 'score':
        this.playTone(660, 0.12, 0.08, 'triangle', 990);
        this.playTone(880, 0.14, 0.05, 'triangle');
        break;
      case 'bank':
        this.playTone(392, 0.16, 0.08, 'triangle', 523);
        this.playTone(784, 0.2, 0.05, 'sine');
        break;
      case 'bust':
        this.playTone(180, 0.34, 0.14, 'sawtooth', 72);
        this.playNoise(0.25, 0.14, 'lowpass', 260);
        break;
      case 'hot-dice':
        this.playTone(330, 0.18, 0.08, 'triangle', 660);
        this.playTone(990, 0.2, 0.06, 'sine', 1320);
        break;
      case 'win':
        this.playTone(392, 0.26, 0.07, 'triangle');
        this.playTone(494, 0.3, 0.06, 'triangle');
        this.playTone(659, 0.34, 0.06, 'triangle');
        break;
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.context) return this.context;

    const AudioContextConstructor = getAudioContextConstructor();

    if (!AudioContextConstructor) return null;

    this.context = new AudioContextConstructor();
    this.musicGain = this.context.createGain();
    this.sfxGain = this.context.createGain();
    this.musicGain.gain.value = volumeToGain(this.musicVolume) * 0.22;
    this.sfxGain.gain.value = volumeToGain(this.sfxVolume);
    this.musicGain.connect(this.context.destination);
    this.sfxGain.connect(this.context.destination);

    return this.context;
  }

  private startAmbientMusic(): void {
    const context = this.context;

    if (!context || !this.musicGain || this.ambientStarted) return;

    const lowDrone = context.createOscillator();
    const lowGain = context.createGain();
    lowDrone.type = 'sine';
    lowDrone.frequency.value = 55;
    lowGain.gain.value = 0.32;
    lowDrone.connect(lowGain).connect(this.musicGain);
    lowDrone.start();

    const shimmer = context.createOscillator();
    const shimmerGain = context.createGain();
    shimmer.type = 'triangle';
    shimmer.frequency.value = 110;
    shimmerGain.gain.value = 0.06;
    shimmer.connect(shimmerGain).connect(this.musicGain);
    shimmer.start();

    this.ambientStarted = true;
  }

  private playTone(
    frequency: number,
    duration: number,
    gain: number,
    type: OscillatorType,
    slideTo?: number,
  ): void {
    const context = this.context;

    if (!context || !this.sfxGain) return;

    const now = context.currentTime;
    const oscillator = context.createOscillator();
    const toneGain = context.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);

    if (slideTo) {
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), now + duration);
    }

    toneGain.gain.setValueAtTime(0.0001, now);
    toneGain.gain.exponentialRampToValueAtTime(gain, now + 0.012);
    toneGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    oscillator.connect(toneGain).connect(this.sfxGain);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.02);
  }

  private playNoise(
    duration: number,
    gain: number,
    filterType: BiquadFilterType,
    frequency: number,
  ): void {
    const context = this.context;

    if (!context || !this.sfxGain) return;

    const frameCount = Math.max(1, Math.floor(context.sampleRate * duration));
    const buffer = context.createBuffer(1, frameCount, context.sampleRate);
    const data = buffer.getChannelData(0);

    for (let index = 0; index < frameCount; index += 1) {
      data[index] = Math.random() * 2 - 1;
    }

    const now = context.currentTime;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const noiseGain = context.createGain();

    source.buffer = buffer;
    filter.type = filterType;
    filter.frequency.value = frequency;
    noiseGain.gain.setValueAtTime(gain, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(filter).connect(noiseGain).connect(this.sfxGain);
    source.start(now);
    source.stop(now + duration);
  }

  private rampGain(gainNode: GainNode, value: number): void {
    if (!this.context) return;

    const now = this.context.currentTime;
    gainNode.gain.cancelScheduledValues(now);
    gainNode.gain.setTargetAtTime(value, now, 0.025);
  }
}

export const noxAudio = new NoxAudioEngine();

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;

  return window.AudioContext ?? (window as BrowserWithWebkitAudio).webkitAudioContext ?? null;
}

function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return 0;

  return Math.min(1, Math.max(0, value));
}

function volumeToGain(volume: number): number {
  return volume * volume;
}
