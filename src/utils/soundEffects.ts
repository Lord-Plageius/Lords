// Procedural Web Audio API Sound FX Engine for DARTH // SYSTEM (Solo Leveling System Interface)

class SoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private volume: number = 0.7; // 0 to 1

  constructor() {
    // Load persisted audio preferences
    try {
      const storedMute = localStorage.getItem('darth_sound_muted');
      if (storedMute !== null) {
        this.isMuted = storedMute === 'true';
      }
      const storedVol = localStorage.getItem('darth_sound_volume');
      if (storedVol !== null) {
        this.volume = Math.max(0, Math.min(1, parseFloat(storedVol) || 0.7));
      }
    } catch {
      // Ignore localStorage errors
    }
  }

  private getContext(): AudioContext | null {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return this.ctx;
    } catch (e) {
      console.warn('AudioContext initialization failed', e);
      return null;
    }
  }

  public isSoundEnabled(): boolean {
    return !this.isMuted;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    try {
      localStorage.setItem('darth_sound_muted', String(muted));
    } catch {}
    // Dispatch custom event for reactive UI updates across components
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('darth-sound-toggle', { detail: { isMuted: this.isMuted, volume: this.volume } }));
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.isMuted);
    if (!this.isMuted) {
      this.play('uiClick');
    }
    return !this.isMuted;
  }

  public getVolume(): number {
    return this.volume;
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    try {
      localStorage.setItem('darth_sound_volume', String(this.volume));
    } catch {}
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('darth-sound-toggle', { detail: { isMuted: this.isMuted, volume: this.volume } }));
    }
  }

  /**
   * Primary play method with high-fidelity Web Audio synthesized presets
   */
  public play(soundType: SoundPreset) {
    if (this.isMuted || this.volume <= 0) return;

    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(this.volume, now);
      masterGain.connect(ctx.destination);

      switch (soundType) {
        // --- 1. SYSTEM UI CLICK / BLIP ---
        case 'uiClick': {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(880, now);
          osc.frequency.exponentialRampToValueAtTime(1760, now + 0.04);
          gain.gain.setValueAtTime(0.2, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(now);
          osc.stop(now + 0.05);
          break;
        }

        // --- 2. QUEST COMPLETED (Holographic Blue System Chime) ---
        case 'questComplete': {
          const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
          notes.forEach((freq, index) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const startTime = now + index * 0.07;
            osc.type = index % 2 === 0 ? 'triangle' : 'sine';
            osc.frequency.setValueAtTime(freq, startTime);
            osc.frequency.exponentialRampToValueAtTime(freq * 1.02, startTime + 0.25);
            gain.gain.setValueAtTime(0.001, startTime);
            gain.gain.linearRampToValueAtTime(0.25, startTime + 0.03);
            gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.45);
            osc.connect(gain);
            gain.connect(masterGain);
            osc.start(startTime);
            osc.stop(startTime + 0.5);
          });
          break;
        }

        // --- 3. LEVEL UP / ASCENSION (Epic Orchestral Fanfare) ---
        case 'levelUp': {
          // Ascending majestic chord progression: C4, G4, C5, E5, G5, B5, C6
          const chords = [
            { f: 261.63, t: 0.0, dur: 0.4 },
            { f: 392.0, t: 0.1, dur: 0.4 },
            { f: 523.25, t: 0.2, dur: 0.5 },
            { f: 659.25, t: 0.3, dur: 0.5 },
            { f: 783.99, t: 0.4, dur: 0.6 },
            { f: 987.77, t: 0.55, dur: 0.7 },
            { f: 1046.5, t: 0.7, dur: 1.2 },
            { f: 1318.51, t: 0.72, dur: 1.2 },
            { f: 1567.98, t: 0.75, dur: 1.3 },
          ];

          chords.forEach(({ f, t, dur }) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const startTime = now + t;
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(f, startTime);
            gain.gain.setValueAtTime(0.001, startTime);
            gain.gain.linearRampToValueAtTime(0.3, startTime + 0.04);
            gain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);
            osc.connect(gain);
            gain.connect(masterGain);
            osc.start(startTime);
            osc.stop(startTime + dur + 0.05);
          });

          // Sub-bass rumble for awakening weight
          const subOsc = ctx.createOscillator();
          const subGain = ctx.createGain();
          subOsc.type = 'sine';
          subOsc.frequency.setValueAtTime(90, now);
          subOsc.frequency.exponentialRampToValueAtTime(45, now + 1.2);
          subGain.gain.setValueAtTime(0.4, now);
          subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
          subOsc.connect(subGain);
          subGain.connect(masterGain);
          subOsc.start(now);
          subOsc.stop(now + 1.3);
          break;
        }

        // --- 4. BOSS SLASH / WEAPON STRIKE ---
        case 'bossSlash': {
          // Metallic slice + impact
          const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.15, ctx.sampleRate);
          const output = noiseBuffer.getChannelData(0);
          for (let i = 0; i < noiseBuffer.length; i++) {
            output[i] = Math.random() * 2 - 1;
          }
          const whiteNoise = ctx.createBufferSource();
          whiteNoise.buffer = noiseBuffer;

          const filter = ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(3500, now);
          filter.frequency.exponentialRampToValueAtTime(400, now + 0.15);
          filter.Q.setValueAtTime(3, now);

          const noiseGain = ctx.createGain();
          noiseGain.gain.setValueAtTime(0.5, now);
          noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

          whiteNoise.connect(filter);
          filter.connect(noiseGain);
          noiseGain.connect(masterGain);
          whiteNoise.start(now);

          // Deep thump
          const thump = ctx.createOscillator();
          const thumpGain = ctx.createGain();
          thump.type = 'triangle';
          thump.frequency.setValueAtTime(150, now);
          thump.frequency.exponentialRampToValueAtTime(35, now + 0.2);
          thumpGain.gain.setValueAtTime(0.45, now);
          thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
          thump.connect(thumpGain);
          thumpGain.connect(masterGain);
          thump.start(now);
          thump.stop(now + 0.22);
          break;
        }

        // --- 5. BOSS VICTORY (Triumphant Gate Cleared) ---
        case 'bossVictory': {
          const victoryNotes = [
            { f: 440, t: 0.0, d: 0.3 }, // A4
            { f: 554.37, t: 0.15, d: 0.3 }, // C#5
            { f: 659.25, t: 0.3, d: 0.35 }, // E5
            { f: 880, t: 0.48, d: 0.8 }, // A5
            { f: 1108.73, t: 0.65, d: 1.1 }, // C#6
          ];
          victoryNotes.forEach(({ f, t, d }) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const startTime = now + t;
            osc.type = 'sawtooth';
            // Low pass to tame harshness
            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(2400, startTime);

            osc.frequency.setValueAtTime(f, startTime);
            gain.gain.setValueAtTime(0.001, startTime);
            gain.gain.linearRampToValueAtTime(0.25, startTime + 0.03);
            gain.gain.exponentialRampToValueAtTime(0.0001, startTime + d);
            osc.connect(filter);
            filter.connect(gain);
            gain.connect(masterGain);
            osc.start(startTime);
            osc.stop(startTime + d + 0.05);
          });
          break;
        }

        // --- 6. GUILD XP / POWER CHANNELING ---
        case 'guildXp': {
          const notes = [440, 554.37, 659.25, 830.61, 1046.5];
          notes.forEach((f, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const startTime = now + i * 0.06;
            osc.type = 'sine';
            osc.frequency.setValueAtTime(f, startTime);
            gain.gain.setValueAtTime(0.001, startTime);
            gain.gain.linearRampToValueAtTime(0.2, startTime + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.3);
            osc.connect(gain);
            gain.connect(masterGain);
            osc.start(startTime);
            osc.stop(startTime + 0.35);
          });
          break;
        }

        // --- 7. GOLD / SHOP PURCHASE / CLAIM ---
        case 'goldPurchase': {
          const coins = [1200, 1500, 1800, 2200];
          coins.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const st = now + i * 0.05;
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, st);
            gain.gain.setValueAtTime(0.18, st);
            gain.gain.exponentialRampToValueAtTime(0.001, st + 0.12);
            osc.connect(gain);
            gain.connect(masterGain);
            osc.start(st);
            osc.stop(st + 0.15);
          });
          break;
        }

        // --- 8. ALARM SYSTEM ALERT (Urgent Radar Pulse) ---
        case 'alarmAlert': {
          for (let b = 0; b < 3; b++) {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const st = now + b * 0.18;
            osc.type = 'square';
            osc.frequency.setValueAtTime(980, st);
            osc.frequency.setValueAtTime(1320, st + 0.08);

            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(3000, st);

            gain.gain.setValueAtTime(0.25, st);
            gain.gain.exponentialRampToValueAtTime(0.001, st + 0.15);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(masterGain);
            osc.start(st);
            osc.stop(st + 0.17);
          }
          break;
        }

        // --- 9. PENALTY WARNING / ERROR (Ominous Dissonance) ---
        case 'penalty': {
          const osc1 = ctx.createOscillator();
          const osc2 = ctx.createOscillator();
          const gain = ctx.createGain();
          osc1.type = 'sawtooth';
          osc2.type = 'sawtooth';
          osc1.frequency.setValueAtTime(110, now); // A2
          osc2.frequency.setValueAtTime(116.54, now); // Bb2 (Dissonant minor second)
          osc1.frequency.linearRampToValueAtTime(75, now + 0.6);
          osc2.frequency.linearRampToValueAtTime(80, now + 0.6);

          gain.gain.setValueAtTime(0.35, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

          osc1.connect(gain);
          osc2.connect(gain);
          gain.connect(masterGain);

          osc1.start(now);
          osc2.start(now);
          osc1.stop(now + 0.7);
          osc2.stop(now + 0.7);
          break;
        }

        // --- 10. POMODORO / FOCUS BELL (Resonant Harmonic Bell) ---
        case 'pomodoroBell': {
          const fundamental = 587.33; // D5
          const partials = [1, 2.76, 5.4, 8.9];
          partials.forEach((mult, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(fundamental * mult, now);
            const initialAmp = 0.25 / (i + 1);
            gain.gain.setValueAtTime(initialAmp, now);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + (1.8 / (i * 0.5 + 1)));
            osc.connect(gain);
            gain.connect(masterGain);
            osc.start(now);
            osc.stop(now + 2.0);
          });
          break;
        }

        // --- 11. DAILY CHECK-IN / STREAK CHIME ---
        case 'checkIn': {
          const arpeggio = [440, 554.37, 659.25, 880, 1108.73]; // A major
          arpeggio.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const st = now + idx * 0.08;
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, st);
            gain.gain.setValueAtTime(0.001, st);
            gain.gain.linearRampToValueAtTime(0.2, st + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, st + 0.4);
            osc.connect(gain);
            gain.connect(masterGain);
            osc.start(st);
            osc.stop(st + 0.45);
          });
          break;
        }

        // --- 12. ANTI-CHEAT / SECURITY GLITCH BUZZ ---
        case 'glitchBuzz': {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(180, now);
          osc.frequency.setValueAtTime(60, now + 0.05);
          osc.frequency.setValueAtTime(240, now + 0.1);
          gain.gain.setValueAtTime(0.3, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(now);
          osc.stop(now + 0.2);
          break;
        }

        // --- 13. FORM OF TRUTH / PROOF OF EXECUTION SEAL ---
        case 'truthVerification': {
          // Resonant harmonic divine scanner seal: F#4 -> A#4 -> C#5 -> F#5 -> G#5 with crystalline delay ring
          const harmonicPitches = [369.99, 466.16, 554.37, 739.99, 830.61, 1108.73];
          harmonicPitches.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const tOffset = now + i * 0.06;
            osc.type = i % 2 === 0 ? 'sine' : 'triangle';
            osc.frequency.setValueAtTime(freq, tOffset);
            osc.frequency.exponentialRampToValueAtTime(freq * 1.015, tOffset + 0.35);
            gain.gain.setValueAtTime(0.001, tOffset);
            gain.gain.linearRampToValueAtTime(0.28, tOffset + 0.04);
            gain.gain.exponentialRampToValueAtTime(0.0001, tOffset + 0.65);
            osc.connect(gain);
            gain.connect(masterGain);
            osc.start(tOffset);
            osc.stop(tOffset + 0.7);
          });
          break;
        }
        // --- 14. CONSUMABLE HEALTH POTION DRINK (Restorative Alchemical Sparkle & Rejuvenation) ---
        case 'potionDrink': {
          // Ascending restorative pentatonic glissando with bubble modulation
          const notes = [329.63, 415.3, 493.88, 659.25, 830.61, 987.77]; // E4, G#4, B4, E5, G#5, B5
          notes.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const tStart = now + idx * 0.055;
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, tStart);
            osc.frequency.exponentialRampToValueAtTime(freq * 1.06, tStart + 0.3);

            gain.gain.setValueAtTime(0.001, tStart);
            gain.gain.linearRampToValueAtTime(0.22, tStart + 0.025);
            gain.gain.exponentialRampToValueAtTime(0.0001, tStart + 0.45);

            osc.connect(gain);
            gain.connect(masterGain);
            osc.start(tStart);
            osc.stop(tStart + 0.5);
          });
          break;
        }
      }
    } catch (err) {
      console.warn('Sound playback error:', err);
    }
  }
}

export type SoundPreset =
  | 'uiClick'
  | 'questComplete'
  | 'levelUp'
  | 'bossSlash'
  | 'bossVictory'
  | 'guildXp'
  | 'goldPurchase'
  | 'alarmAlert'
  | 'penalty'
  | 'pomodoroBell'
  | 'checkIn'
  | 'glitchBuzz'
  | 'truthVerification'
  | 'potionDrink';

export const sound = new SoundEngine();
