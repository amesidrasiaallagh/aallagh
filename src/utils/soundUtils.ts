// Sound synthesizer for tactical / operational police alerts using Web Audio API
// No external MP3 / WAV dependencies needed, works offline and instantly in any browser.

class SoundEffectManager {
  private ctx: AudioContext | null = null;

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  /**
   * Plays a high-tech two-tone tactical police radio dispatch alert chime (Flash Alert)
   */
  public playCriticalAlert() {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;

      // Beep 1 (High tone)
      this.createBeep(ctx, 880, now, 0.12, 'sine', 0.25);
      // Beep 2 (Higher tone)
      this.createBeep(ctx, 1320, now + 0.14, 0.15, 'sine', 0.3);
      // Beep 3 (Repeat high tone for urgent pulse)
      this.createBeep(ctx, 880, now + 0.32, 0.12, 'sine', 0.25);
      // Beep 4 (Final accent tone)
      this.createBeep(ctx, 1320, now + 0.46, 0.22, 'sine', 0.32);
    } catch (e) {
      console.warn('Audio playback error:', e);
    }
  }

  /**
   * Plays a high priority notification beep
   */
  public playHighAlert() {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      this.createBeep(ctx, 750, now, 0.12, 'sine', 0.2);
      this.createBeep(ctx, 1050, now + 0.15, 0.18, 'sine', 0.25);
    } catch (e) {
      console.warn('Audio playback error:', e);
    }
  }

  /**
   * Plays an informational gentle dispatch ping
   */
  public playInfoAlert() {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      this.createBeep(ctx, 587.33, now, 0.08, 'sine', 0.15); // D5
      this.createBeep(ctx, 880, now + 0.1, 0.16, 'sine', 0.2); // A5
    } catch (e) {
      console.warn('Audio playback error:', e);
    }
  }

  /**
   * Plays an acknowledgment confirmation soft blip
   */
  public playAcknowledgeSound() {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      this.createBeep(ctx, 523.25, now, 0.06, 'triangle', 0.15);
      this.createBeep(ctx, 659.25, now + 0.07, 0.1, 'sine', 0.2);
    } catch (e) {
      console.warn('Audio playback error:', e);
    }
  }

  private createBeep(
    ctx: AudioContext,
    freq: number,
    startTime: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainValue = 0.2
  ) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.exponentialRampToValueAtTime(gainValue, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration);
  }
}

export const soundManager = new SoundEffectManager();
