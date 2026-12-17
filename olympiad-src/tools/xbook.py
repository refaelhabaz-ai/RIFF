import json,re,sys,difflib
sys.path.insert(0,'tools')
from build import norm,plain
B=json.load(open('ext/book.json')); bq=json.load(open('bookq.json'))
SOLR=[('אוצר מילים וניבים',103,109),('חוקיות וחשיבה לשונית',110,124),('משחקי מילים',125,128),('צפנים ופענוח',129,132),('קינוחים',133,138)]
sol={}
for ch,a,b in SOLR:
    cur=None
    for p in B[a-1:b]:
        for l in p['lines']:
            t=plain(l['t']).strip()
            if t.startswith('פתרונות פרק') or t.startswith('פרק ') or re.fullmatch(r'\d+',t): continue
            m=re.match(r'^\.?(\d{1,2})\s?\.?\s+(.*)$',t)
            if m and (cur is None or int(m.group(1))==cur[1]+1):
                cur=[ch,int(m.group(1)),m.group(2)]; sol[(ch,cur[1])]=cur
            elif cur: cur[2]+=' '+t
ex=json.load(open('data/exams.json'))
keys=[(b,norm(b['key'])) for b in bq]
res=[];chmap={}
for e in ex:
    for q in e['questions']:
        k=norm(' '.join(q['stem']))[:200]
        best=None;bs=0
        for b,bk in keys:
            r=difflib.SequenceMatcher(None,k[:120],bk[:120]).ratio()
            if r>bs: bs=r;best=b
        if bs<0.6: continue
        chmap[q['id']]=best['ch']
        s=sol.get((best['ch'],best['n']))
        if not s: continue
        if q['kind']=='mc':
            ct=[o[1] for o in q['opts'] if o[0] in q['correct']][0]
            m=re.match(r'^([א-ו])\s?\.\s*(.*)',s[2])
            bt=m.group(2) if m else s[2]
            r=difflib.SequenceMatcher(None,norm(ct)[:60],norm(bt)[:len(norm(ct)[:60])]).ratio()
            res.append((q['id'],round(r,2),ct[:50],'||',s[2][:70]))
        else:
            q['_booksol']=s[2]
json.dump(chmap,open('data/chmap.json','w'),ensure_ascii=False)
json.dump({q['id']:q['_booksol'] for e in ex for q in e['questions'] if '_booksol' in q},open('data/booksol.json','w'),ensure_ascii=False)
print('matched',len(chmap),'mc-checked',len(res))
for r in res:
    if r[1]<0.75: print(*r)
