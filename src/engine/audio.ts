/**
 * Reusable WebAudio GBA Chiptune Synthesizer & Sound Effect Engine
 * Zero external audio assets needed: synthesizes dual-pulse, triangle bass, and noise channels.
 */

export type BGMTrack = 'none' | 'title' | 'overworld' | 'camp' | 'battle' | 'boss';

interface NoteStep {
  lead?: number;
  harm?: number;
  bass?: number;
  drum?: 'kick' | 'snare' | 'hat';
}

const NOTE: Record<string, number> = {
  C3: 130.81, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, G3: 196.0, Ab3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, 'F#4': 369.99, G4: 392.0, Ab4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, Bb5: 932.33, C6: 1046.5,
};

const TRACKS: Record<Exclude<BGMTrack, 'none'>, { bpm: number; steps: NoteStep[] }> = {
  title: {
    bpm: 138,
    steps: [
      { lead: NOTE.G4, bass: NOTE.C3, drum: 'kick' }, { lead: NOTE.C5, drum: 'hat' },
      { lead: NOTE.E5, harm: NOTE.G4, bass: NOTE.G3, drum: 'snare' }, { lead: NOTE.D5, drum: 'hat' },
      { lead: NOTE.C5, bass: NOTE.A3, drum: 'kick' }, { lead: NOTE.E5, drum: 'hat' },
      { lead: NOTE.G5, harm: NOTE.C5, bass: NOTE.E3, drum: 'snare' }, { drum: 'hat' },
      { lead: NOTE.F5, bass: NOTE.F3, drum: 'kick' }, { lead: NOTE.E5, drum: 'hat' },
      { lead: NOTE.D5, harm: NOTE.A4, bass: NOTE.D3, drum: 'snare' }, { lead: NOTE.C5, drum: 'hat' },
      { lead: NOTE.D5, bass: NOTE.G3, drum: 'kick' }, { lead: NOTE.E5, drum: 'hat' },
      { lead: NOTE.D5, harm: NOTE.B4, bass: NOTE.G3, drum: 'snare' }, { lead: NOTE.B4, drum: 'hat' },
    ],
  },
  overworld: {
    bpm: 132,
    steps: [
      { lead: NOTE.C5, bass: NOTE.C3, drum: 'kick' }, { lead: NOTE.D5 },
      { lead: NOTE.E5, harm: NOTE.G4, bass: NOTE.G3, drum: 'hat' }, { lead: NOTE.G5 },
      { lead: NOTE.A5, bass: NOTE.F3, drum: 'snare' }, { lead: NOTE.G5 },
      { lead: NOTE.E5, harm: NOTE.C5, bass: NOTE.C3, drum: 'hat' }, { lead: NOTE.C5 },
      { lead: NOTE.D5, bass: NOTE.G3, drum: 'kick' }, { lead: NOTE.E5 },
      { lead: NOTE.F5, harm: NOTE.A4, bass: NOTE.D3, drum: 'hat' }, { lead: NOTE.D5 },
      { lead: NOTE.E5, bass: NOTE.C3, drum: 'snare' }, { lead: NOTE.D5 },
      { lead: NOTE.C5, harm: NOTE.E4, bass: NOTE.G3, drum: 'hat' }, {},
    ],
  },
  camp: {
    bpm: 102,
    steps: [
      { lead: NOTE.E5, bass: NOTE.C3 }, { harm: NOTE.G4 },
      { lead: NOTE.D5, bass: NOTE.G3 }, { lead: NOTE.C5 },
      { lead: NOTE.A4, bass: NOTE.F3 }, { lead: NOTE.C5, harm: NOTE.F4 },
      { lead: NOTE.G4, bass: NOTE.C3 }, {},
      { lead: NOTE.F4, bass: NOTE.D3 }, { lead: NOTE.A4 },
      { lead: NOTE.G4, bass: NOTE.E3 }, { lead: NOTE.C5 },
      { lead: NOTE.D5, harm: NOTE.B4, bass: NOTE.G3 }, { lead: NOTE.B4 },
      { lead: NOTE.C5, harm: NOTE.E4, bass: NOTE.C3 }, {},
    ],
  },
  battle: {
    bpm: 156,
    steps: [
      { lead: NOTE.A4, bass: NOTE.A3, drum: 'kick' }, { lead: NOTE.C5, bass: NOTE.A3, drum: 'hat' },
      { lead: NOTE.E5, harm: NOTE.A4, bass: NOTE.E3, drum: 'snare' }, { lead: NOTE.D5, bass: NOTE.E3, drum: 'hat' },
      { lead: NOTE.C5, bass: NOTE.F3, drum: 'kick' }, { lead: NOTE.D5, bass: NOTE.F3, drum: 'hat' },
      { lead: NOTE.E5, harm: NOTE.C5, bass: NOTE.C3, drum: 'snare' }, { lead: NOTE.G5, bass: NOTE.G3, drum: 'hat' },
      { lead: NOTE.F5, bass: NOTE.D3, drum: 'kick' }, { lead: NOTE.E5, bass: NOTE.D3, drum: 'hat' },
      { lead: NOTE.D5, harm: NOTE.A4, bass: NOTE.A3, drum: 'snare' }, { lead: NOTE.C5, bass: NOTE.A3, drum: 'hat' },
      { lead: NOTE.B4, bass: NOTE.E3, drum: 'kick' }, { lead: NOTE.C5, bass: NOTE.E3, drum: 'hat' },
      { lead: NOTE.B4, harm: NOTE.G4, bass: NOTE.E3, drum: 'snare' }, { lead: NOTE.E4, bass: NOTE.E3, drum: 'hat' },
    ],
  },
  boss: {
    bpm: 172,
    steps: [
      { lead: NOTE.E5, bass: NOTE.E3, drum: 'kick' }, { lead: NOTE.Eb5, bass: NOTE.E3, drum: 'hat' },
      { lead: NOTE.E5, harm: NOTE.B4, bass: NOTE.B3, drum: 'snare' }, { lead: NOTE.G5, bass: NOTE.E3, drum: 'hat' },
      { lead: NOTE.F5, bass: NOTE.F3, drum: 'kick' }, { lead: NOTE.E5, bass: NOTE.C3, drum: 'hat' },
      { lead: NOTE.D5, harm: NOTE.Ab4, bass: NOTE.D3, drum: 'snare' }, { lead: NOTE.B4, bass: NOTE.Ab3, drum: 'hat' },
      { lead: NOTE.C5, bass: NOTE.A3, drum: 'kick' }, { lead: NOTE.E5, bass: NOTE.A3, drum: 'hat' },
      { lead: NOTE.A5, harm: NOTE.C5, bass: NOTE.E3, drum: 'snare' }, { lead: NOTE.G5, bass: NOTE.E3, drum: 'hat' },
      { lead: NOTE.F5, bass: NOTE.F3, drum: 'kick' }, { lead: NOTE.D5, bass: NOTE.D3, drum: 'hat' },
      { lead: NOTE.E5, harm: NOTE.B4, bass: NOTE.E3, drum: 'snare' }, { lead: NOTE.B4, bass: NOTE.B3, drum: 'kick' },
    ],
  },
};

