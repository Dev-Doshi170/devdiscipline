function createContext() {
  const AudioContextConstructor =
    window.AudioContext ||
    (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  return AudioContextConstructor ? new AudioContextConstructor() : null;
}

function playTone(frequency: number, durationMs: number, delayMs = 0) {
  if (typeof window === "undefined") return;

  const context = createContext();
  if (!context) return;

  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const start = context.currentTime + delayMs / 1000;
  const end = start + durationMs / 1000;

  oscillator.type = "square";
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.08, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);

  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(start);
  oscillator.stop(end);
  oscillator.addEventListener("ended", () => void context.close());
}

export function playMechanicalClick() {
  playTone(180, 45);
}

export function playDigitalLevelUp() {
  [360, 540, 720].forEach((frequency, index) => {
    playTone(frequency, 90, index * 100);
  });
}

export function playAchievementUnlock() {
  [220, 440, 660, 880].forEach((frequency, index) => {
    playTone(frequency, 70, index * 70);
  });
}
