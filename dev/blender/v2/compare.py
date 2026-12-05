# side-by-side: before / after renders (same views) and a real standing photo for reference
import sys
from PIL import Image
a, b, out = sys.argv[1], sys.argv[2], sys.argv[3]; views = sys.argv[4].split(',')
rows = []
for pre in (a, b):
    ims = [Image.open(f'{pre}_{v}.png').convert('RGB') for v in views]; w, h = ims[0].size
    r = Image.new('RGB', (w*len(ims), h)); [r.paste(im, (i*w, 0)) for i, im in enumerate(ims)]; rows.append(r)
c = Image.new('RGB', (rows[0].width, rows[0].height*2)); c.paste(rows[0], (0, 0)); c.paste(rows[1], (0, rows[0].height)); c.save(out)
