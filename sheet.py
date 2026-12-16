import sys,os
from PIL import Image
out=sys.argv[1]; ns=sys.argv[2:]
W=Image.new('RGB',(2000,625*((len(ns)+1)//2)))
for i,n in enumerate(ns):
    if os.path.exists(f's_{n}.png'): W.paste(Image.open(f's_{n}.png').convert('RGB').resize((1000,625)),(i%2*1000,i//2*625))
W.save(out)
