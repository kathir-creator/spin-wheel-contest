/**
 * Audio utilities for the spin wheel
 * Casino-style sounds with pleasant tunes
 */

let audioCtx: AudioContext | null = null;
let spinInterval: ReturnType<typeof setInterval> | null = null;

function ensureCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioCtx;
}

// Play a single tick sound (like wheel clicking past a peg)
function playTick(frequency: number, volume: number) {
  const ctx = ensureCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  
  osc.type = 'sine';
  osc.frequency.value = frequency;
  gain.gain.value = volume;
  
  osc.connect(gain);
  gain.connect(ctx.destination);
  
  osc.start();
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
  setTimeout(() => osc.stop(), 60);
}

// Casino-style spinning sound with accelerating/decelerating ticks
export function startSpinSound(muted = false) {
  if (muted || spinInterval) return;
  
  let tickCount = 0;
  const maxTicks = 100;
  const baseFreq = 800;
  
  // Start fast, slow down over time
  const tick = () => {
    tickCount++;
    const progress = tickCount / maxTicks;
    
    // Frequency varies slightly for interest
    const freq = baseFreq + Math.sin(tickCount * 0.5) * 100;
    
    // Volume decreases as it slows
    const vol = 0.08 * (1 - progress * 0.5);
    
    playTick(freq, vol);
    
    // Speed decreases over time (interval increases)
    if (tickCount < maxTicks) {
      const delay = 50 + progress * 150; // 50ms to 200ms
      spinInterval = setTimeout(tick, delay);
    }
  };
  
  tick();
}

export function stopSpinSound() {
  if (spinInterval) {
    clearTimeout(spinInterval);
    spinInterval = null;
  }
}

// Play a cheerful win melody
export function playWinSound(muted = false) {
  if (muted) return;
  const ctx = ensureCtx();
  
  // Happy ascending melody notes (C major arpeggio + fanfare)
  const notes = [
    { freq: 523, time: 0, dur: 0.15 },     // C5
    { freq: 659, time: 0.12, dur: 0.15 },  // E5
    { freq: 784, time: 0.24, dur: 0.15 },  // G5
    { freq: 1047, time: 0.36, dur: 0.3 },  // C6 (hold)
    { freq: 784, time: 0.55, dur: 0.1 },   // G5
    { freq: 1047, time: 0.65, dur: 0.4 },  // C6 (final)
  ];
  
  notes.forEach(({ freq, time, dur }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.value = freq;
    
    gain.gain.value = 0;
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    const startTime = ctx.currentTime + time;
    osc.start(startTime);
    
    // Envelope: quick attack, sustain, decay
    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(0.12, startTime + 0.02);
    gain.gain.setValueAtTime(0.12, startTime + dur * 0.7);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur);
    
    osc.stop(startTime + dur + 0.1);
  });
  
  // Add a subtle shimmer effect
  const shimmer = ctx.createOscillator();
  const shimmerGain = ctx.createGain();
  shimmer.type = 'sine';
  shimmer.frequency.value = 2000;
  shimmerGain.gain.value = 0.02;
  shimmer.connect(shimmerGain);
  shimmerGain.connect(ctx.destination);
  shimmer.start();
  shimmerGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
  setTimeout(() => shimmer.stop(), 900);
}

// Play a "try again" sound (descending, sympathetic)
export function playLoseSound(muted = false) {
  if (muted) return;
  const ctx = ensureCtx();
  
  const notes = [
    { freq: 400, time: 0, dur: 0.2 },
    { freq: 350, time: 0.15, dur: 0.2 },
    { freq: 300, time: 0.3, dur: 0.3 },
  ];
  
  notes.forEach(({ freq, time, dur }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.value = 0.08;
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    const startTime = ctx.currentTime + time;
    osc.start(startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur);
    osc.stop(startTime + dur + 0.1);
  });
}
