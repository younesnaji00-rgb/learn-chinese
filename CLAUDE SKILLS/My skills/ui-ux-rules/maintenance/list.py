import instaloader, json, sys, time
out = sys.argv[1]
L = instaloader.Instaloader(sleep=True, quiet=True)
p = instaloader.Profile.from_username(L.context, 'designmotionhq')
rows = []
for x in p.get_posts():
    rows.append({"sc": x.shortcode, "video": x.is_video, "type": x.typename,
                 "date": x.date_utc.isoformat(), "caption": x.caption or "",
                 "slides": x.mediacount if x.typename == "GraphSidecar" else 1})
    if len(rows) % 12 == 0:
        print(len(rows), flush=True)
json.dump(rows, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("total", len(rows))
