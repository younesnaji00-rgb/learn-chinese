import re, sys, json
h = open(sys.argv[1], encoding="utf-8", errors="replace").read()
print("bytes", len(h))
seen = []
for kind, sc in re.findall(r'/(?:[A-Za-z0-9_.]+/)?(p|reel|tv)/([A-Za-z0-9_-]{8,14})/', h):
    if sc not in [s for _, s in seen]: seen.append((kind, sc))
print("posts", len(seen), {k: sum(1 for x, _ in seen if x == k) for k in ("p", "reel", "tv")})
json.dump([{"sc": s, "kind": k} for k, s in seen], open(sys.argv[2], "w"), indent=1)
print(seen[:5], seen[-3:])
