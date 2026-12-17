import json,re,sys
LET='אבגדהו'
QRE=re.compile(r'^[⟦⟪⟨]*(\d{1,2})\s?\.(?!\d)\s?[⟧⟫⟩]*\s*(.*)$')
OPT=re.compile(r'(?:^|\s)[⟦⟪⟨]*([א-ו])\s?\.[⟧⟫⟩]*\s')
SEC=re.compile(r'(שאלות חימום|שאלון שלב|שאלון הגמר|^חלק |שאלות לדוגמה|שאלון גמר)')
def segment(pages,skip_first=True):
    qs=[];cur=None;sec='';last=0
    xs=sorted(l['x1'] for p in pages for l in p['lines'] if QRE.match(l['t'].strip()))
    RM=xs[int(len(xs)*0.7)] if xs else 0
    for p in pages:
        for l in p['lines']:
            t=l['t'].strip()
            if re.fullmatch(r'[⟦⟪⟨⟧⟫⟩\d\s]+',t) and l['y']>700: continue  # page num
            if p['page']==1 and not QRE.match(t): 
                if cur is None: continue
            m=QRE.match(t)
            if SEC.search(t) and not m and len(t)<40:
                sec=re.sub('[⟦⟪⟨⟧⟫⟩]','',t); cur=None; last=0; continue
            if m:
                n=int(m.group(1))
                if n==last+1 and l['x1']>=RM-12:
                    cur={'n':n,'sec':sec,'lines':[],'pages':[]}; qs.append(cur); last=n
                    cur['lines'].append({'p':p['page'],'y':l['y'],'yb':l['yb'],'t':t}); continue
            if cur is not None:
                cur['lines'].append({'p':p['page'],'y':l['y'],'yb':l['yb'],'t':t})
    return qs
if __name__=='__main__':
    d=json.load(open(sys.argv[1]))
    qs=segment(d)
    for q in qs:
        print(f"--- [{q['sec']}] Q{q['n']} p{q['lines'][0]['p']}")
        for l in q['lines'][:int(sys.argv[2]) if len(sys.argv)>2 else 99]: print('   ',l['t'][:110])
