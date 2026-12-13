export function torusSound(button: HTMLButtonElement) {
  let context: AudioContext | undefined;
  let enabled = true;
  try {
    enabled = localStorage.getItem("torus-sound") !== "off";
  } catch {
    /* Storage is optional. */
  }
  function sync() {
    button.textContent = enabled ? "Sound on" : "Sound off";
    button.setAttribute("aria-pressed", String(enabled));
  }
  sync();
  function play(restore: boolean) {
    if (!enabled || !window.AudioContext || document.hidden) return;
    try {
      const ctx = (context ??= new AudioContext());
      if (ctx.state === "suspended") void ctx.resume().catch(() => {});
      const now = ctx.currentTime;
      for (const [i, hz] of [220, 330, 440].entries()) {
        const tone = ctx.createOscillator(),
          gain = ctx.createGain();
        const start = now + i * 0.046,
          end = start + 0.46;
        tone.frequency.setValueAtTime(restore ? hz * 0.55 : hz * 1.5, start);
        tone.frequency.exponentialRampToValueAtTime(
          restore ? hz * 1.5 : hz * 0.35,
          end,
        );
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(0.038 / (1 + i), start + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, end);
        tone.connect(gain).connect(ctx.destination);
        tone.start(start);
        tone.stop(end);
      }
    } catch {
      /* Preserve interaction when audio is unavailable. */
    }
  }
  function toggle() {
    enabled = !enabled;
    sync();
    try {
      localStorage.setItem("torus-sound", enabled ? "on" : "off");
    } catch {
      /* Session only. */
    }
    if (enabled) play(true);
    else {
      void context?.close().catch(() => {});
      context = undefined;
    }
  }
  button.addEventListener("click", toggle);
  return {
    play,
    dispose() {
      button.removeEventListener("click", toggle);
      void context?.close().catch(() => {});
    },
  };
}
