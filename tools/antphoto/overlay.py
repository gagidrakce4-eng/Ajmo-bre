import sys; sys.path.insert(0,sys.argv[1])
from polys import *
from PIL import Image, ImageDraw
im=Image.open(sys.argv[2]).convert('RGB'); d=ImageDraw.Draw(im)
for p,c in [(HEAD,'yellow'),(MESO,'cyan'),(WAIST,'magenta'),(GASTER,'lime')]: d.line(p+[p[0]],fill=c,width=3)
for p in LEGCOVER: d.line(p+[p[0]],fill='blue',width=3)
im=im.crop((200,200,1900,1150)); im.save(sys.argv[3])
