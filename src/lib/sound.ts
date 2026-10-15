// Âm báo đúng/sai tạo bằng Web Audio API (không cần file âm thanh, không phụ thuộc thư viện).
const KEY = 'jlpt-trainer-muted';

let ctx: AudioContext | null = null;

export function isMuted(): boolean {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

export function setMuted(muted: boolean): void {
  try {
    localStorage.setItem(KEY, muted ? '1' : '0');
  } catch {
    // Bỏ qua: chỉ là tiện ích cho từng trình duyệt.
  }
}

function context(): AudioContext | null {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(c: AudioContext, freq: number, start: number, dur: number, type: OscillatorType, gain: number) {
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(gain, start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(g).connect(c.destination);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

/** Một tiếng "keng" kim loại: nốt chính cộng các hài không nguyên (kiểu chuông/ đồng xu), tắt nhanh. */
function coinPing(c: AudioContext, freq: number, start: number, gain: number) {
  const partials: [number, number, number][] = [
    [1, 1, 0.45], // [tỉ lệ tần số, biên độ, thời gian ngân (giây)]
    [2.76, 0.5, 0.25],
    [5.4, 0.25, 0.12],
  ];
  for (const [ratio, amp, dur] of partials) {
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * ratio, start);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(gain * amp, start + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(g).connect(c.destination);
    osc.start(start);
    osc.stop(start + dur + 0.05);
  }
}

/** Hai tiếng "ting" đi lên, cao và rõ: báo đúng, giúp tỉnh táo. */
export function playCorrect(): void {
  if (isMuted()) return;
  const c = context();
  if (!c) return;
  const t = c.currentTime;
  coinPing(c, 2093, t, 0.42); // C7
  coinPing(c, 2794, t + 0.1, 0.42); // F7
}

/** Hai tiếng "bụp" ngắn, gắt hơn và to hơn: báo sai. */
export function playWrong(): void {
  if (isMuted()) return;
  const c = context();
  if (!c) return;
  const t = c.currentTime;
  tone(c, 330, t, 0.13, 'sawtooth', 0.22); // E4
  tone(c, 233, t + 0.14, 0.22, 'sawtooth', 0.22); // A#3
}
