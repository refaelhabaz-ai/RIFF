import json,re,sys
sys.path.insert(0,'tools')
from segment import segment
from build import norm
B=json.load(open('ext/book.json'))
CH=[('אוצר מילים וניבים',11,28),('חוקיות וחשיבה לשונית',29,58),('משחקי מילים',59,72),('צפנים ופענוח',73,90),('קינוחים',91,102)]
out=[]
for name,a,b in CH:
    pages=[p for p in B if a<=p['page']<=b]
    for p in pages: p['lines']=[l for l in p['lines'] if not l['t'].startswith('פרק ')]
    qs=segment(pages)
    for q in qs:
        out.append({'ch':name,'n':q['n'],'key':norm(' '.join(l['t'] for l in q['lines'][:3]))[:200],'p':q['lines'][0]['p']})
json.dump(out,open('bookq.json','w'),ensure_ascii=False)
from collections import Counter
print(len(out),Counter(o['ch'] for o in out))
