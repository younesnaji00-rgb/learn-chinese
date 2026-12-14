# usage: bundle.py <ig dir> <batch size>  -> ig/batches/batch_NN.md (caption + transcript + sheet path per post)
import json, os, sys, re
ig, n = sys.argv[1], int(sys.argv[2])
posts = json.load(open(os.path.join(ig, "posts.json"), encoding="utf-8"))
os.makedirs(os.path.join(ig, "batches"), exist_ok=True)
strip = lambda c: re.sub(r"(#\w+\s*)+", "", c).strip()
for b in range(0, len(posts), n):
    out = []
    for p in posts[b:b + n]:
        d = os.path.join(ig, "media", p["sc"])
        t = os.path.join(d, "transcript.txt")
        tr = open(t, encoding="utf-8").read().strip() if os.path.exists(t) else "(no transcript: image carousel)"
        sheet = os.path.join(d, "sheet.png").replace("/", "\\")
        out.append(f"## {p['sc']}\nURL: https://www.instagram.com/p/{p['sc']}/\nDate: {p['date'][:10]} | Type: {p['type']}\n"
                   f"Sheet: {sheet if os.path.exists(os.path.join(d,'sheet.png')) else '(missing)'}\n\n"
                   f"Caption:\n{strip(p['caption'])}\n\nTranscript:\n{tr}\n")
    path = os.path.join(ig, "batches", f"batch_{b // n + 1:02d}.md")
    open(path, "w", encoding="utf-8").write("\n---\n\n".join(out)); print(path, len(out))
