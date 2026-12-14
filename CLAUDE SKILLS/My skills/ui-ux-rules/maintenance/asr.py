import sys, glob, os, subprocess, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel("base", device="cpu", compute_type="int8")
for f in sorted(glob.glob(os.path.join(sys.argv[1], "*", "*.mp4"))):
    out = os.path.join(os.path.dirname(f), "transcript.txt")
    if os.path.exists(out): continue
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-vn", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True)
    if r.returncode != 0 or not r.stdout:
        open(out, "w", encoding="utf-8").write("(no audio track)"); print("noaudio", os.path.basename(os.path.dirname(f)), flush=True); continue
    segs, info = m.transcribe(np.frombuffer(r.stdout, np.float32), language="en", vad_filter=True)
    text = " ".join(s.text.strip() for s in segs) or "(no speech)"
    open(out, "w", encoding="utf-8").write(text)
    print("ok", os.path.basename(os.path.dirname(f)), len(text), flush=True)
