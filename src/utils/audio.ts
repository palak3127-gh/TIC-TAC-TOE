/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  return audioCtx;
}

/**
 * Play a synthesized sound effect using Web Audio API
 */
export function playSound(
  type: 'click' | 'unlock' | 'lock' | 'x' | 'o' | 'win' | 'lose' | 'draw' | 'volume',
  volumePercent: number,
  enabled: boolean
) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  // Resume context if suspended
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }

  const vol = (volumePercent / 100) * 0.35; // Cap volume for safe listening

  try {
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    const now = ctx.currentTime;

    switch (type) {
      case 'click': {
        // High, short pop sound
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(150, now + 0.08);
        gainNode.gain.setValueAtTime(vol, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
        break;
      }
      case 'unlock': {
        // Upward sweep, ambient chords
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(600, now + 0.25);
        gainNode.gain.setValueAtTime(vol * 0.8, now);
        gainNode.gain.linearRampToValueAtTime(0.01, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);

        // Harmonious secondary beep
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(450, now + 0.08);
        osc2.frequency.exponentialRampToValueAtTime(900, now + 0.25);
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        gain2.gain.setValueAtTime(vol * 0.6, now + 0.08);
        gain2.gain.linearRampToValueAtTime(0.01, now + 0.32);
        osc2.start(now + 0.08);
        osc2.stop(now + 0.32);
        break;
      }
      case 'lock': {
        // Downward click
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.15);
        gainNode.gain.setValueAtTime(vol, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
        break;
      }
      case 'x': {
        // High bright wood-click sound
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.linearRampToValueAtTime(700, now + 0.06);
        gainNode.gain.setValueAtTime(vol, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
        break;
      }
      case 'o': {
        // Deep round wooden-thud sound
        osc.type = 'sine';
        osc.frequency.setValueAtTime(380, now);
        osc.frequency.linearRampToValueAtTime(280, now + 0.08);
        gainNode.gain.setValueAtTime(vol * 1.1, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
        break;
      }
      case 'volume': {
        // Elegant check chime
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now);
        gainNode.gain.setValueAtTime(vol, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
        break;
      }
      case 'win': {
        // Happy ascending triplet fanfare!
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        notes.forEach((freq, idx) => {
          const oscN = ctx.createOscillator();
          const gainN = ctx.createGain();
          oscN.type = 'sine';
          oscN.frequency.setValueAtTime(freq, now + idx * 0.1);
          oscN.connect(gainN);
          gainN.connect(ctx.destination);
          gainN.gain.setValueAtTime(vol * 0.8, now + idx * 0.1);
          gainN.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.1 + 0.35);
          oscN.start(now + idx * 0.1);
          oscN.stop(now + idx * 0.1 + 0.35);
        });
        break;
      }
      case 'draw': {
        // Modest warm chime dual-tone
        const notes = [440, 554.37]; // A4, C#5
        notes.forEach((freq, idx) => {
          const oscN = ctx.createOscillator();
          const gainN = ctx.createGain();
          oscN.type = 'triangle';
          oscN.frequency.setValueAtTime(freq, now);
          oscN.connect(gainN);
          gainN.connect(ctx.destination);
          gainN.gain.setValueAtTime(vol * 0.6, now);
          gainN.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
          oscN.start(now);
          oscN.stop(now + 0.4);
        });
        break;
      }
      case 'lose': {
        // Sad melody
        const notes = [349.23, 311.13, 261.63]; // F4, Eb4, C4
        notes.forEach((freq, idx) => {
          const oscN = ctx.createOscillator();
          const gainN = ctx.createGain();
          oscN.type = 'sine';
          oscN.frequency.setValueAtTime(freq, now + idx * 0.18);
          oscN.connect(gainN);
          gainN.connect(ctx.destination);
          gainN.gain.setValueAtTime(vol * 0.8, now + idx * 0.18);
          gainN.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.18 + 0.45);
          oscN.start(now + idx * 0.18);
          oscN.stop(now + idx * 0.18 + 0.45);
        });
        break;
      }
    }
  } catch (e) {
    console.warn('Sound synthesis failed', e);
  }
}
