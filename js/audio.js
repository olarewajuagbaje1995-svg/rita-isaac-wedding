/**
 * audio.js — RITA & ISAAC — THE ART OF FOREVER
 * Audio manager for the wedding soundtrack.
 *
 * Playback only starts after user interaction (browsers block autoplay).
 * If no soundtrack file is supplied, the control stays inactive — we never
 * pretend music is playing.
 */

const AUDIO_SRC = "assets/audio/romantic-wedding-piano.mp3";

let audioEl = null;
let initialized = false;
let hasAudio = false;
let audioReadyPromise = null;

/* Create (but do not play) the audio element on first user interaction.
 * Returns a Promise that resolves once the browser has determined whether
 * the soundtrack file is available (canplaythrough) or not (error).
 * Playback never starts automatically — browsers block autoplay with sound. */
function ensureAudio() {
  if (audioReadyPromise) return audioReadyPromise;
  initialized = true;

  audioEl = new Audio(AUDIO_SRC);
  audioEl.preload = "metadata";

  audioReadyPromise = new Promise((resolve) => {
    const settle = () => {
      audioEl.removeEventListener("canplaythrough", onCanPlay);
      audioEl.removeEventListener("error", onError);
      resolve(audioEl);
    };

    const onCanPlay = () => {
      hasAudio = true;
      settle();
    };

    const onError = () => {
      hasAudio = false;
      // No soundtrack supplied — control remains inactive.
      settle();
    };

    audioEl.addEventListener("canplaythrough", onCanPlay, { once: true });
    audioEl.addEventListener("error", onError, { once: true });

    // Safety net: resolve even if neither event fires (browser quirk)
    setTimeout(settle, 5000);
  });

  return audioReadyPromise;
}

function getAudio() {
  return audioEl;
}

function isAvailable() {
  return hasAudio;
}

function isPlaying() {
  return audioEl && !audioEl.paused && !audioEl.ended;
}

function play() {
  const a = getAudio();
  const p = a.play();
  if (p !== undefined) {
    p.catch(() => {
      // Autoplay still blocked; will retry on next user gesture.
    });
  }
  return p;
}

function pause() {
  if (audioEl) audioEl.pause();
}

function toggle() {
  if (isPlaying()) pause();
  else play();
}

function mute() {
  if (audioEl) audioEl.muted = true;
}

function unmute() {
  if (audioEl) audioEl.muted = false;
}

function setMuted(m) {
  if (audioEl) audioEl.muted = !!m;
}

function isMuted() {
  return audioEl ? audioEl.muted : false;
}

function setVolume(v) {
  if (audioEl) audioEl.volume = Math.max(0, Math.min(1, v));
}

export {
  ensureAudio,
  getAudio,
  isAvailable,
  isPlaying,
  play,
  pause,
  toggle,
  mute,
  unmute,
  setMuted,
  isMuted,
  setVolume,
  AUDIO_SRC
};
