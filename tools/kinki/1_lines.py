# 近畿の JR の 路線・駅・営業キロを ares の data から 取り出す。使い方: python3 tools/kinki/1_lines.py ares/data  → net.json
import csv, json, re, sys
D = (sys.argv[1] if len(sys.argv) > 1 else 'ares/data').rstrip('/') + '/'  # git clone https://github.com/xkikeg/ares の data
K={}
for r in csv.reader(open(D+'kilo.csv')):
    if not r or r[0].startswith('#') or r[0].startswith('lineid'):continue
    K.setdefault(r[0],[]).append((r[1],int(r[2]) if r[2] else None))
ST={}
for r in csv.reader(open(D+'station.csv')):
    if not r or r[0].startswith('#') or r[0].startswith('station'):continue
    ST[r[0]]=r
def seg(line,a,b):
    s=K[line]; names=[x[0] for x in s]
    i,j=names.index(a),names.index(b)
    out=s[i:j+1] if i<=j else s[j:i+1][::-1]
    base=out[0][1]
    return [(n,abs(k-base)) for n,k in out]
def ins(lst,name,km):  # 駅を キロで 入れる
    for i in range(len(lst)-1):
        if lst[i][1]<km<lst[i+1][1]: lst.insert(i+1,(name,km)); return lst
    raise Exception(name)
# 路線 [id, 名前, よみ, mark, 色, kind, 駅のならび]
L=[]
def add(id,name,yomi,mark,color,kind,sta): L.append(dict(id=id,name=name,yomi=yomi,mark=mark,color=color,kind=kind,sta=sta))
tk=seg('東海道','米原','京都'); add('biwako','琵琶湖線','びわこせん','A','#0072bc','kan',tk)
k2=seg('東海道','京都','大阪'); ins(k2,'JR総持寺',5398-5136); add('kyoto','JR京都線','じぇいあーるきょうとせん','A','#0072bc','kan',k2)
kb=seg('東海道','大阪','神戸'); ins(kb,'摩耶',5837-5564); off=kb[-1][1]
sy=seg('山陽','神戸','姫路'); ins(sy,'東姫路',529)
kb+= [(n,k+off) for n,k in sy[1:]]; add('kobe','JR神戸線','じぇいあーるこうべせん','A','#0072bc','kan',kb)
sy2=seg('山陽','姫路','上郡'); ins(sy2,'手柄山平和公園',18)  # 2026年3月14日 開業(姫路から 1.8km)
add('sanyo','山陽線','さんようせん','A','#0072bc','kan',sy2)
add('wadamisaki','和田岬線','わだみさきせん','','#0072bc','kan',seg('山陽2','兵庫','和田岬'))
add('hokuriku','北陸線','ほくりくせん','A','#0072bc','kan',seg('北陸','米原','敦賀'))
add('kosei','湖西線','こせいせん','B','#00a7db','kan',seg('湖西','山科','近江塩津'))
add('kusatsu','草津線','くさつせん','C','#5cb531','kan',seg('草津','草津','柘植'))
add('nara','奈良線','ならせん','D','#a0522d','kan',seg('奈良','京都','木津'))
sg=seg('山陰','京都','園部'); ins(sg,'梅小路京都西',17); add('sagano','嵯峨野線','さがのせん','E','#5b4aa6','kan',sg)
add('sanin','山陰線','さんいんせん','E','#5b4aa6','kan',seg('山陰','園部','居組'))
oh=[('新大阪',0),('南吹田',20),('JR淡路',33),('城北公園通',54),('JR野江',76),('鴫野',94),('放出',110)]
oh+=[(n,k+110) for n,k in seg('おおさか東','放出','久宝寺')[1:]]; ins(oh,'衣摺加美北',172)
add('osakahigashi','おおさか東線','おおさかひがしせん','F','#1f3a93','kan',oh)
add('takarazuka','JR宝塚線','じぇいあーるたからづかせん','G','#e0a400','kan',seg('福知山','尼崎','篠山口'))
fk=seg('福知山','篠山口','福知山'); fk[-1]=('福知山',1065-584)  # ares の 1142 は まちがい(本当は 尼崎から 106.5km)
add('fukuchiyama','福知山線','ふくちやません','G','#e0a400','kan',fk)
add('gakken','学研都市線','がっけんとしせん','H','#e4007f','kan',seg('片町','京橋','木津'))
add('tozai','JR東西線','じぇいあーるとうざいせん','H','#e4007f','kan',seg('JR東西','京橋','尼崎'))
add('kakogawa','加古川線','かこがわせん','I','#f08300','chiho',seg('加古川','加古川','谷川'))
add('bantan','播但線','ばんたんせん','J','#8b4513','chiho',seg('播但','姫路','和田山'))
add('kishin','姫新線','きしんせん','K','#d2691e','chiho',seg('姫新','姫路','上月'))
add('ako','赤穂線','あこうせん','A','#0072bc','chiho',seg('赤穂','相生','播州赤穂'))
add('maizuru','舞鶴線','まいづるせん','L','#e8892b','chiho',seg('舞鶴','綾部','東舞鶴'))
add('obama','小浜線','おばません','','#2e8b57','chiho',seg('小浜','東舞鶴','敦賀'))
kj=seg('大阪環状','天王寺','今宮'); add('kanjo','大阪環状線','おおさかかんじょうせん','O','#e60012','kan',kj)
add('yumesaki','JRゆめ咲線','じぇいあーるゆめさきせん','P','#0067b1','kan',seg('桜島','西九条','桜島'))
add('yamatoji','大和路線','やまとじせん','Q','#00a95f','kan',seg('関西','JR難波','（関）加茂'))
add('kansai','関西線','かんさいせん','V','#00a95f','kan',seg('関西','（関）加茂','亀山'))
add('hanwa','阪和線','はんわせん','R','#f39800','kan',seg('阪和','天王寺','和歌山'))
add('hagoromo','羽衣線','はごろもせん','R','#f39800','kan',seg('阪和2','鳳','東羽衣'))
add('kanku','関西空港線','かんさいくうこうせん','S','#0067b1','kan',seg('関西空港','日根野','関西空港'))
add('wakayama','和歌山線','わかやません','T','#c71585','chiho',seg('和歌山','王寺','和歌山'))
add('sakurai','万葉まほろば線','まんようまほろばせん','U','#b5495b','chiho',seg('桜井','奈良','（和）高田'))
kn=seg('紀勢','和歌山市','新宮'); add('kinokuni','きのくに線','きのくにせん','W','#00a0e9','kan',kn)
# 表示名(（東）などを とる)。同じ名前が 2つ あるものは 区別
def disp(n): return re.sub(r'^（[^）]*）','',n)
names={}
for l in L:
    for n,_ in l['sta']: names.setdefault(disp(n),set()).add(n)
