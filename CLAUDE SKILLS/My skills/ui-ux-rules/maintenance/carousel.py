# usage: carousel.py <post dir>  -> sheet.png from the slide images (4 per row, 360 px wide)
import sys, glob, os
from PIL import Image
d = sys.argv[1]
imgs = sorted(glob.glob(os.path.join(d, "*.jpg")) + glob.glob(os.path.join(d, "*.webp")) + glob.glob(os.path.join(d, "*.png")))
imgs = [Image.open(p).convert("RGB") for p in imgs if os.path.basename(p) != "sheet.png"]
w = 360; ims = [i.resize((w, int(i.height * w / i.width))) for i in imgs]
cols = min(4, len(ims)); rows = (len(ims) + cols - 1) // cols; h = max(i.height for i in ims)
sheet = Image.new("RGB", (cols * (w + 4), rows * (h + 4)), "white")
for k, i in enumerate(ims): sheet.paste(i, ((k % cols) * (w + 4), (k // cols) * (h + 4)))
sheet.save(os.path.join(d, "sheet.png")); print(os.path.basename(d), len(ims), "slides", sheet.size)
