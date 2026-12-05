#!/bin/bash
# render the six-view sheet of a mesh prefix (and a patch-coloured version with "dbg")
pre=$1; tag=${2:-}
if [ "$tag" = dbg ]; then cp $pre"_dbg.bin" $pre"_col.bin"; fi
../bl/bin/python render.py $pre "wide$tag=0 1250 0:0 -40 -10,fb$tag=0 230 -200:0 15 10,bl$tag=0 30 -280:0 -5 5,bb$tag=0 -220 -240:0 -25 5,fbs$tag=0 150 -140:0 5 -5,tq$tag=-500 380 -60:0 0 0" 420 10 2>&1 | tail -1
rm -f $pre"_col.bin"
python3 -c "
from PIL import Image
v=['wide','fb','bl','bb','fbs','tq']; r=[Image.open('$pre'+'_'+x+'$tag'+'.png').convert('RGB') for x in v]
w,h=r[0].size; c=Image.new('RGB',(w*3,h*2)); [c.paste(im,((i%3)*w,(i//3)*h)) for i,im in enumerate(r)]; c.save('$pre'+'_sheet$tag.png')"
