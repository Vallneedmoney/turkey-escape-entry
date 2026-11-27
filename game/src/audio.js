// Gobble or Gone: all sound is synthesized with WebAudio — no audio files.
// One job: gobbles, thuds and fanfares, with a mute toggle.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, gain, when = 0, slideTo = null) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime + when;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    /** Tom's happy gobble when he grabs corn. */
    gobble() {
      tone(520, 0.09, 'square', 0.08, 0, 380);
      tone(660, 0.09, 'square', 0.08, 0.09, 480);
      tone(780, 0.12, 'square', 0.07, 0.18, 560);
    },
    /** Golden feather chime. */
    chime() {
      tone(880, 0.16, 'sine', 0.1);
      tone(1318, 0.24, 'sine', 0.09, 0.1);
    },
    /** Painful thud when a hazard or the farmer connects. */
    thud() {
      tone(140, 0.22, 'sawtooth', 0.16, 0, 55);
      tone(90, 0.18, 'triangle', 0.14, 0.02, 40);
    },
    /** Short flap whoosh. */
    flap() {
      tone(300, 0.12, 'triangle', 0.05, 0, 520);
    },
    /** Win fanfare at the forest gate. */
    fanfare() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, 'triangle', 0.11, i * 0.13));
      tone(1318, 0.5, 'triangle', 0.1, 0.55);
    },
    /** Sad trombone-ish slide for getting caught. */
    caught() {
      tone(392, 0.3, 'sawtooth', 0.09, 0, 370);
      tone(330, 0.3, 'sawtooth', 0.09, 0.3, 310);
      tone(262, 0.55, 'sawtooth', 0.09, 0.6, 196);
    },
  };
}
