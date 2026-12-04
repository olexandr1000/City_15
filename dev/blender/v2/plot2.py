import json, sys; from PIL import Image, ImageDraw
d=json.load(open('out/vsecs2.json')); n=len(d); W=1500; H=430*((n+4)//5); im=Image.new('RGB',(W,H),(250,250,250)); g=ImageDraw.Draw(im); sc=float(sys.argv[1]) if len(sys.argv)>1 else 2.0
for k,(nm,o) in enumerate(d.items()):
  ox=40+(k%5)*295; oy=60+(k//5)*430
  g.line([(ox-20,oy),(ox+260,oy)],fill=(210,210,210)); g.line([(ox,oy-40),(ox,oy+350)],fill=(210,210,210))
  P=[(ox+u*sc, oy+h*sc) for u,h in o['G'] if -10<u<130 and -20<h<175]
  if len(P)>1: g.line(P,fill=(30,30,30),width=2)
  g.ellipse((P[0][0]-3,P[0][1]-3,P[0][0]+3,P[0][1]+3),fill=(0,140,0))
  g.text((ox+5,oy-50),nm,fill=(0,0,0))
  for t in range(0,121,20): g.text((ox+t*sc,oy-14),str(t),fill=(120,120,120))
  for t in range(0,171,20): g.text((ox-30,oy+t*sc),str(t),fill=(120,120,120))
im.save('out/vsecs2.png')
