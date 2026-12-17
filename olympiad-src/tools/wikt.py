import json,urllib.request,urllib.parse,time,re,sys
UA={'User-Agent':'olympiad-study-app/1.0 (educational offline flashcards)'}
def api(params):
    params['format']='json'
    u='https://he.wiktionary.org/w/api.php?'+urllib.parse.urlencode(params)
    for t in range(4):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60))
        except Exception as e: time.sleep(5*(t+1))
cat=sys.argv[1]; maxn=int(sys.argv[2]); out=[]; cont={}
while len(out)<maxn:
    p={'action':'query','generator':'categorymembers','gcmtitle':'קטגוריה:'+cat,'gcmlimit':'50','gcmnamespace':'0','prop':'revisions','rvprop':'content','rvslots':'main'}
    p.update(cont); d=api(p)
    if not d: print('fail'); break
    if 'warnings' in d or 'error' in d: print(d.get('warnings'),d.get('error'))
    for pg in d.get('query',{}).get('pages',{}).values():
        try: txt=pg['revisions'][0]['slots']['main']['*']
        except: continue
        defs=[l[1:].strip() for l in txt.split('\n') if re.match(r'^#[^:*#]',l)]
        if defs: out.append({'t':pg['title'],'defs':defs[:2],'url':'https://he.wiktionary.org/wiki/'+urllib.parse.quote(pg['title'].replace(' ','_'))})
    if 'continue' in d: cont={k:v for k,v in d['continue'].items()}; print(len(out),cont)
    else: break
    time.sleep(1.5)
json.dump(out,open(sys.argv[3],'w'),ensure_ascii=False,indent=0); print(len(out))
