import duffmanTheme from '../assets/audio/sexy_ambiance_duffman.mp3';

// Web Audio API Synthesizer for Festive Sounds & Ambient Background Loops
class ChristmasAudio {
  constructor() {
    this.ctx = null;
    this.isMuted = false; // Enabled by default as requested
    this.ambientMode = 'classic'; // 'classic' or 'sexy'
    this.ambientTimer = null;
    this.ambientStep = 0;
    this.ambientGainNode = null;
    this.isAmbianceRunning = false;

    // Dedicated looping HTMLAudioElement for Duffman "Oh Yeah" sexy background theme
    this.sexyAudio = null;
    if (typeof Audio !== 'undefined') {
      try {
        this.sexyAudio = new Audio(duffmanTheme);
        this.sexyAudio.loop = true;
        this.sexyAudio.volume = 0.22; // Gentle, pleasant background volume
      } catch {
        this.sexyAudio = null;
      }
    }
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.ctx = new AudioContext();
        this.ambientGainNode = this.ctx.createGain();
        this.ambientGainNode.gain.setValueAtTime(0.045, this.ctx.currentTime); // Soft gentle background volume
        this.ambientGainNode.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setMuted(muted) {
    this.isMuted = muted;
    if (this.isMuted) {
      this.stopAmbiance();
    } else {
      this.startAmbiance(this.ambientMode);
    }
  }

  // ==========================================
  // AMBIENT BACKGROUND MUSIC SEQUENCER
  // ==========================================

  // Silent Night (Douce Nuit) Celesta Melody & Warm Chords
  getClassicScore() {
    // [frequency in Hz, duration in beats (0.5s per beat), chordFreq]
    return [
      [392.00, 1.5, 130.81], // G4, C3
      [440.00, 0.5, 0],      // A4
      [392.00, 1.0, 0],      // G4
      [329.63, 3.0, 164.81], // E4, E3

      [392.00, 1.5, 130.81], // G4, C3
      [440.00, 0.5, 0],      // A4
      [392.00, 1.0, 0],      // G4
      [329.63, 3.0, 164.81], // E4, E3

      [587.33, 2.0, 196.00], // D5, G3
      [587.33, 1.0, 0],      // D5
      [493.88, 3.0, 146.83], // B4, D3

      [523.25, 2.0, 130.81], // C5, C3
      [523.25, 1.0, 0],      // C5
      [392.00, 3.0, 164.81], // G4, E3

      [440.00, 2.0, 174.61], // A4, F3
      [440.00, 1.0, 0],      // A4
      [523.25, 1.5, 0],      // C5
      [493.88, 0.5, 0],      // B4
      [440.00, 1.0, 0],      // A4

      [392.00, 1.5, 130.81], // G4, C3
      [440.00, 0.5, 0],      // A4
      [392.00, 1.0, 0],      // G4
      [329.63, 3.0, 164.81], // E4, E3

      [587.33, 2.0, 196.00], // D5, G3
      [587.33, 1.0, 0],      // D5
      [698.46, 1.5, 0],      // F5
      [587.33, 0.5, 0],      // D5
      [493.88, 1.0, 0],      // B4

      [523.25, 3.0, 130.81], // C5, C3
      [659.25, 3.0, 164.81], // E5, E3
    ];
  }

  startAmbiance(mode = 'classic') {
    this.ambientMode = mode;
    if (this.isMuted) return;

    if (mode === 'sexy') {
      // Sexy mode has NO background music as requested
      this.stopClassicAmbiance();
      return;
    }

    // Classic mode: celesta melody
    this.init();
    if (!this.ctx) return;

    if (this.isAmbianceRunning && this.ambientTimer) {
      this.stopClassicAmbiance();
    }

    this.isAmbianceRunning = true;
    this.ambientStep = 0;

    const playNextStep = () => {
      if (!this.isAmbianceRunning || this.isMuted || !this.ctx || this.ambientMode !== 'classic') return;

      const score = this.getClassicScore();
      const currentItem = score[this.ambientStep % score.length];
      const stepDuration = currentItem[1] * 0.55;

      const now = this.ctx.currentTime;
      const [melodyFreq, , bassFreq] = currentItem;
      this.playCelestaNote(melodyFreq, now, stepDuration * 0.9);
      if (bassFreq > 0) {
        this.playWarmBass(bassFreq, now, stepDuration * 1.8);
      }

      this.ambientStep++;
      this.ambientTimer = setTimeout(playNextStep, stepDuration * 1000);
    };

    playNextStep();
  }

  stopAmbiance() {
    this.isAmbianceRunning = false;
    this.stopClassicAmbiance();
    this.stopDuffmanCheat();
  }

  stopClassicAmbiance() {
    if (this.ambientTimer) {
      clearTimeout(this.ambientTimer);
      this.ambientTimer = null;
    }
  }

  switchAmbiance(mode) {
    this.ambientMode = mode;
    if (this.isMuted) {
      this.stopClassicAmbiance();
      this.stopDuffmanCheat();
      return;
    }

    if (mode === 'sexy') {
      // Sexy mode has NO background music
      this.stopClassicAmbiance();
    } else {
      this.startAmbiance('classic');
    }
  }

  // Plays Duffman theme on clicking "Tricher" in Sexy Mod
  playDuffmanCheat() {
    if (this.isMuted) return;
    if (this.sexyAudio) {
      this.sexyAudio.currentTime = 0;
      this.sexyAudio.volume = 0.38;
      this.sexyAudio.play().catch(() => {});
    }
  }

  // Stops Duffman theme when cheat modal closes
  stopDuffmanCheat() {
    if (this.sexyAudio) {
      this.sexyAudio.pause();
      this.sexyAudio.currentTime = 0;
    }
  }

  // Soft Celesta music box note
  playCelestaNote(freq, startTime, duration) {
    if (!this.ctx || !this.ambientGainNode) return;
    const osc = this.ctx.createOscillator();
    const oscHarmonic = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    oscHarmonic.type = 'sine';
    oscHarmonic.frequency.setValueAtTime(freq * 3, startTime); // Bell chime harmonic

    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(0.18, startTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + Math.min(duration * 1.5, 2.5));

    osc.connect(gain);
    oscHarmonic.connect(gain);
    gain.connect(this.ambientGainNode);

    osc.start(startTime);
    oscHarmonic.start(startTime);
    osc.stop(startTime + 2.6);
    oscHarmonic.stop(startTime + 2.6);
  }

  // Warm acoustic sub bass
  playWarmBass(freq, startTime, duration) {
    if (!this.ctx || !this.ambientGainNode) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(0.12, startTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.ambientGainNode);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.1);
  }


