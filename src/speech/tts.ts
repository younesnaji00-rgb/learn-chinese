// Audio playback: device text-to-speech for words, recorded MP3s for example sentences when online.
let voice: SpeechSynthesisVoice | null = null;
let voicesReady: Promise<void> | null = null;

function loadVoices(): Promise<void> {
  if (!('speechSynthesis' in globalThis)) return Promise.resolve();
  voicesReady ??= new Promise((resolve) => {
    const pick = () => {
      const vs = speechSynthesis.getVoices();
      const zh = vs.filter((v) => /^zh[-_](CN|Hans)/i.test(v.lang) || /cmn|Mandarin/i.test(v.name));
      voice = zh.find((v) => /Google|Xiaomi|Xiao|Ting/i.test(v.name)) ?? zh[0] ?? vs.find((v) => /^zh/i.test(v.lang)) ?? null;
      if (vs.length) resolve();
    };
    pick();
    speechSynthesis.addEventListener?.('voiceschanged', pick);
    setTimeout(resolve, 1500);
  });
  return voicesReady;
}

export async function hasChineseVoice(): Promise<boolean> { await loadVoices(); return !!voice; }

export async function speak(text: string, rate = 0.85, pitch = 1): Promise<void> {
  if (!('speechSynthesis' in globalThis)) return;
  await loadVoices();
  speechSynthesis.cancel();
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-CN';
    if (voice) u.voice = voice;
    u.rate = rate;
    u.pitch = pitch;
    // some engines never fire onend: give up after a generous per-character time
    const guard = setTimeout(resolve, 2500 + (text.length * 450) / rate);
    u.onend = () => { clearTimeout(guard); resolve(); };
    u.onerror = () => { clearTimeout(guard); resolve(); };
    speechSynthesis.speak(u);
  });
}

const SENTENCE_AUDIO_BASE = 'https://raw.githubusercontent.com/no7z/hsk-sentences-audio/main/dist/';
let current: HTMLAudioElement | null = null;

/** Play a recorded sentence (studio voice). Falls back to TTS when offline or the file fails. */
export async function playSentence(zh: string, path?: string, slow = false): Promise<void> {
  current?.pause();
  if (path && navigator.onLine) {
    const file = slow ? path.replace(/\.mp3$/, '_slow.mp3') : path;
    const a = new Audio(SENTENCE_AUDIO_BASE + file);
    current = a;
    try {
      await a.play();
      await new Promise<void>((r) => { a.onended = () => r(); a.onerror = () => r(); });
      return;
    } catch { /* fall through to TTS */ }
  }
  await speak(zh, slow ? 0.6 : 0.85);
}

let dialogueRun = 0;
/** Read a dialogue line by line; "男：/女：" speakers get a lower/higher pitch. Returns when done or stopped. */
export async function speakDialogue(lines: string[], rate = 0.85, onLine?: (i: number) => void): Promise<void> {
  const run = ++dialogueRun;
  for (let i = 0; i < lines.length; i++) {
    if (run !== dialogueRun) return;
    onLine?.(i);
    const m = /^([男女])[：:]\s*(.*)$/.exec(lines[i]);
    await speak(m ? m[2] : lines[i], rate, m ? (m[1] === '男' ? 0.8 : 1.25) : 1);
    if (run !== dialogueRun) return;
    await new Promise((r) => setTimeout(r, 350));
  }
  onLine?.(-1);
}
export function stopSpeaking() { dialogueRun++; if ('speechSynthesis' in globalThis) speechSynthesis.cancel(); }
