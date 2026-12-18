import json,base64,re
B='/tmp/claude-0/s/587345898023/scratchpad/'
ex=json.load(open(B+'data/exams.json'))
OVR={'a86h-6':'ניבים וביטויים','a86t-6':'ניבים וביטויים','a86h-13':'רובדי הלשון','a86t-13':'רובדי הלשון','a82h-2':'צירופים','a82t-2':'צירופים'}
for e in ex:
    for q in e['questions']:
        if q['id'] in OVR: q['topic']=OVR[q['id']]
        if q['id'] in ('g85t-18','g85t-22','a84h-11','g86t-21'): q['acc']=[]
json.dump(ex,open(B+'data/exams.json','w'),ensure_ascii=False)
cards=json.load(open(B+'data/cards.json'))
for c in cards:
    if c.get('qid') in OVR: c['topic']=OVR[c['qid']]
import copy,io
from PIL import Image
imgs=json.load(open(B+'data/imgs.json'))
# keep images only where the text alone can't carry the question (q['visual']):
# the question crop, or the solution crop when there is no question crop (solution-only exams)
ex=copy.deepcopy(ex)
for e in ex:
    for q in e['questions']:
        if not q.get('visual'): q.pop('qimg',None); q.pop('simg',None)
        elif q.get('qimg'): q.pop('simg',None)
used={q.get('qimg') for e in ex for q in e['questions']}|{q.get('simg') for e in ex for q in e['questions']}
def shrink(v):
    im=Image.open(io.BytesIO(base64.b64decode(v.split(',',1)[1])))
    im=im.resize((round(im.width*.9),round(im.height*.9)),Image.LANCZOS)
    b=io.BytesIO();im.save(b,'WEBP',quality=32,method=6)
    return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
imgs={k:shrink(v) for k,v in imgs.items() if k in used}
print('images',len(imgs))
def js(o): return json.dumps(o,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
t=open(B+'app/template.html').read()
f=lambda n: base64.b64encode(open(B+'fonts/'+n,'rb').read()).decode()
t=t.replace('__FONT_HAND__',f('AmaticSC-Bold.woff2')).replace('__FONT_BODY__',f('Assistantwght.woff2')).replace('__FONT_TEXT__',f('FrankRuhlLibrewght.woff2'))
t=t.replace('__EXAMS__',js(ex)).replace('__CARDS__',js(cards)).replace('__STUDY__',js(json.load(open(B+'data/study.json')))).replace('__IMGS__',js(imgs))
open('/home/user/RIFF/olympiad.html','w').write(t)
print('MB',len(t.encode())/1e6)
