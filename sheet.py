import json, sys
from PIL import Image
EP=sys.argv[1]; D=f'/home/claude/proj/eps/{EP}'
tl=json.load(open(f'{D}/timeline.json'))
names=[l['shot'] for l in tl['lines']]
ims=[Image.open(f'{D}/stills/{n}.jpg').resize((216,384)) for n in names]
cols=8; rows=(len(ims)+cols-1)//cols
s=Image.new('RGB',(216*cols,384*rows))
for i,im in enumerate(ims): s.paste(im,((i%cols)*216,(i//cols)*384))
s.save(f'{D}/sheet.jpg',quality=85); print(f'{D}/sheet.jpg')
