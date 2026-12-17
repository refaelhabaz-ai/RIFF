import json,re,os,sys,io,base64,unicodedata
sys.path.insert(0,os.path.dirname(__file__))
from build import EX,build,plain,norm,marked,parse_q
from segment import segment
import pypdfium2 as pdfium
from PIL import Image
SC=1.3
MK=re.compile('[⟦⟪⟨⟧⟫⟩]')
def regions(qs,pages,idx):
    q=qs[idx]; nxt=qs[idx+1] if idx+1<len(qs) else None
    first=q['lines'][0]; lastp=q['lines'][-1]['p']
    endp=nxt['lines'][0]['p'] if nxt else lastp
    if nxt and nxt['lines'][0]['y']<110 and endp>lastp: endp=endp-1
    endp=max(lastp,endp) if not nxt else max(lastp,min(endp,lastp+1))
    out=[]
    for pn in range(first['p'],endp+1):
        P=pages[pn-1]
        y0=first['y']-8 if pn==first['p'] else 40
        if nxt and pn==nxt['lines'][0]['p']: y1=nxt['lines'][0]['y']-6
        else:
            ys=[l['yb'] for l in P['lines'] if not re.fullmatch(r'\d+',plain(l['t']).strip())]+[im['y1'] for im in P['images'] if im['y1']<P['h']-60 and im['y0']>60]
            y1=(max(ys) if ys else P['h']-60)+6
        if y1-y0>15: out.append((pn,y0,y1))
    return out
DOCS={}
def crop(fid,regs,color):
    if fid not in DOCS: DOCS[fid]=pdfium.PdfDocument(f'dl/pdf/{fid}.pdf')
    ims=[]
    for pn,y0,y1 in regs:
        pg=DOCS[fid][pn-1]; im=pg.render(scale=SC).to_pil()
        im=im.convert('RGB' if color else 'L')
        ims.append(im.crop((int(30*SC),int(y0*SC),int((pg.get_width()-30)*SC),int(y1*SC))))
    W=max(i.width for i in ims); H=sum(i.height for i in ims)
    out=Image.new(ims[0].mode,(W,H),255 if not color else (255,255,255)); y=0
    for i in ims: out.paste(i,(0,y)); y+=i.height
    # trim whitespace bottom/top
    g=out.convert('L').point(lambda v:0 if v>245 else 255); bb=g.getbbox()
    if bb: out=out.crop((0,max(0,bb[1]-6),W,min(H,bb[3]+6)))
    b=io.BytesIO(); out.save(b,'WEBP',quality=38 if not color else 40,method=6)
    return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
def tohtml(t):
    t=t.replace('&','&amp;').replace('<','&lt;').replace('>','&gt;')
    t=re.sub(r'⟦([^⟧]*)⟧',r'<mark class="ans">\1</mark>',t)
    t=re.sub(r'⟪([^⟫]*)⟫',r'<b>\1</b>',t); t=re.sub(r'⟨([^⟩]*)⟩',r'<b class="blu">\1</b>',t)
    return MK.sub('',t)
def blank(t):  # remove answers from S stem
    return MK.sub('',re.sub(r'⟦[^⟧]*⟧','_____',t))
