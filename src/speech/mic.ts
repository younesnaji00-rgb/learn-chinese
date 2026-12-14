// Microphone capture to a Float32 buffer (for tone analysis and the offline recognizer).
export interface Recording { samples: Float32Array; sampleRate: number }

export class MicRecorder {
  private ctx?: AudioContext;
  private stream?: MediaStream;
  private node?: ScriptProcessorNode;
  private chunks: Float32Array[] = [];
  onLevel?: (rms: number) => void;

  async start() {
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
    this.ctx = new AudioContext();
    await this.ctx.resume();
    const src = this.ctx.createMediaStreamSource(this.stream);
    // ScriptProcessor is deprecated but universally supported on Android WebViews/Chrome; fine for short clips.
    this.node = this.ctx.createScriptProcessor(4096, 1, 1);
    this.chunks = [];
    this.node.onaudioprocess = (e) => {
      const d = new Float32Array(e.inputBuffer.getChannelData(0));
      this.chunks.push(d);
      if (this.onLevel) { let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] * d[i]; this.onLevel(Math.sqrt(s / (d.length / 4))); }
    };
    src.connect(this.node);
    this.node.connect(this.ctx.destination);
  }

  async stop(): Promise<Recording> {
    const sampleRate = this.ctx?.sampleRate ?? 48000;
    this.node?.disconnect();
    this.stream?.getTracks().forEach((t) => t.stop());
    await this.ctx?.close().catch(() => {});
    const n = this.chunks.reduce((a, c) => a + c.length, 0);
    const out = new Float32Array(n);
    let p = 0;
    for (const c of this.chunks) { out.set(c, p); p += c.length; }
    this.chunks = [];
    return { samples: trimSilence(out, sampleRate), sampleRate };
  }
}

/** Downsample to 16 kHz: plenty for pitch, and 3x faster to analyse. */
export function downsample(rec: Recording, target = 16000): Recording {
  if (rec.sampleRate <= target) return rec;
  const ratio = rec.sampleRate / target, n = Math.floor(rec.samples.length / ratio), out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = Math.floor(i * ratio), b = Math.min(rec.samples.length, Math.floor((i + 1) * ratio));
    let s = 0; for (let j = a; j < b; j++) s += rec.samples[j];
    out[i] = s / Math.max(1, b - a);
  }
  return { samples: out, sampleRate: target };
}

function trimSilence(x: Float32Array, sr: number): Float32Array {
  const win = Math.floor(sr * 0.02);
  let peak = 0; for (let i = 0; i < x.length; i++) peak = Math.max(peak, Math.abs(x[i]));
  const thr = Math.max(0.008, peak * 0.05);
  const loud = (i: number) => { let s = 0; for (let j = i; j < Math.min(x.length, i + win); j++) s = Math.max(s, Math.abs(x[j])); return s > thr; };
  let a = 0; while (a < x.length && !loud(a)) a += win;
  let b = x.length - win; while (b > a && !loud(b)) b -= win;
  return x.subarray(Math.max(0, a - win * 3), Math.min(x.length, b + win * 4));
}