  // ==========================================
  // ONE-SHOT SOUND EFFECTS
  // ==========================================

  playChime() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.50];
    const now = this.ctx.currentTime;

    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);

      gain.gain.setValueAtTime(0, now + idx * 0.08);
      gain.gain.linearRampToValueAtTime(0.15, now + idx * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 1.2);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 1.3);
    });
  }

  playPaperUnfold() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.3;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) output[i] = Math.random() * 2 - 1;

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(800, now);
    filter.frequency.exponentialRampToValueAtTime(2400, now + 0.25);
    filter.Q.value = 3.0;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    whiteNoise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    whiteNoise.start(now);
    whiteNoise.stop(now + 0.3);

    setTimeout(() => {
      this.playBell(1318.51);
    }, 150);
  }

  playBell(freq = 880) {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const oscHarmonic = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    oscHarmonic.type = 'sine';
    oscHarmonic.frequency.setValueAtTime(freq * 2.76, now);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);

    osc.connect(gain);
    oscHarmonic.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    oscHarmonic.start(now);
    osc.stop(now + 1.6);
    oscHarmonic.stop(now + 1.6);
  }

  playMagicFanfare() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    const chords = [
      [523.25, 659.25, 783.99],
      [587.33, 739.99, 880.00],
      [659.25, 830.61, 987.77],
      [783.99, 987.77, 1174.66, 1567.98],
    ];

    chords.forEach((chord, i) => {
      setTimeout(() => {
        chord.forEach((freq) => this.playBell(freq));
      }, i * 160);
    });
  }

  playStripteaseRiff() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    const playHornNote = (freq, startOffset, duration, bendFreq = null) => {
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'triangle';

      const startTime = now + startOffset;
      const endTime = startTime + duration;

      osc1.frequency.setValueAtTime(freq, startTime);
      osc2.frequency.setValueAtTime(freq * 1.006, startTime);

      if (bendFreq) {
        osc1.frequency.exponentialRampToValueAtTime(bendFreq, endTime - 0.05);
        osc2.frequency.exponentialRampToValueAtTime(bendFreq * 1.006, endTime - 0.05);
      }

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, startTime);
      filter.frequency.exponentialRampToValueAtTime(2600, startTime + 0.08);
      filter.frequency.exponentialRampToValueAtTime(1100, endTime);

      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.22, startTime + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, endTime);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(endTime);
      osc2.stop(endTime);
    };

    const playCymbal = (startOffset) => {
      const startTime = now + startOffset;
      const bufferSize = this.ctx.sampleRate * 0.4;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(7000, startTime);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.09, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.35);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      noise.start(startTime);
      noise.stop(startTime + 0.4);
    };

    playHornNote(261.63, 0.0, 0.35);
    playCymbal(0.0);

    playHornNote(311.13, 0.4, 0.22);
    playHornNote(329.63, 0.65, 0.22);
    playHornNote(392.00, 0.9, 0.32);
    playCymbal(0.9);

    playHornNote(466.16, 1.25, 0.25);
    playHornNote(523.25, 1.55, 0.35);
    playCymbal(1.55);

    playHornNote(698.46, 1.95, 0.85, 622.25);
    playCymbal(1.95);
  }

  playSexySlide() {
    this.playStripteaseRiff();
  }
}

export const soundManager = new ChristmasAudio();
