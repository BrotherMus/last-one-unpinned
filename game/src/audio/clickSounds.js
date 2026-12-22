// Every sound in the game, made in the browser from oscillators and filtered noise:
// no audio files. Clicks and turns are short and low so they feel heavy; the audio
// context starts on the first click or key press, as browsers require.

export function createSounds() {
  let audio = null;
  let muted = false;

  function context() {
    if (muted) return null;
    const Ctor = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Ctor) return null;
    if (!audio) {
      try {
        audio = new Ctor();
      } catch {
        return null;
      }
    }
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    return audio;
  }

  function tone(from, to, seconds, type = 'sine', volume = 0.12, delay = 0) {
    const ac = context();
    if (!ac) return;
    const start = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), start + seconds);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0008, start + seconds);
    osc.connect(gain).connect(ac.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  }

  function noise(seconds, cutoff, volume = 0.14, delay = 0, sweepTo = cutoff) {
    const ac = context();
    if (!ac) return;
    const start = ac.currentTime + delay;
    const length = Math.max(1, Math.floor(ac.sampleRate * seconds));
    const buffer = ac.createBuffer(1, length, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    const source = ac.createBufferSource();
    source.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, start);
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, sweepTo), start + seconds);
    const gain = ac.createGain();
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0008, start + seconds);
    source.connect(filter).connect(gain).connect(ac.destination);
    source.start(start);
  }

  return {
    setMuted(value) {
      muted = value;
    },
    click() {
      noise(0.035, 1800, 0.12);
      tone(190, 120, 0.05, 'triangle', 0.1);
    },
    dialTick() {
      noise(0.03, 3200, 0.16);
      tone(520, 260, 0.045, 'square', 0.05);
      tone(110, 70, 0.07, 'sine', 0.14);
    },
    keyBeep(digit) {
      tone(430 + digit * 38, 430 + digit * 38, 0.09, 'square', 0.05);
      noise(0.025, 900, 0.1);
    },
    wrongBuzz() {
      tone(120, 95, 0.34, 'sawtooth', 0.11);
      tone(126, 99, 0.34, 'sawtooth', 0.08);
    },
    lockOpens() {
      noise(0.05, 2400, 0.2);
      tone(150, 60, 0.22, 'sine', 0.22, 0.03);
      noise(0.16, 500, 0.2, 0.16);
      tone(660, 990, 0.16, 'triangle', 0.07, 0.32);
    },
    drawerSlides() {
      noise(0.5, 260, 0.2, 0, 900);
      tone(80, 60, 0.12, 'sine', 0.18, 0.46);
    },
    pickUp() {
      tone(520, 880, 0.11, 'triangle', 0.1);
      noise(0.04, 2600, 0.07);
    },
    lampSwitch() {
      noise(0.03, 4000, 0.18);
      tone(58, 58, 0.5, 'sawtooth', 0.035, 0.03);
    },
    curtain() {
      noise(0.42, 1500, 0.13, 0, 500);
    },
    crank() {
      for (let i = 0; i < 5; i += 1) {
        noise(0.04, 2200, 0.13, i * 0.09);
        tone(210 + i * 26, 170, 0.05, 'square', 0.04, i * 0.09);
      }
    },
    page() {
      noise(0.2, 5200, 0.07, 0, 1400);
    },
    mothFlutter() {
      for (let i = 0; i < 7; i += 1) noise(0.022, 5200, 0.06, i * 0.045);
    },
    doorOpens() {
      tone(64, 132, 0.95, 'sawtooth', 0.055, 0.25);
      noise(0.9, 420, 0.1, 0.25, 160);
    },
    hintChime() {
      tone(784, 784, 0.16, 'sine', 0.09);
      tone(1046, 1046, 0.26, 'sine', 0.08, 0.13);
    },
  };
}
