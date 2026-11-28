// All sound is synthesised with WebAudio — no audio files, no network, nothing to
// load. A gobble is a wobbling sawtooth, a pickup is two bright notes, a hit is a
// low thud. Everything is guarded: no AudioContext, no sound, no crash.
export function createAudio() {
  let context = null;
  let muted = false;
  function ensure() {
    if (context) return context;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      context = null;
    }
    return context;
  }
  function tone({ frequency, endFrequency, duration, type, volume, when = 0 }) {
    if (muted) return;
    const audio = ensure();
    if (!audio) return;
    try {
      const start = audio.currentTime + when;
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, start);
      if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + duration);
      gain.gain.setValueAtTime(volume, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.02);
    } catch {
      // Sound is garnish: a failure here must never stop the game.
    }
  }
  return {
    unlock() {
      const audio = ensure();
      if (audio && audio.state === 'suspended') audio.resume().catch(() => {});
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    jump() {
      tone({ frequency: 320, endFrequency: 640, duration: 0.14, type: 'sine', volume: 0.16 });
    },
    doubleJump() {
      tone({ frequency: 420, endFrequency: 840, duration: 0.12, type: 'sine', volume: 0.14 });
    },
    pickup() {
      tone({ frequency: 880, duration: 0.09, type: 'triangle', volume: 0.16 });
      tone({ frequency: 1318, duration: 0.12, type: 'triangle', volume: 0.14, when: 0.07 });
    },
    feather() {
      tone({ frequency: 660, duration: 0.1, type: 'triangle', volume: 0.16 });
      tone({ frequency: 990, duration: 0.1, type: 'triangle', volume: 0.15, when: 0.08 });
      tone({ frequency: 1320, duration: 0.16, type: 'triangle', volume: 0.15, when: 0.16 });
    },
    hit() {
      tone({ frequency: 160, endFrequency: 60, duration: 0.22, type: 'sawtooth', volume: 0.2 });
    },
    gobble() {
      tone({ frequency: 300, endFrequency: 180, duration: 0.1, type: 'sawtooth', volume: 0.1 });
      tone({ frequency: 260, endFrequency: 170, duration: 0.1, type: 'sawtooth', volume: 0.1, when: 0.12 });
    },
    caught() {
      tone({ frequency: 392, duration: 0.16, type: 'triangle', volume: 0.16 });
      tone({ frequency: 311, duration: 0.16, type: 'triangle', volume: 0.16, when: 0.16 });
      tone({ frequency: 233, duration: 0.34, type: 'triangle', volume: 0.16, when: 0.32 });
    },
    escaped() {
      [523, 659, 784, 1046].forEach((frequency, index) => {
        tone({ frequency, duration: 0.16, type: 'triangle', volume: 0.16, when: index * 0.11 });
      });
    },
  };
}
