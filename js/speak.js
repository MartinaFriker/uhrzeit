// Text-to-speech with a German voice (Swiss voice preferred) and small feedback tones.

const synth = () => (typeof speechSynthesis !== "undefined" ? speechSynthesis : null);

function germanVoice() {
  const voices = synth()?.getVoices() ?? [];
  return voices.find((v) => v.lang === "de-CH") ?? voices.find((v) => v.lang?.startsWith("de")) ?? null;
}
synth()?.getVoices();

// Returns false when there is no German voice, so the caller shows the text instead.
export function speak(text) {
  const s = synth();
  if (!s || typeof SpeechSynthesisUtterance === "undefined") return false;
  const voice = germanVoice();
  if (!voice) return false;
  if (s.speaking || s.pending) s.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = 0.9;
  s.speak(u);
  return true;
}

export const canSpeak = () => !!synth();

let ctx = null;
export function tone(kind) {
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    const notes = kind === "good" ? [660, 880] : [330, 262];
    notes.forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const t0 = ctx.currentTime + i * 0.13;
      o.frequency.value = f;
      o.type = "sine";
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.2, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.25);
      o.connect(g).connect(ctx.destination);
      o.start(t0);
      o.stop(t0 + 0.3);
    });
  } catch {
    // Audio is optional.
  }
}
