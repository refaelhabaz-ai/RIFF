import json,re,sys,os,difflib,unicodedata
sys.path.insert(0,os.path.dirname(__file__))
from segment import segment,QRE
EX={ # id: (year, stage, level, Sfile, Qfile)
 'g86h':('תשפ"ו','גמר','חטיבה','02','01'),'g86t':('תשפ"ו','גמר','תיכון','04','03'),
 'a86h':('תשפ"ו',"שלב א'",'חטיבה','06','05'),'a86t':('תשפ"ו',"שלב א'",'תיכון','08','07'),
 'g85h':('תשפ"ה','גמר','חטיבה','10','09'),'g85t':('תשפ"ה','גמר','תיכון','12','11'),
 'a85h':('תשפ"ה',"שלב א'",'חטיבה','14','13'),'a85t':('תשפ"ה',"שלב א'",'תיכון','16','15'),
 'g84h':('תשפ"ד','גמר','חטיבה','18','17'),'g84t':('תשפ"ד','גמר','תיכון','20','19'),
 'a84h':('תשפ"ד',"שלב א'",'חטיבה','22','21'),'a84t':('תשפ"ד',"שלב א'",'תיכון','24','23'),
 'g83h':('תשפ"ג','גמר','חטיבה','26','25'),'g83t':('תשפ"ג','גמר','תיכון','28','27'),
 'a83h':('תשפ"ג',"שלב א'",'חטיבה','30','29'),'a83t':('תשפ"ג',"שלב א'",'תיכון','32','31'),
 'g82h':('תשפ"ב','גמר','חטיבה','34','33'),'g82t':('תשפ"ב','גמר','תיכון','36','35'),
 'a82h':('תשפ"ב',"שלב א'",'חטיבה','38','37'),'a82t':('תשפ"ב',"שלב א'",'תיכון','40','39'),
 'smp':('',"שאלות לדוגמה","שלב א'",'42','41'),
}
MK=re.compile('[⟦⟪⟨⟧⟫⟩]')
def plain(t): return MK.sub('',t)
def norm(t):
    t=plain(t); t=''.join(c for c in unicodedata.normalize('NFD',t) if not unicodedata.combining(c))
    return re.sub(r'\s+',' ',t).strip()
OPTSPLIT=re.compile(r'(?:(?<=^)|(?<=\s))([⟦⟪⟨]*)([א-ו])\s?[.)](?=\s|[⟧⟫⟩⟦⟪⟨]|[\u05d0-\u05ea])')
def split_opts(t):
    ms=list(OPTSPLIT.finditer(t))
    if not ms or ms[0].start()!=0: return None
    out=[]
    for i,m in enumerate(ms):
        end=ms[i+1].start() if i+1<len(ms) else len(t)
        out.append((m.group(2), m.group(1)+t[m.end():end].strip()))
    # letters must be consecutive starting from first
    ls=[o[0] for o in out]
    return out
def marked(t):
    s=t.strip(); p=plain(s).strip()
    if not p: return False
    # fraction of chars inside markers
    depth=0;inside=0;tot=0
    for ch in s:
        if ch in '⟦⟪⟨': depth+=1; continue
        if ch in '⟧⟫⟩': depth=max(0,depth-1); continue
        if ch.strip():
            tot+=1; inside+= depth>0
    return tot>0 and inside/tot>0.7
EXPL=re.compile(r'^[⟦⟪⟨]*\s*(הסבר|הסברים|תשובה|תשובות|פתרון|הערה|הסבר נוסף|פירוש|תשובה אפשרית|תשובות אפשריות)\s*[⟧⟫⟩]*\s*:')
def parse_q(q):
    lines=[l['t'] for l in q['lines']]
    lines[0]=QRE.match(lines[0]).group(2)
    stem=[];opts=[];expl=[];mode='stem';expected='א'
    for t in lines:
        if mode!='expl' and EXPL.match(t): mode='expl'
        if mode=='expl': expl.append(t); continue
        so=split_opts(t)
        if so and so[0][0]==expected:
            ok=True
            for l,_ in so:
                if l!=expected: ok=False;break
                expected=chr(ord(expected)+1)
            if ok:
                opts+= [list(x) for x in so]; mode='opts'; continue
        if mode=='opts' and opts:
            opts[-1][1]+=' '+t
        else: stem.append(t)
    return stem,opts,expl
def red_spans(lines):
    out=[]
    for t in lines:
        out+=re.findall(r'⟦([^⟧]+)⟧',t)
    return [x.strip() for x in out if x.strip()]
def build(eid):
    yr,stg,lvl,sf,qf=EX[eid]
    S=json.load(open(f'ext/{sf}.json')); Q=json.load(open(f'ext/{qf}.json')) if os.path.exists(f'ext/{qf}.json') else None
    sq=segment(S); qq=segment(Q) if Q else []
    res=[]
    for i,s in enumerate(sq):
        stem,opts,expl=parse_q(s)
        # find matching Q-only question
        best=None;bs=0
        key=norm(' '.join(l['t'] for l in s['lines'][:2]))
        for c in qq:
            if c['n']!=s['n']: continue
            r=difflib.SequenceMatcher(None,key,norm(' '.join(l['t'] for l in c['lines'][:2]))).ratio()
            if r>bs: bs=r;best=c
        rec={'id':f"{eid}-{i+1}",'exam':eid,'n':s['n'],'sec':s['sec'],'stem':stem,'opts':opts,'expl':expl,'qmatch':round(bs,2)}
        if best and bs>0.5:
            qs,qo,qe=parse_q(best)
            rec['qstem']=qs; rec['qopts']=qo; rec['qextra']=qe
            rec['qloc']=[(l['p'],l['y']) for l in best['lines']]
            rec['qn_index']=qq.index(best)
        rec['sloc']=[(l['p'],l['y']) for l in s['lines']]
        corr=[o[0] for o in opts if marked(o[1])]
        rec['correct']=corr
        rec['red']=red_spans(stem)
        res.append(rec)
    return res,qq
if __name__=='__main__':
    allr={}
    for eid in (sys.argv[1:] or EX):
        r,_=build(eid); allr[eid]=r
    json.dump(allr,open('parsed.json','w'),ensure_ascii=False,indent=0)