export class GBAAudio {
  private ctx: AudioContext | null = null;
  public muted = false;
  private currentTrack: BGMTrack = 'none';
  private stepIndex = 0;
  private timerId: number | null = null;

  public unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    return this.muted;
  }

  public playBGM(track: BGMTrack) {
    if (this.currentTrack === track) return;
    this.currentTrack = track;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (track === 'none') return;
    const data = TRACKS[track];
    this.stepIndex = 0;
    const stepMs = (60 / data.bpm / 2) * 1000;
    this.timerId = window.setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const step = data.steps[this.stepIndex % data.steps.length];
      this.stepIndex++;
      const dur = stepMs / 1000;
      if (step.lead) this.tone(step.lead, dur * 0.85, 'square', 0.045);
      if (step.harm) this.tone(step.harm, dur * 0.85, 'triangle', 0.04);
      if (step.bass) this.tone(step.bass, dur * 0.92, 'triangle', 0.065);
      if (step.drum) this.drum(step.drum);
    }, stepMs);
  }

  private tone(freq: number, duration: number, type: OscillatorType, gainVal: number, delay = 0, slideTo?: number) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  private drum(kind: 'kick' | 'snare' | 'hat', delay = 0) {
    if (this.muted || !this.ctx) return;
    if (kind === 'kick') {
      this.tone(130, 0.09, 'sine', 0.1, delay, 38);
      return;
    }
    const dur = kind === 'snare' ? 0.09 : 0.035;
    const bufferSize = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime + delay;
    gain.gain.setValueAtTime(kind === 'snare' ? 0.055 : 0.025, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    noise.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);
  }

  public sfx(
    name:
      | 'cursor'
      | 'confirm'
      | 'cancel'
      | 'step'
      | 'hit'
      | 'superHit'
      | 'weakHit'
      | 'issen'
      | 'throwBall'
      | 'ballShake'
      | 'catchSuccess'
      | 'ballBreak'
      | 'evolve'
      | 'heal'
      | 'victory'
      | 'encounter'
  ) {
    this.unlock();
    if (this.muted || !this.ctx) return;
    switch (name) {
      case 'cursor':
        this.tone(680, 0.04, 'square', 0.05);
        break;
      case 'confirm':
        this.tone(587, 0.055, 'square', 0.06, 0);
        this.tone(880, 0.08, 'square', 0.06, 0.05);
        break;
      case 'cancel':
        this.tone(440, 0.05, 'square', 0.05, 0);
        this.tone(311, 0.08, 'square', 0.05, 0.045);
        break;
      case 'step':
        this.tone(220, 0.035, 'triangle', 0.045, 0, 160);
        break;
      case 'hit':
        this.drum('snare');
        this.tone(190, 0.12, 'sawtooth', 0.08, 0, 75);
        break;
      case 'superHit':
        this.drum('snare');
        this.tone(320, 0.08, 'square', 0.09, 0, 120);
        this.tone(520, 0.16, 'sawtooth', 0.1, 0.06, 95);
        break;
      case 'weakHit':
        this.tone(180, 0.1, 'triangle', 0.05, 0, 120);
        break;
      case 'issen':
        // Dramatic Onimusha flash ring + lethal slash
        this.tone(1174, 0.12, 'sine', 0.09, 0, 1760);
        this.drum('snare', 0.09);
        this.tone(640, 0.18, 'sawtooth', 0.11, 0.09, 90);
        break;
      case 'throwBall':
        this.tone(350, 0.18, 'sine', 0.07, 0, 780);
        break;
      case 'ballShake':
        this.tone(260, 0.06, 'triangle', 0.06, 0, 340);
        break;
      case 'catchSuccess':
        this.tone(523.25, 0.1, 'square', 0.08, 0);
        this.tone(659.25, 0.1, 'square', 0.08, 0.11);
        this.tone(783.99, 0.1, 'square', 0.08, 0.22);
        this.tone(1046.5, 0.28, 'square', 0.09, 0.33);
        break;
      case 'ballBreak':
        this.drum('snare');
        this.tone(300, 0.14, 'sawtooth', 0.07, 0, 110);
        break;
      case 'evolve':
        [523, 587, 659, 698, 784, 880, 987, 1046].forEach((f, idx) => {
          this.tone(f, 0.09, 'square', 0.07, idx * 0.075);
        });
        break;
      case 'heal':
        [523, 659, 784, 1046].forEach((f, idx) => {
          this.tone(f, 0.11, 'triangle', 0.08, idx * 0.08);
        });
        break;
      case 'victory':
        [523, 523, 523, 523, 415, 466, 523, 466, 523].forEach((f, idx) => {
          const delays = [0, 0.11, 0.22, 0.33, 0.48, 0.63, 0.78, 0.9, 1.02];
          this.tone(f, idx === 8 ? 0.35 : 0.1, 'square', 0.075, delays[idx]);
        });
        break;
      case 'encounter':
        this.drum('snare', 0);
        this.drum('kick', 0.12);
        [440, 523.25, 659.25, 880, 1046.5].forEach((f, idx) => {
          this.tone(f, idx === 4 ? 0.26 : 0.075, 'square', 0.085, idx * 0.055);
          this.tone(f * 0.5, idx === 4 ? 0.28 : 0.08, 'triangle', 0.07, idx * 0.055);
        });
        break;
    }
  }
}
