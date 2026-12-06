// Web Audio API sound effects + realistic environmental Foley + generative musical soundtrack

import { AtmosphereMode, ItemId, SceneId } from '../types/novel';

interface MusicThemeConfig {
  bpm: number;
  chords: number[][];
  melodyPool: number[];
  timbre: 'harp' | 'piano' | 'bell' | 'celesta' | 'harpsichord' | 'strings';
  padCutoff: number;
  padGain: number;
  bassPulse?: boolean;
}

const SCENE_THEMES: Record<SceneId, MusicThemeConfig> = {
  // Warm pastoral C major / Am7 / Fmaj7 / G6 acoustic harp
  village_day: {
    bpm: 72,
    chords: [
      [130.81, 196.0, 261.63, 329.63], // C
      [110.0, 164.81, 261.63, 329.63], // Am
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 329.63], // G6
    ],
    melodyPool: [523.25, 587.33, 659.25, 783.99, 880.0],
    timbre: 'harp',
    padCutoff: 650,
    padGain: 0.032,
  },
  // Cozy nostalgic felt-piano: Fmaj7 -> Em7 -> Dm9 -> Cmaj7
  evening_room: {
    bpm: 62,
    chords: [
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [164.81, 196.0, 246.94, 293.66], // Em7
      [146.83, 174.61, 220.0, 329.63], // Dm9
      [130.81, 196.0, 246.94, 329.63], // Cmaj7
    ],
    melodyPool: [440.0, 493.88, 523.25, 659.25, 698.46],
    timbre: 'piano',
    padCutoff: 520,
    padGain: 0.03,
  },
  // Eerie nocturnal Em -> F#dim -> Cmaj7/E -> Bsus4 hollow chimes
  well_night: {
    bpm: 54,
    chords: [
      [82.41, 164.81, 246.94, 293.66], // Em7
      [92.5, 185.0, 220.0, 261.63], // F#m7b5
      [82.41, 196.0, 246.94, 329.63], // Cmaj7/E
      [123.47, 185.0, 246.94, 329.63], // B7sus4
    ],
    melodyPool: [493.88, 587.33, 659.25, 739.99, 987.77],
    timbre: 'bell',
    padCutoff: 420,
    padGain: 0.036,
  },
  // Ethereal rift drift
  well_portal: {
    bpm: 66,
    chords: [
      [110.0, 164.81, 246.94, 349.23],
      [123.47, 185.0, 277.18, 392.0],
      [98.0, 146.83, 220.0, 329.63],
    ],
    melodyPool: [587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66],
    timbre: 'bell',
    padCutoff: 780,
    padGain: 0.04,
  },
  // Gothic vampire valley: D harmonic minor
  vampire_valley: {
    bpm: 58,
    chords: [
      [73.42, 146.83, 220.0, 261.63], // Dm7
      [116.54, 174.61, 220.0, 293.66], // Bbmaj7
      [98.0, 146.83, 233.08, 293.66], // Gm
      [110.0, 164.81, 220.0, 277.18], // A(maj)
    ],
    melodyPool: [440.0, 466.16, 554.37, 587.33, 698.46],
    timbre: 'celesta',
    padCutoff: 480,
    padGain: 0.042,
  },
  // Regal gothic castle hall: C# minor baroque progression
  castle_hall: {
    bpm: 56,
    chords: [
      [69.3, 138.59, 207.65, 246.94], // C#m7
      [110.0, 164.81, 207.65, 277.18], // Amaj7
      [92.5, 138.59, 185.0, 220.0], // F#m
      [103.83, 155.56, 207.65, 246.94], // G#m/G#7 color
    ],
    melodyPool: [415.3, 493.88, 554.37, 622.25, 659.25, 830.61],
    timbre: 'harpsichord',
    padCutoff: 560,
    padGain: 0.04,
  },
  // Tragic memory battle elegy: A minor pulsing ostinato + dramatic strings
  memory_battle: {
    bpm: 78,
    chords: [
      [110.0, 164.81, 220.0, 261.63], // Am
      [87.31, 130.81, 174.61, 261.63], // F
      [73.42, 146.83, 174.61, 220.0], // Dm
      [82.41, 123.47, 164.81, 207.65], // E
    ],
    melodyPool: [440.0, 493.88, 523.25, 659.25, 783.99, 830.61],
    timbre: 'strings',
    padCutoff: 740,
    padGain: 0.045,
    bassPulse: true,
  },
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private sfxEnabled = true;

  // Channel mix levels (0..1)
  private musicVolume = 0.72;
  private ambienceVolume = 0.8;
  private sfxVolume = 0.85;

  // Persistent channel buses
  private masterGain: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private ambienceBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;

  // Environmental ambience state
  private currentScene: SceneId | null = null;
  private ambienceSceneGain: GainNode | null = null;
  private ambienceSources: AudioNode[] = [];
  private ambienceTimers: number[] = [];
  private noiseBuffer: AudioBuffer | null = null;

  // Generative music state
  private musicSceneGain: GainNode | null = null;
  private musicSources: AudioNode[] = [];
  private musicTimers: number[] = [];
  private musicStep = 0;

  private ensureContext(): AudioContext | null {
    if (!this.sfxEnabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (!this.ctx) return null;

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (!this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.sfxEnabled ? 1 : 0, now);
      this.masterGain.connect(this.ctx.destination);

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.setValueAtTime(this.musicVolume, now);
      this.musicBus.connect(this.masterGain);

      this.ambienceBus = this.ctx.createGain();
      this.ambienceBus.gain.setValueAtTime(this.ambienceVolume, now);
      this.ambienceBus.connect(this.masterGain);

      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.setValueAtTime(this.sfxVolume, now);
      this.sfxBus.connect(this.masterGain);
    }

    return this.ctx;
  }

  private getSfxDest(ctx: AudioContext): AudioNode {
    return this.sfxBus || ctx.destination;
  }

  private getPinkNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const length = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const output = buffer.getChannelData(0);
    let b0 = 0,
      b1 = 0,
      b2 = 0,
      b3 = 0,
      b4 = 0,
      b5 = 0,
      b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
      b6 = white * 0.115926;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  public setEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(
        enabled ? 1 : 0,
        this.ctx.currentTime,
        0.06
      );
    }
    if (!enabled) {
      this.stopAmbience();
      this.stopMusic();
    } else if (this.currentScene) {
      const sceneToResume = this.currentScene;
      this.currentScene = null;
      this.startSceneAmbience(sceneToResume);
    }
  }

  public isEnabled(): boolean {
    return this.sfxEnabled;
  }

  public setVolumes(volumes: {
    musicVolume?: number;
    ambienceVolume?: number;
    sfxVolume?: number;
  }) {
    if (typeof volumes.musicVolume === 'number') {
      this.musicVolume = Math.max(0, Math.min(1, volumes.musicVolume));
      if (this.ctx && this.musicBus) {
        this.musicBus.gain.setTargetAtTime(
          this.musicVolume,
          this.ctx.currentTime,
          0.05
        );
      }
    }
    if (typeof volumes.ambienceVolume === 'number') {
      this.ambienceVolume = Math.max(0, Math.min(1, volumes.ambienceVolume));
      if (this.ctx && this.ambienceBus) {
        this.ambienceBus.gain.setTargetAtTime(
          this.ambienceVolume,
          this.ctx.currentTime,
          0.05
        );
      }
    }
    if (typeof volumes.sfxVolume === 'number') {
      this.sfxVolume = Math.max(0, Math.min(1, volumes.sfxVolume));
      if (this.ctx && this.sfxBus) {
        this.sfxBus.gain.setTargetAtTime(
          this.sfxVolume,
          this.ctx.currentTime,
          0.05
        );
      }
    }
  }

  public getVolumes() {
    return {
      musicVolume: this.musicVolume,
      ambienceVolume: this.ambienceVolume,
      sfxVolume: this.sfxVolume,
    };
  }

  /**
   * Starts realistic environmental Foley + generative soundtrack tailored to each scene.
   */
  public startSceneAmbience(scene: SceneId) {
    if (
      this.currentScene === scene &&
      this.ambienceSceneGain &&
      this.musicSceneGain
    ) {
      return;
    }
    this.stopAmbience();
    this.stopMusic();
    this.currentScene = scene;

    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    // 1. Ambience layer
    const ambMaster = ctx.createGain();
    ambMaster.gain.setValueAtTime(0.0001, ctx.currentTime);
    ambMaster.gain.linearRampToValueAtTime(0.85, ctx.currentTime + 1.1);
    ambMaster.connect(this.ambienceBus || ctx.destination);
    this.ambienceSceneGain = ambMaster;

    switch (scene) {
      case 'village_day':
        this.buildVillageDayAmbience(ctx, ambMaster);
        break;
      case 'evening_room':
        this.buildEveningRoomAmbience(ctx, ambMaster);
        break;
      case 'well_night':
        this.buildWellNightAmbience(ctx, ambMaster);
        break;
      case 'well_portal':
        this.buildWellPortalAmbience(ctx, ambMaster);
        break;
      case 'vampire_valley':
        this.buildVampireValleyAmbience(ctx, ambMaster);
        break;
      case 'castle_hall':
        this.buildCastleHallAmbience(ctx, ambMaster);
        break;
      case 'memory_battle':
        this.buildMemoryBattleAmbience(ctx, ambMaster);
        break;
    }

    // 2. Generative musical score layer
    this.startSceneMusic(ctx, scene);
  }

  private startSceneMusic(ctx: AudioContext, scene: SceneId) {
    const theme = SCENE_THEMES[scene];
    if (!theme) return;

    const musicMaster = ctx.createGain();
    musicMaster.gain.setValueAtTime(0.0001, ctx.currentTime);
    musicMaster.gain.linearRampToValueAtTime(1.0, ctx.currentTime + 1.6);
    musicMaster.connect(this.musicBus || ctx.destination);
    this.musicSceneGain = musicMaster;
    this.musicStep = 0;

    // Subtle warm master lowpass on music bus so synthetic partials stay velvety
    const warmthFilter = ctx.createBiquadFilter();
    warmthFilter.type = 'lowpass';
    warmthFilter.frequency.setValueAtTime(3400, ctx.currentTime);
    warmthFilter.Q.setValueAtTime(0.5, ctx.currentTime);
    warmthFilter.connect(musicMaster);
    this.musicSources.push(warmthFilter);

    const beatMs = (60 / theme.bpm) * 1000;
    const stepsPerChord = 8;

    const tick = () => {
      if (!this.musicSceneGain || !this.sfxEnabled) return;

      const chordIndex =
        Math.floor(this.musicStep / stepsPerChord) % theme.chords.length;
      const stepInChord = this.musicStep % stepsPerChord;
      const chord = theme.chords[chordIndex];

      // On downbeat of each chord bar: trigger lush slow pad chord
      if (stepInChord === 0) {
        const barDurationSec = (beatMs * stepsPerChord) / 1000;
        this.playPadChord(
          ctx,
          warmthFilter,
          chord,
          barDurationSec * 1.15,
          theme.padGain,
          theme.padCutoff
        );
      }

      // Optional urgent low pulse for dramatic scenes (memory_battle)
      if (theme.bassPulse && stepInChord % 2 === 0) {
        this.playPluckedNote(
          ctx,
          warmthFilter,
          chord[0],
          0.42,
          stepInChord % 4 === 0 ? 0.085 : 0.05,
          'strings',
          -0.15
        );
      }

      // Arpeggio / accompaniment note
      const arpNote =
        chord[
          (stepInChord + (chordIndex % 2 === 1 ? 1 : 0)) % chord.length
        ];
      if (stepInChord % 2 === 0 || theme.timbre === 'harp' || theme.timbre === 'harpsichord') {
        const octMul = stepInChord >= 4 ? 2 : 1;
        this.playPluckedNote(
          ctx,
          warmthFilter,
          arpNote * octMul,
          beatMs / 1000 * 1.65,
          theme.timbre === 'bell' ? 0.032 : 0.042,
          theme.timbre,
          ((stepInChord % 4) - 1.5) * 0.25
        );
      }

      // Expressive sparse upper melody phrase
      if (
        (stepInChord === 1 || stepInChord === 4 || stepInChord === 6) &&
        Math.random() < 0.72
      ) {
        const melodyIdx =
          (chordIndex * 2 + stepInChord + Math.floor(Math.random() * 2)) %
          theme.melodyPool.length;
        const melFreq = theme.melodyPool[melodyIdx];
        const melPan = (Math.random() - 0.5) * 0.5;
        if (theme.timbre === 'bell') {
          this.playBellTone(ctx, warmthFilter, melFreq, 2.4, 0.034, melPan);
        } else {
          this.playPluckedNote(
            ctx,
            warmthFilter,
            melFreq,
            (beatMs / 1000) * 2.4,
            0.048,
            theme.timbre,
            melPan
          );
        }
      }

      this.musicStep += 1;
      const timer = window.setTimeout(tick, beatMs * 0.5);
      this.musicTimers.push(timer);
    };

    const startTimer = window.setTimeout(tick, 180);
    this.musicTimers.push(startTimer);
  }

  private playPadChord(
    ctx: AudioContext,
    dest: AudioNode,
    freqs: number[],
    duration: number,
    velocity: number,
    cutoff: number
  ) {
    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff * 0.75, now);
    filter.frequency.linearRampToValueAtTime(cutoff, now + duration * 0.45);
    filter.frequency.linearRampToValueAtTime(cutoff * 0.65, now + duration);

    const chordGain = ctx.createGain();
    chordGain.gain.setValueAtTime(0.0001, now);
    chordGain.gain.linearRampToValueAtTime(velocity, now + Math.min(1.1, duration * 0.32));
    chordGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    filter.connect(chordGain);
    chordGain.connect(dest);

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f * (1 + (idx % 2 === 0 ? -0.002 : 0.002)), now);
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + duration + 0.05);
      this.musicSources.push(osc);
    });

    this.musicSources.push(filter, chordGain);
  }

  private playPluckedNote(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    duration: number,
    velocity: number,
    timbre: MusicThemeConfig['timbre'],
    pan = 0
  ) {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    if (timbre === 'harpsichord') {
      osc.type = 'sawtooth';
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, now);
    } else if (timbre === 'strings') {
      osc.type = 'sawtooth';
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 0.5, now);
    } else {
      osc.type = 'triangle';
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 2, now);
    }
    osc.frequency.setValueAtTime(freq, now);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(
      timbre === 'celesta' ? 0.35 : timbre === 'harpsichord' ? 0.28 : 0.16,
      now
    );

    filter.type = 'lowpass';
    const startCut =
      timbre === 'harpsichord'
        ? 2400
        : timbre === 'piano'
          ? 1350
          : timbre === 'strings'
            ? 1100
            : 1850;
    filter.frequency.setValueAtTime(startCut, now);
    filter.frequency.exponentialRampToValueAtTime(380, now + duration);

    const attack = timbre === 'strings' ? 0.09 : 0.015;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(velocity, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const out = this.panNode(ctx, dest, pan);
    osc.connect(filter);
    overtone.connect(overtoneGain);
    overtoneGain.connect(filter);
    filter.connect(gain);
    gain.connect(out);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.04);
    overtone.stop(now + duration + 0.04);
  }

  private playBellTone(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    duration: number,
    velocity: number,
    pan = 0
  ) {
    const now = ctx.currentTime;
    const ratios = [1, 2.0, 2.756];
    const weights = [1, 0.32, 0.14];
    const out = this.panNode(ctx, dest, pan);

    ratios.forEach((ratio, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * ratio, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(velocity * weights[idx], now + 0.012);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + duration / (1 + idx * 0.45)
      );

      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + duration + 0.05);
    });
  }

  public stopMusic() {
    this.musicTimers.forEach((id) => window.clearTimeout(id));
    this.musicTimers = [];

    this.musicSources.forEach((node) => {
      try {
        if (
          'stop' in node &&
          typeof (node as AudioScheduledSourceNode).stop === 'function'
        ) {
          (node as AudioScheduledSourceNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore already stopped
      }
    });
    this.musicSources = [];

    if (this.musicSceneGain) {
      try {
        this.musicSceneGain.disconnect();
      } catch {
        // Ignore
      }
      this.musicSceneGain = null;
    }
  }

  public stopAmbience(clearSceneRef = false) {
    this.ambienceTimers.forEach((id) => window.clearTimeout(id));
    this.ambienceTimers = [];

    this.ambienceSources.forEach((node) => {
      try {
        if (
          'stop' in node &&
          typeof (node as AudioScheduledSourceNode).stop === 'function'
        ) {
          (node as AudioScheduledSourceNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore already stopped
      }
    });
    this.ambienceSources = [];

    if (this.ambienceSceneGain) {
      try {
        this.ambienceSceneGain.disconnect();
      } catch {
        // Ignore
      }
      this.ambienceSceneGain = null;
    }

    if (clearSceneRef) {
      this.stopMusic();
      this.currentScene = null;
    }
  }

  private createLoopedAir(
    ctx: AudioContext,
    dest: AudioNode,
    filterType: BiquadFilterType,
    freq: number,
    q: number,
    gainVal: number,
    lfoFreq = 0,
    lfoDepth = 0
  ) {
    const src = ctx.createBufferSource();
    src.buffer = this.getPinkNoiseBuffer(ctx);
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(freq, ctx.currentTime);
    filter.Q.setValueAtTime(q, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainVal, ctx.currentTime);

    if (lfoFreq > 0 && lfoDepth > 0) {
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(lfoFreq, ctx.currentTime);
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(lfoDepth, ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();
      this.ambienceSources.push(lfo, lfoGain);
    }

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start();
    this.ambienceSources.push(src, filter, gain);
  }

  private scheduleRecurring(fn: () => void, minMs: number, maxMs: number) {
    const loop = () => {
      if (!this.ambienceSceneGain || !this.sfxEnabled) return;
      fn();
      const delay = minMs + Math.random() * (maxMs - minMs);
      const timer = window.setTimeout(loop, delay);
      this.ambienceTimers.push(timer);
    };
    const initial = window.setTimeout(loop, 250 + Math.random() * 600);
    this.ambienceTimers.push(initial);
  }

  private panNode(ctx: AudioContext, dest: AudioNode, pan: number): AudioNode {
    if (typeof ctx.createStereoPanner === 'function') {
      const p = ctx.createStereoPanner();
      p.pan.setValueAtTime(Math.max(-0.85, Math.min(0.85, pan)), ctx.currentTime);
      p.connect(dest);
      return p;
    }
    return dest;
  }

  // 1. VILLAGE DAY: Birds singing in trees + gentle warm breeze
  private buildVillageDayAmbience(ctx: AudioContext, master: AudioNode) {
    this.createLoopedAir(ctx, master, 'bandpass', 540, 0.7, 0.08, 0.14, 190);

    this.scheduleRecurring(() => {
      if (!this.ambienceSceneGain) return;
      const pan = (Math.random() - 0.5) * 1.4;
      const out = this.panNode(ctx, master, pan);
      const pattern = Math.random();

      if (pattern < 0.65) {
        const notesCount = 2 + Math.floor(Math.random() * 3);
        const basePitch = 2300 + Math.random() * 1400;
        for (let i = 0; i < notesCount; i++) {
          this.playBirdChirp(
            ctx,
            out,
            i * (0.09 + Math.random() * 0.06),
            basePitch + (Math.random() - 0.4) * 500
          );
        }
      } else {
        this.playBirdTrill(ctx, out, 2800 + Math.random() * 900);
      }
    }, 1100, 2900);
  }

  private playBirdChirp(
    ctx: AudioContext,
    dest: AudioNode,
    offset: number,
    baseFreq: number
  ) {
    const start = ctx.currentTime + offset;
    const dur = 0.065 + Math.random() * 0.045;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, start);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.38, start + dur * 0.45);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.92, start + dur);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.045, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  private playBirdTrill(ctx: AudioContext, dest: AudioNode, baseFreq: number) {
    const start = ctx.currentTime;
    const dur = 0.24;
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, start);
    osc.frequency.linearRampToValueAtTime(baseFreq * 1.15, start + dur);

    lfo.frequency.setValueAtTime(24, start);
    lfoGain.gain.setValueAtTime(220, start);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.036, start + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(start);
    lfo.start(start);
    osc.stop(start + dur + 0.02);
    lfo.stop(start + dur + 0.02);
  }

  // 2. EVENING ROOM: Cozy fireplace crackle & warm hearth + gentle clock tick
  private buildEveningRoomAmbience(ctx: AudioContext, master: AudioNode) {
    this.createLoopedAir(ctx, master, 'lowpass', 210, 0.8, 0.16, 0.35, 55);

    this.scheduleRecurring(() => {
      if (!this.ambienceSceneGain) return;
      const pan = -0.3 + Math.random() * 0.6;
      const out = this.panNode(ctx, master, pan);
      this.playFireCrackle(ctx, out, 0.85);
      if (Math.random() < 0.45) {
        window.setTimeout(() => {
          if (this.ambienceSceneGain && this.sfxEnabled) {
            this.playFireCrackle(ctx, out, 0.55);
          }
        }, 45 + Math.random() * 90);
      }
    }, 180, 750);

    let isTick = true;
    const tickLoop = () => {
      if (!this.ambienceSceneGain || !this.sfxEnabled) return;
      this.playClockTick(ctx, master, isTick);
      isTick = !isTick;
      const t = window.setTimeout(tickLoop, 1000);
      this.ambienceTimers.push(t);
    };
    const initTick = window.setTimeout(tickLoop, 400);
    this.ambienceTimers.push(initTick);
  }

  private playFireCrackle(ctx: AudioContext, dest: AudioNode, intensity: number) {
    const start = ctx.currentTime;
    const dur = 0.014 + Math.random() * 0.022;
    const buffer = ctx.createBuffer(
      1,
      Math.floor(ctx.sampleRate * dur),
      ctx.sampleRate
    );
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * 0.25));
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400 + Math.random() * 2400, start);
    filter.Q.setValueAtTime(1.8, start);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime((0.18 + Math.random() * 0.22) * intensity, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(start);
    src.stop(start + dur + 0.01);
  }

  private playClockTick(ctx: AudioContext, dest: AudioNode, tick: boolean) {
    const start = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(tick ? 980 : 790, start);
    osc.frequency.exponentialRampToValueAtTime(220, start + 0.018);

    gain.gain.setValueAtTime(0.016, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.02);

    const out = this.panNode(ctx, dest, 0.45);
    osc.connect(gain);
    gain.connect(out);
    osc.start(start);
    osc.stop(start + 0.025);
  }

  // 3. WELL NIGHT: Outdoor night crickets + subtle cool night air + hollow well water drops
  private buildWellNightAmbience(ctx: AudioContext, master: AudioNode) {
    this.createLoopedAir(ctx, master, 'bandpass', 320, 0.7, 0.075, 0.12, 95);

    this.scheduleRecurring(() => {
      if (!this.ambienceSceneGain) return;
      const pan = (Math.random() - 0.5) * 1.5;
      const out = this.panNode(ctx, master, pan);
      const cricketPitch = 4050 + Math.random() * 450;
      this.playCricketChirp(ctx, out, cricketPitch);
    }, 650, 1750);

    this.scheduleRecurring(() => {
      if (!this.ambienceSceneGain) return;
      this.playWaterDrop(ctx, master);
    }, 2600, 5200);
  }

  private playCricketChirp(ctx: AudioContext, dest: AudioNode, freq: number) {
    const pulses = 3 + Math.floor(Math.random() * 2);
    for (let i = 0; i < pulses; i++) {
      const start = ctx.currentTime + i * 0.052;
      const dur = 0.032;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.024, start + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      osc.connect(gain);
      gain.connect(dest);
      osc.start(start);
      osc.stop(start + dur + 0.01);
    }
  }

  private playWaterDrop(ctx: AudioContext, dest: AudioNode) {
    const start = ctx.currentTime;
    const dur = 0.075;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(640 + Math.random() * 140, start);
    osc.frequency.exponentialRampToValueAtTime(1420, start + dur);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.035, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(start);
    osc.stop(start + dur + 0.01);
  }

  // 3b. WELL PORTAL
  private buildWellPortalAmbience(ctx: AudioContext, master: AudioNode) {
    this.createLoopedAir(ctx, master, 'bandpass', 240, 2.2, 0.19, 0.35, 140);
    this.createLoopedAir(ctx, master, 'lowpass', 180, 0.9, 0.16, 0.2, 45);

    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110, ctx.currentTime);
    oscGain.gain.setValueAtTime(0.018, ctx.currentTime);
    osc.connect(oscGain);
    oscGain.connect(master);
    osc.start();
    this.ambienceSources.push(osc, oscGain);

    this.scheduleRecurring(() => {
      if (!this.ambienceSceneGain) return;
      const out = this.panNode(ctx, master, (Math.random() - 0.5) * 1.1);
      this.playWaterDrop(ctx, out);
    }, 1100, 2400);
  }

  // 4. VAMPIRE VALLEY
  private buildVampireValleyAmbience(ctx: AudioContext, master: AudioNode) {
    this.createLoopedAir(ctx, master, 'bandpass', 410, 1.3, 0.14, 0.18, 220);

    this.scheduleRecurring(() => {
      if (!this.ambienceSceneGain) return;
      const pan = (Math.random() - 0.5) * 1.4;
      const out = this.panNode(ctx, master, pan);
      this.playWingFlutter(ctx, out);
    }, 3200, 6200);
  }

  private playWingFlutter(ctx: AudioContext, dest: AudioNode) {
    for (let i = 0; i < 3; i++) {
      const start = ctx.currentTime + i * 0.14;
      const dur = 0.11;
      const buffer = ctx.createBuffer(
        1,
        Math.floor(ctx.sampleRate * dur),
        ctx.sampleRate
      );
      const data = buffer.getChannelData(0);
      for (let j = 0; j < data.length; j++) {
        const env = Math.sin((j / data.length) * Math.PI);
        data[j] = (Math.random() * 2 - 1) * env;
      }

      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(340, start);
      filter.Q.setValueAtTime(1.1, start);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.07 - i * 0.015, start);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      src.start(start);
      src.stop(start + dur + 0.01);
    }
  }

  // 5. CASTLE HALL
  private buildCastleHallAmbience(ctx: AudioContext, master: AudioNode) {
    this.createLoopedAir(ctx, master, 'bandpass', 280, 1.8, 0.11, 0.09, 90);

    this.scheduleRecurring(() => {
      if (!this.ambienceSceneGain) return;
      const out = this.panNode(ctx, master, (Math.random() - 0.5) * 1.2);
      this.playFireCrackle(ctx, out, 0.35);
    }, 550, 1600);

    this.scheduleRecurring(() => {
      if (!this.ambienceSceneGain) return;
      const out = this.panNode(ctx, master, (Math.random() - 0.5) * 1.0);
      this.playWaterDrop(ctx, out);
    }, 3800, 7000);
  }

  // 6. MEMORY BATTLE
  private buildMemoryBattleAmbience(ctx: AudioContext, master: AudioNode) {
    this.createLoopedAir(ctx, master, 'lowpass', 300, 0.7, 0.2, 0.45, 90);
    this.createLoopedAir(ctx, master, 'bandpass', 580, 1.1, 0.11, 0.25, 240);

    this.scheduleRecurring(() => {
      if (!this.ambienceSceneGain) return;
      const out = this.panNode(ctx, master, (Math.random() - 0.5) * 1.2);
      this.playFireCrackle(ctx, out, 1.1);
    }, 120, 480);
  }

  public playAdvance(atmosphere: AtmosphereMode) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = atmosphere === 'calm' ? 'sine' : 'triangle';
    const baseFreq = atmosphere === 'calm' ? 520 : 310;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.72, now + 0.06);

    gain.gain.setValueAtTime(0.025, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

    osc.connect(gain);
    gain.connect(this.getSfxDest(ctx));

    osc.start(now);
    osc.stop(now + 0.07);
  }

  public playChoice(atmosphere: AtmosphereMode) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const freqs = atmosphere === 'calm' ? [440, 554.37] : [293.66, 349.23];

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.04);

      gain.gain.setValueAtTime(0.035, now + idx * 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.04 + 0.22);

      osc.connect(gain);
      gain.connect(this.getSfxDest(ctx));

      osc.start(now + idx * 0.04);
      osc.stop(now + idx * 0.04 + 0.24);
    });
  }

  public playItemSound(itemId: ItemId) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    switch (itemId) {
      case 'copper_key':
        this.playKeyJingle(ctx, 'brass');
        break;
      case 'crimson_key':
        this.playKeyJingle(ctx, 'iron');
        break;
      case 'flashlight':
        this.playFlashlightClick(ctx);
        break;
      case 'rose_locket':
        this.playSilverLocket(ctx);
        break;
    }
  }

  private playKeyJingle(ctx: AudioContext, material: 'brass' | 'iron') {
    const dest = this.getSfxDest(ctx);
    const impulses = [0, 0.065, 0.145];
    const partials =
      material === 'brass'
        ? [2480, 3710, 5120, 6450]
        : [1820, 2740, 3890, 4960];

    impulses.forEach((offset, step) => {
      const start = ctx.currentTime + offset;
      partials.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * (1 + step * 0.03), start);

        const peak = (0.065 / (idx + 1)) * (step === 1 ? 1.15 : 0.85);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(peak, start + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22 - idx * 0.02);

        osc.connect(gain);
        gain.connect(dest);
        osc.start(start);
        osc.stop(start + 0.24);
      });
    });
  }

  private playFlashlightClick(ctx: AudioContext) {
    const dest = this.getSfxDest(ctx);
    [0, 0.055].forEach((offset, idx) => {
      const start = ctx.currentTime + offset;
      const duration = 0.024;
      const buffer = ctx.createBuffer(
        1,
        Math.floor(ctx.sampleRate * duration),
        ctx.sampleRate
      );
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * 0.28));
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(idx === 0 ? 2200 : 3100, start);
      filter.Q.setValueAtTime(2.4, start);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(idx === 0 ? 0.35 : 0.45, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      noise.start(start);
      noise.stop(start + duration + 0.01);
    });

    const humStart = ctx.currentTime + 0.06;
    const osc = ctx.createOscillator();
    const humGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(980, humStart);
    osc.frequency.exponentialRampToValueAtTime(1420, humStart + 0.14);
    humGain.gain.setValueAtTime(0.001, humStart);
    humGain.gain.linearRampToValueAtTime(0.025, humStart + 0.03);
    humGain.gain.exponentialRampToValueAtTime(0.0001, humStart + 0.18);
    osc.connect(humGain);
    humGain.connect(dest);
    osc.start(humStart);
    osc.stop(humStart + 0.2);
  }

  private playSilverLocket(ctx: AudioContext) {
    const dest = this.getSfxDest(ctx);
    const start = ctx.currentTime;
    const notes = [1046.5, 1567.98, 3135.96];
    notes.forEach((freq, i) => {
      const t = start + i * 0.045;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.055 / (i + 1), t + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);

      osc.connect(gain);
      gain.connect(dest);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }

  public playAtmosphereShift(to: AtmosphereMode) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    if (to === 'mystic') {
      osc.frequency.setValueAtTime(261.63, now);
      osc.frequency.exponentialRampToValueAtTime(164.81, now + 0.85);
    } else {
      osc.frequency.setValueAtTime(330, now);
      osc.frequency.exponentialRampToValueAtTime(440, now + 0.6);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.04, now + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);

    osc.connect(gain);
    gain.connect(this.getSfxDest(ctx));

    osc.start(now);
    osc.stop(now + 0.95);
  }

  public playPortalTransition() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const dest = this.getSfxDest(ctx);
    const now = ctx.currentTime;
    const dur = 1.9;

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = this.getPinkNoiseBuffer(ctx);
    noiseSrc.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(160, now);
    filter.frequency.exponentialRampToValueAtTime(980, now + 0.85);
    filter.frequency.exponentialRampToValueAtTime(210, now + dur);
    filter.Q.setValueAtTime(2.6, now);

    const airGain = ctx.createGain();
    airGain.gain.setValueAtTime(0.001, now);
    airGain.gain.linearRampToValueAtTime(0.32, now + 0.55);
    airGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noiseSrc.connect(filter);
    filter.connect(airGain);
    airGain.connect(dest);
    noiseSrc.start(now);
    noiseSrc.stop(now + dur + 0.05);

    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(155, now);
    sub.frequency.exponentialRampToValueAtTime(46, now + 1.45);

    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(0.14, now + 0.15);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);

    sub.connect(subGain);
    subGain.connect(dest);
    sub.start(now);
    sub.stop(now + 1.65);

    [587.33, 880, 1318.5].forEach((freq, idx) => {
      const shimmer = ctx.createOscillator();
      const sGain = ctx.createGain();
      shimmer.type = 'sine';
      shimmer.frequency.setValueAtTime(freq, now + 0.35 + idx * 0.08);
      shimmer.frequency.exponentialRampToValueAtTime(freq * 0.75, now + 1.5);

      sGain.gain.setValueAtTime(0.0001, now + 0.35 + idx * 0.08);
      sGain.gain.linearRampToValueAtTime(0.025 / (idx + 1), now + 0.55);
      sGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.55);

      shimmer.connect(sGain);
      sGain.connect(dest);
      shimmer.start(now + 0.35 + idx * 0.08);
      shimmer.stop(now + 1.6);
    });
  }
}

export const soundEngine = new SoundEngine();
