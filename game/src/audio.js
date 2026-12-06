// Original sounds, synthesised in the browser: no audio files, no network.
// A short chime on a pickup, a low thunk on an unlock, a warm swell on the light.
export function createAudio() {
  let ctx = null;
  let muted = false;
  function context() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = AC ? new AC() : null;
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }
  function tone(freq, at, dur, type, gain) {
    const ac = context();
    if (!ac || muted) return;
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(0, ac.currentTime + at);
    amp.gain.linearRampToValueAtTime(gain, ac.currentTime + at + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + at + dur);
    osc.connect(amp).connect(ac.destination);
    osc.start(ac.currentTime + at);
    osc.stop(ac.currentTime + at + dur + 0.05);
  }
  return {
    get muted() { return muted; },
    toggleMute() { muted = !muted; return muted; },
    click() { tone(660, 0, 0.08, 'sine', 0.05); },
    pickup() { tone(523, 0, 0.12, 'sine', 0.08); tone(784, 0.09, 0.16, 'sine', 0.08); },
    unlock() { tone(196, 0, 0.18, 'triangle', 0.12); tone(262, 0.12, 0.2, 'triangle', 0.1); },
    oil() { tone(330, 0, 0.3, 'sine', 0.06); },
    lit() {
      tone(392, 0, 0.5, 'sine', 0.09);
      tone(523, 0.15, 0.5, 'sine', 0.09);
      tone(659, 0.3, 0.7, 'sine', 0.09);
    },
  };
}
