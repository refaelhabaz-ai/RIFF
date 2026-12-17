import json,re,html
ex=json.load(open('data/exams.json'))
cards=[]
def strip(t): return re.sub('<[^>]+>','',t)
seen=set()
for e in ex:
    for q in e['questions']:
        stem=' '.join(q['stem']).strip()
        if q['kind']=='mc':
            if len(stem)>230: continue
            ans=[o[1] for o in q['opts'] if o[0] in q['correct']]
            back=' / '.join(ans)
        elif q['acc']:
            if len(stem)>230: continue
            back=q['acc'][0]
        else: continue
        key=re.sub(r'\W','',stem)[:60]+back
        if key in seen: continue
        seen.add(key)
        expl=' '.join(strip(x) for x in q['expl'])
        expl=re.sub(r'^\s*(הסבר|תשובה)\s*:\s*','',expl)
        front=stem
        if q['kind']=='mc': front=stem+'\n'+'  ·  '.join(o[1] for o in q['opts'])
        cards.append({'id':'q:'+q['id'],'topic':q['topic'],'f':front,'b':back,'x':expl[:600],'src':q['src'],'qid':q['id']})
def clean(t):
    t=re.sub(r'<ref.*?</ref>|<ref[^>]*/>','',t)
    for _ in range(3): t=re.sub(r'\{\{[^{}]*\}\}','',t)
    t=re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]',r'\1',t)
    t=re.sub(r'\[https?://\S+ ([^\]]*)\]',r'\1',t)
    t=re.sub(r"'''?",'',t); t=re.sub('<[^>]+>','',t)
    return re.sub(r'\s+',' ',html.unescape(t)).strip(' :;')
for fn,lab in [('data/wikt_nivim.json','ויקימילון – קטגוריה: ניבים'),('data/wikt_pitgamim.json','ויקימילון – קטגוריה: פתגמים')]:
    for w in json.load(open(fn)):
        d=[clean(x) for x in w['defs']]; d=[x for x in d if len(x)>3]
        if not d or len(d[0])>300: continue
        cards.append({'id':'w:'+w['t'],'topic':'ניבים וביטויים','f':w['t'],'b':d[0],'x':(d[1] if len(d)>1 and len(d[1])<300 else ''),'src':lab,'url':w['url']})
for a in json.load(open('data/acad161.json')):
    if not a['en']: continue
    he=' / '.join(a['he']); en=', '.join(a['en'])
    cards.append({'id':'a:'+a['he'][0],'topic':'אוצר מילים','f':f'מהי המילה העברית שקבעה האקדמיה ל־{en}?','b':he,'x':' · '.join(x for x in [a['def'],a['field']] if x)[:300],'src':'האקדמיה ללשון העברית · מונחים יחידים [כללי] · '+a['year'],'url':a['url']})
json.dump(cards,open('data/cards.json','w'),ensure_ascii=False)
from collections import Counter
print(len(cards),Counter(c['topic'] for c in cards),Counter(c['id'][:2] for c in cards))
