// All sound is synthesized with WebAudio — no audio files, no network.
// A little two-note gobble, a chirp for corn, a low thud for a hit, and a
// rising fanfare when the turkey escapes. Audio starts only after the
// player's first gesture, as browsers require.

export function makeSound() {
  let context = null;

  function ensure() {
    if (!context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') context.resume();
    return context;
  }

  function tone(freq, startAt, length, type, volume) {
    const ctx = ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + startAt);
    gain.gain.setValueAtTime(volume, ctx.currentTime + startAt);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startAt + length);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + startAt);
    osc.stop(ctx.currentTime + startAt + length + 0.02);
  }

  return {
    unlock() {
      ensure();
    },
    gobble() {
      // Gobble-gobble: two quick low honks.
      tone(220, 0, 0.12, 'sawtooth', 0.12);
      tone(180, 0.14, 0.12, 'sawtooth', 0.12);
      tone(240, 0.28, 0.16, 'sawtooth', 0.1);
    },
    corn() {
      tone(880, 0, 0.09, 'sine', 0.12);
      tone(1318, 0.07, 0.12, 'sine', 0.1);
    },
    hit() {
      tone(110, 0, 0.25, 'square', 0.16);
      tone(70, 0.05, 0.3, 'sawtooth', 0.14);
    },
    jump() {
      tone(330, 0, 0.1, 'sine', 0.08);
      tone(520, 0.08, 0.12, 'sine', 0.07);
    },
    spotted() {
      tone(660, 0, 0.08, 'square', 0.08);
      tone(660, 0.12, 0.08, 'square', 0.08);
    },
    escape() {
      // A rising little fanfare: C E G C, each a touch longer.
      [523, 659, 784, 1046].forEach((freq, i) => {
        tone(freq, i * 0.14, 0.22, 'triangle', 0.14);
      });
    },
    caught() {
      [392, 330, 262, 196].forEach((freq, i) => {
        tone(freq, i * 0.16, 0.24, 'triangle', 0.12);
      });
    },
  };
}
