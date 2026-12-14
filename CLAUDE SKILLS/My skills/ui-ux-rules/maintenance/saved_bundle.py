# usage: bundle_saved.py <ig dir> <batch size> -> ig/batches/batch_NN.md (owner + caption + transcript + sheet path)
import json, os, sys, re
ig, n = sys.argv[1], int(sys.argv[2])
skip = {"DdQ7QwqNLiY", "Dc8RfGzNPCN", "Dc3KFOaNfnW"}  # designmotionhq posts already in the skill
posts = [p for p in json.load(open(os.path.join(ig, "posts.json"), encoding="utf-8")) if p["sc"] not in skip]
os.makedirs(os.path.join(ig, "batches"), exist_ok=True)
for b in range(0, len(posts), n):
    out = []
    for p in posts[b:b + n]:
        d = os.path.join(ig, "media", p["sc"])
        t = os.path.join(d, "transcript.txt")
        tr = open(t, encoding="utf-8").read().strip() if os.path.exists(t) else "(no video: image carousel, slides not downloadable; caption only)"
        sheet = os.path.join(d, "sheet.png")
        out.append(f"## {p['sc']}\nURL: https://www.instagram.com/{p['kind']}/{p['sc']}/\nAccount: @{p['owner']} | Date: {p['date']}\n"
                   f"Sheet: {sheet if os.path.exists(sheet) else '(none)'}\n\nCaption:\n{p['caption'].strip()}\n\nTranscript:\n{tr}\n")
    path = os.path.join(ig, "batches", f"batch_{b // n + 1:02d}.md")
    open(path, "w", encoding="utf-8").write("\n---\n\n".join(out)); print(path, len(out))
