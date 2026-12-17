import re,html,json,sys
def parse(fn,kod,label):
    s=open(fn,encoding='utf-8').read(); out=[]
    for m in re.finditer(r'data-kod-keta="(\d+)" dir="rtl">(.*?)<div class="keta_pilluah',s,re.S):
        blk=m.group(2)
        nose=re.search(r'keta_nose[^>]*>(.*?)</div>',blk); nose=html.unescape(nose.group(1)) if nose else ''
        rtl=re.search(r'<div class="rtl-dir">(.*?)</div>',blk,re.S); ltr=re.search(r'<div class="ltr-dir">(.*?)</div>',blk,re.S)
        if not rtl: continue
        heb=[html.unescape(x) for x in re.findall(r'keta_munnah-meudkan"><a[^>]*>(.*?)</a>',rtl.group(1))]
        hes=[html.unescape(re.sub('<[^>]+>','',x)) for x in re.findall(r'keta_nirdaf-hesber">(.*?)</span>',rtl.group(1))]
        en=[html.unescape(x) for x in re.findall(r'keta_munnah-meudkan"><a[^>]*>(.*?)</a>',ltr.group(1))] if ltr else []
        tail=re.findall(r'</div><div>([^<]+)</div>',blk)
        if heb: out.append({'he':heb,'def':' '.join(hes).strip(),'en':en,'field':(tail[0] if tail else ''),'year':nose,'src':label,'url':f'https://terms.hebrew-academy.org.il/Millonim/ShowMillon?KodMillon={kod}'})
    return out
r=parse(sys.argv[1],sys.argv[2],sys.argv[3])
json.dump(r,open(sys.argv[4],'w'),ensure_ascii=False,indent=0)
print(len(r)); 
for x in r[:5]: print(x)
