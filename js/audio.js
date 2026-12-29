const SoundFX = (() => {
  let audioCtx = null;

  function ensureContext() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration, type = "sine", gainValue = 0.08, endFreq = null) {
    const ctx = ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(gainValue, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  return {
    playRotate() {
      playTone(420, 0.07, "triangle", 0.07, 560);
    },
    playSwitch() {
      playTone(280, 0.09, "square", 0.05, 520);
    },
    playDamage() {
      playTone(150, 0.28, "sawtooth", 0.09, 48);
    },
    playWin() {
      playTone(440, 0.16, "triangle", 0.08, 440);
      setTimeout(() => playTone(554.37, 0.16, "triangle", 0.08, 554.37), 120);
      setTimeout(() => playTone(659.25, 0.32, "triangle", 0.09, 659.25), 240);
    },
    playGameOver() {
      playTone(260, 0.22, "sawtooth", 0.07, 190);
      setTimeout(() => playTone(180, 0.35, "sawtooth", 0.07, 90), 180);
    },
  };
})();

// Synthesized Web Audio API sound effects (zero external assets).

// AudioContext resumes automatically on first user gesture.
