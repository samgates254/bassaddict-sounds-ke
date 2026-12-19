import { midiFrequency, stepDuration, type SoundPreset } from "./sound-lab";

/** A small original rhythm synthesizer. No recordings or product acoustic models are used. */
export class SoundLabEngine {
  private context: AudioContext;
  private input: GainNode;
  private filters: BiquadFilterNode[];
  private master: GainNode;
  readonly analyser: AnalyserNode;
  private noise: AudioBuffer;
  private timer: ReturnType<typeof setInterval> | undefined;
  private nextTime = 0;
  private step = 0;
  private preset: SoundPreset;
  private disposed = false;

  constructor(preset: SoundPreset) {
    this.preset = preset;
    this.context = new AudioContext();
    const ctx = this.context;
    this.input = ctx.createGain();
    this.filters = [ctx.createBiquadFilter(), ctx.createBiquadFilter(), ctx.createBiquadFilter()];
    this.filters[0].type = "lowshelf";
    this.filters[0].frequency.value = 180;
    this.filters[1].type = "peaking";
    this.filters[1].frequency.value = 1100;
    this.filters[1].Q.value = 0.8;
    this.filters[2].type = "highshelf";
    this.filters[2].frequency.value = 4000;
    this.input.connect(this.filters[0]);
    this.filters[0].connect(this.filters[1]);
    this.filters[1].connect(this.filters[2]);
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -18;
    compressor.ratio.value = 5;
    this.master = ctx.createGain();
    this.master.gain.value = 0.15;
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 256;
    this.filters[2].connect(compressor);
    compressor.connect(this.master);
    this.master.connect(this.analyser);
    this.analyser.connect(ctx.destination);
    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }

  setPreset(preset: SoundPreset) { this.preset = preset; }
  setMix(eq: number[], volume: number) {
    const now = this.context.currentTime;
    this.filters.forEach((filter, i) => filter.gain.setTargetAtTime(eq[i] ?? 0, now, 0.035));
    this.master.gain.setTargetAtTime(Math.max(0, Math.min(1, volume / 100)) * 0.38, now, 0.035);
  }
  async start() {
    await this.context.resume();
    if (this.disposed || this.timer) return;
    this.nextTime = this.context.currentTime + 0.06;
    this.step = 0;
    const schedule = () => {
      if (this.nextTime < this.context.currentTime - 0.1) this.nextTime = this.context.currentTime + 0.02;
      while (this.nextTime < this.context.currentTime + 0.10) {
        this.beat(this.step, this.nextTime);
        this.nextTime += stepDuration(this.preset.bpm);
        this.step = (this.step + 1) % 16;
      }
    };
    schedule();
    this.timer = setInterval(schedule, 25);
  }
  private tone(time: number, duration: number, frequency: number, end: number, type: OscillatorType, level: number) {
    const ctx = this.context;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, time);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, end), time + duration);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(level, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    oscillator.connect(gain);
    gain.connect(this.input);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    oscillator.start(time);
    oscillator.stop(time + duration + 0.01);
  }
  private percussion(time: number, duration: number, frequency: number, level: number) {
    const ctx = this.context;
    const source = ctx.createBufferSource();
    source.buffer = this.noise;
    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = frequency;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(level, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.input);
    source.onended = () => { source.disconnect(); filter.disconnect(); gain.disconnect(); };
    source.start(time, Math.random() * 0.5);
    source.stop(time + duration);
  }
  private beat(step: number, time: number) {
    const p = this.preset;
    if (p.kick.includes(step)) this.tone(time, 0.18, 145, 43, "sine", 0.8);
    if (p.snare.includes(step)) this.percussion(time, 0.15, 1400, 0.28);
    if (step % 2 === 0) this.percussion(time, 0.045, 7000, step % 4 === 0 ? 0.12 : 0.07);
    if (p.bass.includes(step)) {
      const note = p.root + [0, 0, 3, 0, 7, 3, 0, 5][Math.floor(step / 2) % 8];
      this.tone(time, 0.25, midiFrequency(note), midiFrequency(note), "sine", 0.48);
      this.tone(time, 0.16, midiFrequency(note + 12), midiFrequency(note + 12), "triangle", 0.10);
    }
    if (p.chords.includes(step)) {
      for (const interval of [12, 15, 19]) {
        const hz = midiFrequency(p.root + interval);
        this.tone(time, 0.11, hz, hz, "triangle", 0.045);
      }
    }
  }
  dispose() {
    this.disposed = true;
    if (this.timer) clearInterval(this.timer);
    this.timer = undefined;
    if (this.context.state !== "closed") void this.context.close().catch(() => {});
  }
}
