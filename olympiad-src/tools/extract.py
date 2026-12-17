import pdfplumber,sys,unicodedata,json
def is_mark(ch): return unicodedata.category(ch) in ('Mn','Me')
def isltr(ch):
    b=unicodedata.bidirectional(ch); return b in ('L','EN','AN')
def isrtl(ch): return unicodedata.bidirectional(ch) in ('R','AL')
MIR={'(':')',')':'(','[':']',']':'[','<':'>','>':'<','{':'}','}':'{'}
def style(c):
    f='b' if ('Bold' in c['fontname'] or 'bold' in c['fontname'].lower()) else ''
    col=c.get('non_stroking_color')
    if isinstance(col,(list,tuple)) and len(col)==3:
        r,g,b=col
        if r>0.55 and g<0.45 and b<0.45: f+='r'
        elif b>0.55 and r<0.3: f+='u'
    return f
def red(c):
    col=c.get('non_stroking_color')
    if not col: return False
    if isinstance(col,(int,float)): return False
    col=tuple(col)
    if len(col)==3: r,g,b=col; return r>0.55 and g<0.45 and b<0.45
    if len(col)==4: C,M,Y,K=col; return M>0.5 and Y>0.3 and C<0.3 and K<0.5
    return False
def logical(seq):
    # seq: list of (text,red) in visual R->L order. reverse LTR runs.
    out=[];i=0;n=len(seq)
    while i<n:
        t=seq[i][0][0]
        if isltr(t):
            j=i
            # extend run: LTR chars or neutral chars between LTR chars
            k=i
            while k<n:
                c=seq[k][0][0]
                if isltr(c): j=k; k+=1
                elif isrtl(c): break
                else: k+=1
            run=seq[i:j+1][::-1]
            out+=run; i=j+1
        else:
            ch=seq[i][0]
            out.append((ch,seq[i][1])); i+=1
    return out
def page_lines(p):
    chars=[c for c in p.chars]
    heb=[c for c in chars if c['text'] and '\u05d0'<=c['text'][0]<='\u05ea']
    def lost(c):
        if c['text']!=' ': return False
        if c['x1']-c['x0']<0.2: return True
        cx=(c['x0']+c['x1'])/2
        return any(abs(h['bottom']-c['bottom'])<3 and h['x0']+0.4<cx<h['x1']-0.4 for h in heb)
    chars=[c for c in chars if not lost(c)]
    base=[c for c in chars if not is_mark(c['text'][:1] or ' ')]
    marks=[c for c in chars if c['text'] and is_mark(c['text'][0])]
    # line grouping by bottom
    base.sort(key=lambda c:c['bottom'])
    lines=[]
    for c in base:
        if lines and abs(c['bottom']-lines[-1]['b'])<4 :
            lines[-1]['cs'].append(c)
        else: lines.append({'b':c['bottom'],'cs':[c]})
    for m in marks:
        cx=(m['x0']+m['x1'])/2; best=None;bd=1e9
        for L in lines:
            if L['b']-18<= (m['top']+m['bottom'])/2 <=L['b']+8:
                for c in L['cs']:
                    if isrtl(c['text'][0]):
                        d=abs(cx-(c['x0']+c['x1'])/2)
                        if d<bd: bd=d;best=c
        if best is not None: best.setdefault('marks',[]).append(m['text'])
    res=[]
    for L in lines:
        cs=sorted(L['cs'],key=lambda c:-(c['x0']+c['x1'])/2)
        seq=[];prev=None
        for c in cs:
            if c['text'].strip()=='' :
                if seq and seq[-1][0]!=' ': seq.append((' ',False))
                prev=c; continue
            if prev is not None and prev['text'].strip()!='' and prev['x0']-c['x1']>c['size']*0.22 and seq and seq[-1][0]!=' ':
                seq.append((' ',False))
            t=c['text']+''.join(sorted(c.get('marks',[]),key=lambda x:unicodedata.combining(x[0])))
            seq.append((t,style(c))); prev=c
        seq=logical(seq)
        OPEN={'r':'⟦','b':'⟪','u':'⟨'};CLOSE={'r':'⟧','b':'⟫','u':'⟩'}
        s='';cur=''
        for t,st in seq:
            if t.strip()=='' : s+=t; continue
            st=''.join(k for k in 'rbu' if k in (st or ''))
            if st!=cur:
                s=s.rstrip(' ')+''.join(CLOSE[k] for k in cur[::-1])+(' ' if s.endswith(' ') else '')+''.join(OPEN[k] for k in st); cur=st
            s+=t
        s=s.rstrip()+''.join(CLOSE[k] for k in cur[::-1])
        s=unicodedata.normalize('NFC',s).replace('\uf0b7','•').replace('\uf0a7','•').strip()
        s=s.replace('⟧ ⟦',' ').replace('⟫ ⟪',' ')
        x0=min(c['x0'] for c in cs); x1=max(c['x1'] for c in cs)
        if s: res.append({'y':round(min(c['top'] for c in cs),1),'yb':round(L['b'],1),'x0':round(x0),'x1':round(x1),'t':s,'sz':round(max(c['size'] for c in cs))})
    return res
pdf=pdfplumber.open(sys.argv[1]); out=[]
for i,p in enumerate(pdf.pages):
    figs=[{'x0':round(im['x0']),'y0':round(im['top']),'x1':round(im['x1']),'y1':round(im['bottom'])} for im in p.images]
    nr=len(p.rects); ncv=len(p.curves)+len(p.lines)
    out.append({'page':i+1,'w':p.width,'h':p.height,'lines':page_lines(p),'images':figs,'rects':nr,'curves':ncv})
json.dump(out,open(sys.argv[2],'w'),ensure_ascii=False)
