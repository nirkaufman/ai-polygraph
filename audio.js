// Voice telemetry: pitch (F0) from the microphone with the Web Audio API.
// 100% on-device DSP: no network, no external service.

const MIN_HZ = 70;          // human speaking voice range
const MAX_HZ = 350;
const SILENCE_RMS = 0.01;   // quieter than this = nobody is talking
const ANALYSE_EVERY_MS = 50; // ~20 Hz on setInterval, so the maths can't starve other timers

// Autocorrelation: slide the wave over a copy of itself. The first shift where they match
// well is one vibration of the vocal cords, so pitch = sampleRate / shift.
export function estimatePitch(samples, sampleRate) {
  let energy = 0;
  for (const s of samples) energy += s * s;
  if (Math.sqrt(energy / samples.length) < SILENCE_RMS) return 0;

  const minLag = Math.floor(sampleRate / MAX_HZ);
  const maxLag = Math.ceil(sampleRate / MIN_HZ);
  const similarity = new Float32Array(maxLag + 2);
  let best = 0;
  for (let lag = minLag; lag <= maxLag + 1; lag++) {
    let sum = 0, norm = 0;
    for (let i = 0; i + lag < samples.length; i++) {
      sum += samples[i] * samples[i + lag];
      norm += samples[i] * samples[i] + samples[i + lag] * samples[i + lag];
    }
    similarity[lag] = norm ? (2 * sum) / norm : 0; // 1 = perfect match
    best = Math.max(best, similarity[lag]);
  }
  if (best < 0.6) return 0; // noise, not a voice

  // The FIRST strong peak, not the highest: two periods also match, and that's an octave error.
  for (let lag = minLag + 1; lag <= maxLag; lag++) {
    const s = similarity[lag];
    if (s >= 0.9 * best && s >= similarity[lag - 1] && s >= similarity[lag + 1]) {
      return sampleRate / lag;
    }
  }
  return 0;
}

export class AudioTelemetry {
  constructor() {
    this.pitch = 0;
    this.resetWindow();
  }

  async init() {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
    this.ctx = new AudioContext();
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 2048; // ~43 ms at 48 kHz: at least 3 periods of the lowest voice
    this.ctx.createMediaStreamSource(stream).connect(this.analyser);

    // Speech only needs half the sample rate: average sample pairs (a cheap low-pass) and halve the work.
    const raw = new Float32Array(this.analyser.fftSize);
    const half = new Float32Array(raw.length / 2);
    setInterval(() => {
      this.analyser.getFloatTimeDomainData(raw);
      for (let i = 0; i < half.length; i++) half[i] = (raw[2 * i] + raw[2 * i + 1]) / 2;
      this.update(estimatePitch(half, this.ctx.sampleRate / 2));
    }, ANALYSE_EVERY_MS);
  }

  update(pitch) {
    this.pitch = pitch;
    if (!pitch) return;
    this.voiced.push(pitch);
    this.firstVoice ??= performance.now();
  }

  // Everything since the last resetWindow(): one calibration, or one answer.
  getSnapshot() {
    const n = this.voiced.length;
    const mean = n ? this.voiced.reduce((a, b) => a + b, 0) / n : 0;
    const jitter = n > 1 ? Math.sqrt(this.voiced.reduce((a, p) => a + (p - mean) ** 2, 0) / n) : 0;
    return { pitch: mean, jitter, firstVoice: this.firstVoice };
  }

  resetWindow() {
    this.voiced = [];
    this.firstVoice = null;
  }
}
