import instaloader, sys, os, time
root, codes = sys.argv[1], sys.argv[2:]
L = instaloader.Instaloader(sleep=True, quiet=True, download_pictures=True, download_videos=True,
    download_video_thumbnails=False, download_geotags=False, download_comments=False,
    save_metadata=False, compress_json=False, post_metadata_txt_pattern="")
for sc in codes:
    d = os.path.join(root, sc)
    if os.path.isdir(d) and os.listdir(d): continue
    post = instaloader.Post.from_shortcode(L.context, sc)
    L.dirname_pattern = d
    L.download_post(post, target=sc)
    print("ok", sc, flush=True)
    time.sleep(4)
