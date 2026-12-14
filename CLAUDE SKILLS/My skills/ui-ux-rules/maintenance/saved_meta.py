import sys; sys.stdout.reconfigure(encoding="utf-8")
import json, glob, os, sys, collections
ig = sys.argv[1]; codes = json.load(open(os.path.join(ig, "codes.json")))
posts = []
for c in codes:
    f = glob.glob(os.path.join(ig, "media", c["sc"], "*.info.json"))
    if not f: posts.append({"sc": c["sc"], "kind": c["kind"], "missing": True}); continue
    j = json.load(open(f[0], encoding="utf-8"))
    d = j.get("upload_date") or ""
    posts.append({"sc": c["sc"], "kind": c["kind"], "owner": j.get("channel") or j.get("uploader_id") or j.get("uploader"),
                  "type": j.get("_type", "?"), "video": bool(glob.glob(os.path.join(ig, "media", c["sc"], "*.mp4"))),
                  "date": f"{d[:4]}-{d[4:6]}-{d[6:]}" if d else "", "duration": j.get("duration"),
                  "caption": j.get("description") or "", "entries": len(j.get("entries") or [])})
json.dump(posts, open(os.path.join(ig, "posts.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(collections.Counter(p.get("owner") for p in posts))
print("total dur s", round(sum(p.get("duration") or 0 for p in posts)))
for p in posts: print(p["sc"], p.get("owner"), p.get("date"), p.get("duration"), repr((p.get("caption") or "")[:70]))
