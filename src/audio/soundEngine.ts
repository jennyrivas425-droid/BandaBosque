import type { BandMemberId, InstrumentId } from '../types/game';

/**
 * Rich acoustic synthesizer for Banda del Bosque.
 * Uses multi-harmonic string modeling + wooden body EQ + natural stereo-like detuning
 * so the guitar, harp, piano, xylophone, flute, and drums sound genuinely warm and musical.
 */
class ForestSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbGain: GainNode | null = null;
  private enabled = true;
  private maxVolume = 0.95;
  private bandTimer: number | null = null;
  private bandStep = 0;
  private activeMembers = new Set<BandMemberId>();

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.stopBandLoop();
    }
  }

  public setMaxVolume(volume: number): void {
    const clamped = Math.min(1, Math.max(0.2, volume));
    this.maxVolume = clamped;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.04);
    }
  }

  public getMaxVolume(): number {
    return this.maxVolume;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      // Master compressor for warm, full, distortion-free chords
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-16, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(22, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(3.2, this.ctx.currentTime);
      this.compressor.attack.setValueAtTime(0.008, this.ctx.currentTime);
      this.compressor.release.setValueAtTime(0.2, this.ctx.currentTime);

      // Gentle wooden concert hall reverb impulse for real harmonic bloom (crucial for guitar & harp!)
      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = this.createRoomImpulse(this.ctx, 1.85, 2.4);

      this.reverbGain = this.ctx.createGain();
      this.reverbGain.gain.setValueAtTime(0.26, this.ctx.currentTime);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.maxVolume, this.ctx.currentTime);

      this.compressor.connect(this.masterGain);
      this.compressor.connect(this.reverbNode);
      this.reverbNode.connect(this.reverbGain);
      this.reverbGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private createRoomImpulse(ctx: AudioContext, durationSec: number, decay: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * durationSec);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const channelData = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const t = i / length;
        channelData[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay) * 0.55;
      }
    }
    return impulse;
  }

  private getOutput(): AudioNode | null {
    const ctx = this.getContext();
    if (!ctx) return null;
    return this.compressor ?? ctx.destination;
  }

  public playNote(instrument: InstrumentId, freq: number, noteIndex = 0, volume = 0.42): void {
    const ctx = this.getContext();
    const out = this.getOutput();
    if (!ctx || !out) return;
    const now = ctx.currentTime;

    if (instrument === 'tambores') {
      this.playDrumSound(ctx, out, noteIndex, now, volume);
      return;
    }
    if (instrument === 'guitarra') {
      this.playAcousticGuitar(ctx, out, freq, now, volume);
      return;
    }
    if (instrument === 'arpa') {
      this.playConcertHarp(ctx, out, freq, now, volume);
      return;
    }
    if (instrument === 'piano') {
      this.playAcousticPiano(ctx, out, freq, now, volume);
      return;
    }
    if (instrument === 'flauta') {
      this.playWoodenFlute(ctx, out, freq, now, volume);
      return;
    }
    this.playRosewoodXylophone(ctx, out, freq, now, volume);
  }

  /**
   * Strums a full realistic open acoustic guitar chord (4-5 strings staggered gently).
   * Gives unmistakable warm acoustic guitar sound!
   */
  public playGuitarChord(noteIndex: number, volume = 0.3): void {
    const ctx = this.getContext();
    const out = this.getOutput();
    if (!ctx || !out) return;

    // Warm open-position chords matching Do, Re, Mi, Fa, Sol, La, Si, Do+
    const chords: number[][] = [
      [130.81, 164.81, 196.0, 261.63, 329.63], // C major
      [146.83, 220.0, 293.66, 349.23],          // Dm
      [164.81, 246.94, 329.63, 392.0],          // Em
      [174.61, 220.0, 261.63, 349.23],          // F major
      [196.0, 246.94, 293.66, 392.0],           // G major
      [110.0, 164.81, 220.0, 261.63, 329.63],   // Am
      [123.47, 196.0, 246.94, 349.23],          // G7/B
      [130.81, 196.0, 261.63, 329.63, 523.25],  // C high
    ];

    const chord = chords[noteIndex % chords.length];
    const now = ctx.currentTime;
    chord.forEach((f, idx) => {
      // Stagger each string by ~28ms like a real hand strumming down across the strings
      this.playAcousticGuitar(ctx, out, f, now + idx * 0.028, volume * (0.9 - idx * 0.04), true);
    });
  }

  /**
   * Strums a dreamy harp glissando chord upward!
   */
  public playHarpArpeggio(noteIndex: number, volume = 0.3): void {
    const ctx = this.getContext();
    const out = this.getOutput();
    if (!ctx || !out) return;

    const arps: number[][] = [
      [261.63, 329.63, 392.0, 523.25, 659.25],
      [293.66, 349.23, 440.0, 587.33],
      [329.63, 392.0, 493.88, 659.25],
      [349.23, 440.0, 523.25, 698.46],
      [392.0, 493.88, 587.33, 783.99],
      [220.0, 261.63, 329.63, 440.0, 523.25],
      [246.94, 392.0, 493.88, 783.99],
      [261.63, 392.0, 523.25, 659.25, 1046.5],
    ];
    const notes = arps[noteIndex % arps.length];
    const now = ctx.currentTime;
    notes.forEach((f, idx) => {
      this.playConcertHarp(ctx, out, f, now + idx * 0.065, volume * 0.85);
    });
  }

  /**
   * Warm, singing acoustic nylon/steel guitar voice with real harmonic overtones
   * and spruce wooden body resonance (never sounds like a button beep!).
   */
  private playAcousticGuitar(
    ctx: AudioContext,
    out: AudioNode,
    freq: number,
    now: number,
    volume: number,
    skipOctaveShift = false
  ): void {
    // Lower into lush authentic acoustic guitar register when triggered from single notes
    const f = skipOctaveShift ? freq : freq > 300 ? freq * 0.5 : freq;

    // Resonant wooden acoustic guitar body EQ chain
    const lowBody = ctx.createBiquadFilter();
    lowBody.type = 'peaking';
    lowBody.frequency.setValueAtTime(115, now);
    lowBody.Q.setValueAtTime(1.5, now);
    lowBody.gain.setValueAtTime(4.5, now);

    const midBody = ctx.createBiquadFilter();
    midBody.type = 'peaking';
    midBody.frequency.setValueAtTime(245, now);
    midBody.Q.setValueAtTime(1.3, now);
    midBody.gain.setValueAtTime(3.2, now);

    // Sweeping low-pass filter simulates natural string brightness fading to woody warmth
    const toneFilter = ctx.createBiquadFilter();
    toneFilter.type = 'lowpass';
    toneFilter.frequency.setValueAtTime(Math.min(4400, f * 12), now);
    toneFilter.frequency.exponentialRampToValueAtTime(Math.max(480, f * 2.1), now + 1.15);
    toneFilter.Q.setValueAtTime(0.8, now);

    lowBody.connect(midBody);
    midBody.connect(toneFilter);
    toneFilter.connect(out);

    // Physically inspired harmonic series: higher overtones fade faster!
    const harmonics: { ratio: number; amp: number; decay: number; type: OscillatorType; detune: number }[] = [
      { ratio: 1.0, amp: 0.72, decay: 2.55, type: 'triangle', detune: -2.2 },
      { ratio: 1.0, amp: 0.34, decay: 2.4, type: 'sawtooth', detune: 2.2 },
      { ratio: 2.0, amp: 0.38, decay: 1.65, type: 'triangle', detune: 0.8 },
      { ratio: 3.0, amp: 0.22, decay: 1.05, type: 'sine', detune: -0.6 },
      { ratio: 4.0, amp: 0.14, decay: 0.68, type: 'sine', detune: 0 },
      { ratio: 5.0, amp: 0.08, decay: 0.42, type: 'sine', detune: 0 },
      { ratio: 6.0, amp: 0.05, decay: 0.26, type: 'sine', detune: 0 },
    ];

    harmonics.forEach((h) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = h.type;
      osc.frequency.setValueAtTime(f * h.ratio, now);
      osc.detune.setValueAtTime(h.detune, now);
      // Tiny authentic string tension pitch-drop on pluck attack
      osc.frequency.setValueAtTime(f * h.ratio * 1.007, now);
      osc.frequency.exponentialRampToValueAtTime(f * h.ratio, now + 0.032);

      g.gain.setValueAtTime(0.0008, now);
      g.gain.linearRampToValueAtTime(volume * h.amp * 0.58, now + 0.007);
      g.gain.exponentialRampToValueAtTime(0.0008, now + h.decay);

      osc.connect(g);
      g.connect(lowBody);
      osc.start(now);
      osc.stop(now + h.decay + 0.05);
    });

    // Subtle soft pick/fingernail brush transient on the string
    this.playNoiseBurst(ctx, toneFilter, now, 0.022, Math.min(3400, f * 7), 'bandpass', volume * 0.18, 1.3);
  }

  /**
   * Lush, celestial concert harp with pure blooming harmonics and long shimmering decay.
   */
  private playConcertHarp(
    ctx: AudioContext,
    out: AudioNode,
    freq: number,
    now: number,
    volume: number
  ): void {
    const harpFilter = ctx.createBiquadFilter();
    harpFilter.type = 'lowpass';
    harpFilter.frequency.setValueAtTime(Math.min(5400, freq * 10), now);
    harpFilter.frequency.exponentialRampToValueAtTime(Math.max(800, freq * 2.4), now + 2.4);
    harpFilter.connect(out);

    const partials: { ratio: number; amp: number; decay: number; type: OscillatorType }[] = [
      { ratio: 1.0, amp: 0.78, decay: 3.15, type: 'sine' },
      { ratio: 1.0, amp: 0.25, decay: 2.9, type: 'triangle' },
      { ratio: 2.0, amp: 0.34, decay: 2.25, type: 'sine' },
      { ratio: 3.0, amp: 0.14, decay: 1.35, type: 'sine' },
      { ratio: 4.0, amp: 0.06, decay: 0.75, type: 'sine' },
    ];

    partials.forEach((p) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = p.type;
      osc.frequency.setValueAtTime(freq * p.ratio, now);

      g.gain.setValueAtTime(0.0008, now);
      g.gain.linearRampToValueAtTime(volume * p.amp * 0.65, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, now + p.decay);

      osc.connect(g);
      g.connect(harpFilter);
      osc.start(now);
      osc.stop(now + p.decay + 0.06);
    });

    // Sympathetic fifth string shimmer fading in gently
    const fifthOsc = ctx.createOscillator();
    const fifthGain = ctx.createGain();
    fifthOsc.type = 'sine';
    fifthOsc.frequency.setValueAtTime(freq * 1.5, now + 0.02);
    fifthGain.gain.setValueAtTime(0.0005, now + 0.02);
    fifthGain.gain.linearRampToValueAtTime(volume * 0.08, now + 0.09);
    fifthGain.gain.exponentialRampToValueAtTime(0.0005, now + 2.0);
    fifthOsc.connect(fifthGain);
    fifthGain.connect(harpFilter);
    fifthOsc.start(now + 0.02);
    fifthOsc.stop(now + 2.05);
  }

  /** Realistic upright/grand acoustic piano with stretched partials & soft felt hammer */
  private playAcousticPiano(
    ctx: AudioContext,
    out: AudioNode,
    freq: number,
    now: number,
    volume: number
  ): void {
    const partials: { ratio: number; amp: number; decay: number; type: OscillatorType; detune: number }[] = [
      { ratio: 1.0, amp: 0.65, decay: 2.05, type: 'triangle', detune: -1.6 },
      { ratio: 1.0, amp: 0.48, decay: 1.95, type: 'sine', detune: 1.6 },
      { ratio: 2.001, amp: 0.25, decay: 1.15, type: 'sine', detune: 0 },
      { ratio: 3.004, amp: 0.12, decay: 0.72, type: 'sine', detune: 0 },
      { ratio: 4.009, amp: 0.06, decay: 0.4, type: 'sine', detune: 0 },
    ];

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(5400, freq * 8.5), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(720, freq * 2.2), now + 1.0);
    filter.connect(out);

    partials.forEach((p) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = p.type;
      osc.frequency.setValueAtTime(freq * p.ratio, now);
      osc.detune.setValueAtTime(p.detune, now);

      gain.gain.setValueAtTime(0.0008, now);
      gain.gain.linearRampToValueAtTime(volume * p.amp * 0.8, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + p.decay);

      osc.connect(gain);
      gain.connect(filter);
      osc.start(now);
      osc.stop(now + p.decay + 0.05);
    });

    this.playNoiseBurst(ctx, out, now, 0.025, 1150, 'lowpass', volume * 0.22, 0.8);
  }

  /** Realistic rosewood xylophone with hollow resonator tube & wooden mallet click */
  private playRosewoodXylophone(
    ctx: AudioContext,
    out: AudioNode,
    freq: number,
    now: number,
    volume: number
  ): void {
    const modes = [
      { ratio: 1.0, amp: 0.85, decay: 0.78 },
      { ratio: 3.0, amp: 0.28, decay: 0.24 },
      { ratio: 4.02, amp: 0.09, decay: 0.12 },
    ];

    modes.forEach((m) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * m.ratio, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(volume * m.amp * 0.85, now + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.001, now + m.decay);

      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + m.decay + 0.04);
    });

    this.playNoiseBurst(ctx, out, now, 0.014, 3400, 'bandpass', volume * 0.3, 2.2);
  }

  /** Realistic wooden flute / recorder with soft breath air puff & gentle vibrato */
  private playWoodenFlute(
    ctx: AudioContext,
    out: AudioNode,
    freq: number,
    now: number,
    volume: number
  ): void {
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 0.992, now);
    osc.frequency.linearRampToValueAtTime(freq, now + 0.045);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.1, now);

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(5.1, now);
    lfoGain.gain.setValueAtTime(0, now);
    lfoGain.gain.linearRampToValueAtTime(4.0, now + 0.25);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume * 0.68, now + 0.06);
    gain.gain.setValueAtTime(volume * 0.6, now + 0.5);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.88);

    osc.connect(gain);
    osc2.connect(g2);
    g2.connect(gain);
    gain.connect(out);

    osc.start(now);
    osc2.start(now);
    lfo.start(now);
    osc.stop(now + 0.92);
    osc2.stop(now + 0.92);
    lfo.stop(now + 0.92);

    this.playNoiseBurst(ctx, out, now, 0.14, freq * 2.4, 'bandpass', volume * 0.18, 3.2);
  }

  /** Authentic acoustic percussion voices for all 8 drum kit pieces */
  private playDrumSound(
    ctx: AudioContext,
    out: AudioNode,
    index: number,
    now: number,
    volume: number
  ): void {
    switch (index) {
      case 0: {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(145, now);
        osc.frequency.exponentialRampToValueAtTime(48, now + 0.16);
        gain.gain.setValueAtTime(volume * 1.45, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now);
        osc.stop(now + 0.45);
        this.playNoiseBurst(ctx, out, now, 0.025, 420, 'lowpass', volume * 0.45, 0.8);
        break;
      }
      case 1: {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.exponentialRampToValueAtTime(195, now + 0.08);
        gain.gain.setValueAtTime(volume * 1.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now);
        osc.stop(now + 0.26);
        this.playNoiseBurst(ctx, out, now, 0.018, 1800, 'bandpass', volume * 0.35, 1.5);
        break;
      }
      case 2: {
        this.playNoiseBurst(ctx, out, now, 0.055, 4600, 'highpass', volume * 0.42, 0.9);
        this.playNoiseBurst(ctx, out, now + 0.07, 0.048, 5200, 'highpass', volume * 0.28, 0.9);
        break;
      }
      case 3: {
        const skin = ctx.createOscillator();
        const sGain = ctx.createGain();
        skin.type = 'sine';
        skin.frequency.setValueAtTime(210, now);
        skin.frequency.exponentialRampToValueAtTime(125, now + 0.08);
        sGain.gain.setValueAtTime(volume * 0.65, now);
        sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        skin.connect(sGain);
        sGain.connect(out);
        skin.start(now);
        skin.stop(now + 0.16);

        [0, 0.025, 0.055].forEach((offset, i) => {
          this.playNoiseBurst(ctx, out, now + offset, 0.18, 6200 + i * 900, 'bandpass', volume * 0.32, 3.5);
        });
        break;
      }
      case 4: {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(195, now);
        osc.frequency.exponentialRampToValueAtTime(88, now + 0.18);
        gain.gain.setValueAtTime(volume * 1.25, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now);
        osc.stop(now + 0.4);
        this.playNoiseBurst(ctx, out, now, 0.022, 900, 'bandpass', volume * 0.28, 1.2);
        break;
      }
      case 5: {
        const body = ctx.createOscillator();
        const bGain = ctx.createGain();
        body.type = 'triangle';
        body.frequency.setValueAtTime(240, now);
        body.frequency.exponentialRampToValueAtTime(135, now + 0.09);
        bGain.gain.setValueAtTime(volume * 0.85, now);
        bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        body.connect(bGain);
        bGain.connect(out);
        body.start(now);
        body.stop(now + 0.18);
        this.playNoiseBurst(ctx, out, now, 0.21, 2200, 'highpass', volume * 0.62, 0.8);
        break;
      }
      case 6: {
        [1760, 2349, 2793, 3520].forEach((f, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now + idx * 0.012);
          gain.gain.setValueAtTime(volume * 0.22, now + idx * 0.012);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
          osc.connect(gain);
          gain.connect(out);
          osc.start(now + idx * 0.012);
          osc.stop(now + 0.58);
        });
        break;
      }
      default: {
        const ratios = [304, 412, 540, 687, 818, 1020];
        ratios.forEach((f) => {
          const osc = ctx.createOscillator();
          const hp = ctx.createBiquadFilter();
          const gain = ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(f, now);
          hp.type = 'highpass';
          hp.frequency.setValueAtTime(4200, now);
          gain.gain.setValueAtTime(volume * 0.14, now);
          gain.gain.exponentialRampToValueAtTime(0.0005, now + 1.15);
          osc.connect(hp);
          hp.connect(gain);
          gain.connect(out);
          osc.start(now);
          osc.stop(now + 1.2);
        });
        this.playNoiseBurst(ctx, out, now, 1.05, 5800, 'highpass', volume * 0.36, 0.7);
      }
    }
  }

  private playNoiseBurst(
    ctx: AudioContext,
    out: AudioNode,
    startTime: number,
    duration: number,
    filterFreq: number,
    filterType: BiquadFilterType,
    volume: number,
    q = 1.0
  ): void {
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, startTime);
    filter.Q.setValueAtTime(q, startTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(out);

    source.start(startTime);
    source.stop(startTime + duration + 0.01);
  }

  public playSuccessFanfare(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      window.setTimeout(() => {
        this.playNote('xilofono', f, idx, 0.34);
      }, idx * 95);
    });
  }

  public playUnlockChime(): void {
    this.playHarpArpeggio(0, 0.38);
  }

  public playGentleOops(): void {
    const ctx = this.getContext();
    const out = this.getOutput();
    if (!ctx || !out) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(175, now + 0.18);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  public playPop(): void {
    const ctx = this.getContext();
    const out = this.getOutput();
    if (!ctx || !out) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(720, now + 0.06);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public syncBandMembers(members: BandMemberId[], onBeat?: (step: number) => void): void {
    this.activeMembers = new Set(members);
    if (!this.enabled || this.activeMembers.size === 0) {
      this.stopBandLoop();
      return;
    }

    if (this.bandTimer !== null) return;

    this.bandStep = 0;
    const tick = () => {
      const ctx = this.getContext();
      const out = this.getOutput();
      if (!ctx || !out || this.activeMembers.size === 0) {
        this.stopBandLoop();
        return;
      }

      const step = this.bandStep % 8;
      const now = ctx.currentTime;

      if (this.activeMembers.has('oso')) {
        if (step === 0 || step === 4) {
          this.playDrumSound(ctx, out, 0, now, 0.34);
        } else if (step === 2 || step === 6) {
          this.playDrumSound(ctx, out, 1, now, 0.24);
        }
      }

      if (this.activeMembers.has('zorro')) {
        if (step % 2 === 1) {
          this.playDrumSound(ctx, out, 2, now, 0.2);
        }
        if (step === 2 || step === 6) {
          this.playDrumSound(ctx, out, 3, now, 0.16);
        }
      }

      if (this.activeMembers.has('ranita')) {
        const guitarStep: (number | null)[] = [0, null, 2, null, 4, null, 2, null];
        const idx = guitarStep[step];
        if (idx !== null) {
          this.playGuitarChord(idx, 0.18);
        }
      }

      if (this.activeMembers.has('gatito')) {
        const pianoPattern: (number | null)[] = [261.63, null, null, null, 392.0, null, 329.63, null];
        const freq = pianoPattern[step];
        if (freq) {
          this.playAcousticPiano(ctx, out, freq, now, 0.22);
        }
      }

      if (this.activeMembers.has('mapache')) {
        const flutePattern: (number | null)[] = [523.25, null, 659.25, 587.33, 523.25, null, 783.99, 659.25];
        const freq = flutePattern[step];
        if (freq) {
          this.playWoodenFlute(ctx, out, freq, now, 0.22);
        }
      }

      onBeat?.(step);
      this.bandStep++;
    };

    tick();
    this.bandTimer = window.setInterval(tick, 310);
  }

  public stopBandLoop(): void {
    if (this.bandTimer !== null) {
      window.clearInterval(this.bandTimer);
      this.bandTimer = null;
    }
    this.bandStep = 0;
  }
}

export const soundEngine = new ForestSoundEngine();