LAT=re.compile(r'[A-Za-z]')
def lost_nikud(lines): return False
imgs={}
def addimg(k,v): imgs[k]=v; return k
exams=[]
for eid,(yr,stg,lvl,sf,qf) in EX.items():
    S=json.load(open(f'ext/{sf}.json'))
    haveQ=os.path.exists(f'ext/{qf}.json') and os.path.getsize(f'dl/pdf/{qf}.pdf')>5000
    Q=json.load(open(f'ext/{qf}.json')) if haveQ else None
    recs,qq=build(eid) if haveQ else (None,[])
    if not haveQ:
        import build as B
        # build without Q
        sq=segment(S); recs=[]
        for i,s in enumerate(sq):
            st,op,ex=parse_q(s); recs.append({'id':f'{eid}-{i+1}','exam':eid,'n':s['n'],'sec':s['sec'],'stem':st,'opts':op,'expl':ex,'qmatch':0,'correct':[o[0] for o in op if marked(o[1])]})
    sq=segment(S)
    qs_out=[]
    for i,r in enumerate(recs):
        useQ='qstem' in r
        stem=[plain(x) if useQ else blank(x) for x in (r['qstem'] if useQ else r['stem'])]
        opts=r['qopts'] if useQ and len(r.get('qopts',[]))==len(r['opts']) else r['opts']
        opts=[[l,MK.sub('',t).strip()] for l,t in opts]
        kind='mc' if r['opts'] and r['correct'] else 'open'
        if kind=='open':
            if useQ: extra=[f'{l}. '+plain(t) for l,t in r['qopts']]
            else: extra=[f'{l}. '+MK.sub('',re.sub(r'⟪[^⟫]*⟫','_____',re.sub(r'⟦[^⟧]*⟧','_____',t))) for l,t in r['opts']]
            stem=stem+extra; opts=[]
        if not ''.join(stem).strip():
            stem=[MK.sub('',re.sub(r'⟪[^⟫]*⟫','_____',re.sub(r'⟦[^⟧]*⟧','_____',l['t']))) for l in (qq[r['qn_index']]['lines'] if useQ else sq[i]['lines'])]
            stem[0]=re.sub(r'^\s*\d{1,2}\s?\.\s*','',stem[0])
        sreg=regions(sq,S,i)
        regQ=regions(qq,Q,r['qn_index']) if useQ else None
        txt=' '.join(stem)+' '.join(o[1] for o in opts)
        visual=False
        for (pn,y0,y1) in (regQ or sreg):
            P=(Q if useQ else S)[pn-1]
            if any(im['y0']<y1 and im['y1']>y0 and im['y1']<P['h']-60 for im in P['images']): visual=True
            if P['rects']>4: visual=True
        if LAT.search(txt): visual=True
        qimg=addimg(r['id']+'q',crop(qf,regQ,False)) if useQ else None
        simg=addimg(r['id']+'s',crop(sf,sreg,True)) if (kind=='open' or visual or not useQ) else None
        sol=[tohtml(l['t']) for l in sq[i]['lines']]
        sol[0]=re.sub(r'^\s*(<[^>]+>)*\d{1,2}\s?\.\s*','',sol[0])
        expl=[tohtml(x) for x in r['expl']]
        # auto-accept answers for short open questions
        acc=[]
        if kind=='open':
            reds=[MK.sub('',x).strip() for x in re.findall(r'⟦([^⟧]+)⟧',' '.join(l['t'] for l in sq[i]['lines']))]
            ans=[re.split(r'[.;(]',MK.sub('',re.sub(r'^.*?:','',x)).strip())[0].strip(' .') for x in r['expl'] if re.match(r'^[⟦⟪⟨]*\s*תשובה\s*[⟧⟫⟩]*\s*:',x)]
            if len(reds)==1 and len(reds[0].split())<=4: acc=[reds[0]]
            elif not reds and len(ans)==1 and 0<len(ans[0].split())<=5: acc=[a.strip() for a in re.split(r'[/,]| או ',ans[0]) if a.strip()]
        sec=MK.sub('',r['sec']).rstrip('*')
        qs_out.append({'id':r['id'],'n':r['n'],'sec':sec,'stem':stem,'opts':opts,'correct':r['correct'] if kind=='mc' else [],
            'kind':kind,'expl':expl,'sol':sol,'acc':acc,'qimg':qimg,'simg':simg,'visual':visual,
            'src':f'{stg} {yr} · {lvl} · {("חימום · " if "חימום" in sec else "")}שאלה {r["n"]}'.replace('  ',' ')})
    title=f'{stg} {yr} – {lvl}' if eid!='smp' else "מקבץ שאלות לדוגמה – שלב א'"
    exams.append({'id':eid,'title':title,'year':yr,'stage':stg,'level':lvl,'hasQ':haveQ,'questions':qs_out})
    print(eid,len(qs_out),sum(q['kind']=='mc' for q in qs_out),'Q' if haveQ else 'S-only',file=sys.stderr)
json.dump(exams,open('data/exams.json','w'),ensure_ascii=False)
json.dump(imgs,open('data/imgs.json','w'))
print('imgs MB',sum(len(v) for v in imgs.values())/1e6,file=sys.stderr)
