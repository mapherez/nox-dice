const tracks = ['A-Ash-and-Oak', 'A-Candlewick', 'SW_WagerPickup', 'SW_RookPickup', 'SW_LastCall'];
const effects = {
  roll: 'Throw',
  impact: 'Hand',
  select: 'Pick',
  score: 'Keep',
  bank: 'Bank',
  bust: 'Bust',
  'hot-dice': 'Six',
  win: 'Victory',
  loss: 'Defeat',
  click: 'Click',
  release: 'Release',
};
type Current = { node: AudioBufferSourceNode; gain: GainNode; index: number; start: number };

class NoxAudioEngine {
  private ctx?: AudioContext;
  private bus?: GainNode;
  private volume = { musicVolume: 0.7, sfxVolume: 0.8 };
  private desired = 0;
  private current?: Current;
  private loading = new Map<string, Promise<AudioBuffer>>();
  private count = 6;

  applySettings(v: typeof this.volume) {
    this.volume = v;
    if (this.bus && this.ctx) this.bus.gain.setTargetAtTime(v.musicVolume, this.ctx.currentTime, 0.03);
    if (v.musicVolume) this.music(this.desired);
  }

  unlock() {
    if (typeof AudioContext === 'undefined') return;
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.bus = this.ctx.createGain();
      this.bus.gain.value = this.volume.musicVolume;
      this.bus.connect(this.ctx.destination);
      for (const name of ['Throw', 'Hand', 'HandB', 'HandC', 'Pick', 'Keep', 'Click']) {
        void this.load(this.ctx, 'SW_' + name + '.wav').catch(() => {});
      }
    }
    if (this.ctx.state !== 'running') void this.ctx.resume().catch(() => {});
    this.music(this.desired);
  }

  private load(ctx: AudioContext, name: string) {
    const cached = this.loading.get(name);
    if (cached) return cached;
    const pending = fetch('/tavern/' + name)
      .then((res) => res.arrayBuffer())
      .then((buf) => ctx.decodeAudioData(buf))
      .catch((error) => {
        this.loading.delete(name);
        throw error;
      });
    this.loading.set(name, pending);
    return pending;
  }

  play(key: keyof typeof effects, count?: number) {
    const ctx = this.ctx;
    if (!ctx || !this.volume.sfxVolume) return;
    if (count) this.count = count;
    const hit = this.count === 1 ? 'Single' : this.count === 2 ? 'Pair' : 'Hand';
    const name = key === 'impact' ? hit + ['', 'B', 'C'][Math.floor(Math.random() * 3)] : effects[key];
    void this.load(ctx, 'SW_' + name + '.wav')
      .then((buffer) => {
        const source = ctx.createBufferSource(),
          gain = ctx.createGain();
        source.buffer = buffer;
        gain.gain.value = this.volume.sfxVolume;
        source.connect(gain).connect(ctx.destination);
        source.start();
      })
      .catch(() => {});
  }

  music(index: number) {
    this.desired = index;
    const ctx = this.ctx,
      bus = this.bus;
    if (!ctx || !bus || (!this.volume.musicVolume && index >= 0) || this.current?.index === index) return;
    if (index < 0) {
      const prev = this.current;
      if (prev) {
        const now = ctx.currentTime;
        prev.gain.gain.cancelScheduledValues(now);
        prev.gain.gain.setTargetAtTime(0, now, 0.15);
        prev.node.stop(now + 0.9);
        this.current = undefined;
      }
      return;
    }
    const file = tracks[index] + '.mp3';
    void this.load(ctx, file)
      .then((buffer) => {
        this.loading.delete(file);
        if (this.desired !== index || this.current?.index === index) return;
        const prev = this.current;
        const node = ctx.createBufferSource(),
          gain = ctx.createGain();
        node.buffer = buffer;
        node.loop = true;
        node.connect(gain).connect(bus);
        const now = ctx.currentTime;
        let start = now;
        // The three pickup recordings lead the downbeat by 750 ms.
        if (prev && index > prev.index && prev.index > 0) {
          const beat = 240 / [0, 70, 80, 90][prev.index];
          const origin = prev.start + (prev.index > 1 ? 0.75 : 0);
          start = origin + Math.ceil((now + 0.75 - origin) / beat) * beat - 0.75;
        }
        const end = start + (prev ? 1.5 : 0.25);
        gain.gain.setValueAtTime(0, start).linearRampToValueAtTime(1, end);
        node.start(start);
        if (prev) {
          const level = prev.gain.gain;
          if (prev.start > now) prev.node.stop(now);
          else {
            const value = level.value;
            level.cancelScheduledValues(now);
            level.setValueAtTime(value, start).linearRampToValueAtTime(0, end);
            prev.node.stop(end);
          }
        }
        this.current = { node, gain, index, start };
      })
      .catch(() => {});
  }
}
export const noxAudio = new NoxAudioEngine();