dup={d:s for d,s in names.items() if len(s)>1}
print('dup',dup)
KEY={}
for d,s in names.items():
    for n in s:
        KEY[n]=d if len(s)==1 else (d if n=='（関）柏原' else d+'(福知山線)')
KEY['東寝屋川']='寝屋川公園'  # 2019年3月 東寝屋川から 名前が かわった
NEWY={'手柄山平和公園':'てがらやまへいわこうえん','梅小路京都西':'うめこうじきょうとにし','JR総持寺':'じぇいあーるそうじじ','摩耶':'まや','東姫路':'ひがしひめじ','南吹田':'みなみすいた','JR淡路':'じぇいあーるあわじ','城北公園通':'しろきたこうえんどおり','JR野江':'じぇいあーるのえ','衣摺加美北':'きずりかみきた'}
NEWC={'梅小路京都西':7,'摩耶':9,'JR淡路':8,'城北公園通':8,'JR野江':8,'衣摺加美北':8,'新大阪':8}
yomi={}; city={}
for n,k in KEY.items():
    if k=='寝屋川公園': yomi[k]='ねやがわこうえん'; c=ST[n][4]
    elif n in ST: yomi[k]=ST[n][1]; c=ST[n][4]
    else: yomi[k]=NEWY[n]; c=NEWC.get(n,'')
    if c: city[k]=int(c)
# 走る時間(分):km と 駅の数から(田舎の 線は 少し おそい)
out={}
for l in L:
    slow=1.25 if l['kind']=='chiho' or l['id'] in ('sanin','kinokuni','kansai','hokuriku') else 1.0
    t=0.0; arr=[]
    for i,(n,k) in enumerate(l['sta']):
        if i: t+=(k-l['sta'][i-1][1])/10*slow+0.7
        arr.append([KEY[n],k,round(t)])
    out[l['id']]=dict(name=l['name'],yomi=l['yomi'],mark=l['mark'],color=l['color'],kind=l['kind'],sta=arr)
json.dump(dict(lines=out,yomi=yomi,city=city),open('net.json','w'),ensure_ascii=False)
print(len(yomi),'stations', sum(len(l['sta']) for l in L))
# 合計キロの 確認
for l in L: print(l['id'], l['sta'][0][0], l['sta'][-1][0], l['sta'][-1][1]/10, out[l['id']]['sta'][-1][2],'分')
