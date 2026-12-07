# 私鉄・地下鉄の 路線データ(PRIV)を 作る。noriori(https://github.com/1window2/noriori、data は CC BY-SA 4.0。駅名・キロ・よみは 事実の 情報)から。
# 使い方: NORIORI_DATA=noriori/data python3 -I tools/kinki/3_private.py > priv.js の 中身を part5b_trainnet.js の PRIV に はる
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import noriori_now as N

# 会社ごとの 設定。lines: route → [id, 名前(ふりがな つき), 色, 運賃の グループ]。services: [a, b, 本数の おもさ, {via, aL, bL}]
CONF = {
  'KEIHAN': dict(ops=['o_keihan_electric_railway'], lines={
    'r_keihan_main_line': ['kh_main', '{京阪本線|けいはんほんせん}', '#123f7a', 'main'],
    'r_oto_line': ['kh_oto', '{鴨東線|おうとうせん}', '#123f7a', 'main'],
    'r_nakanoshima_line': ['kh_naka', '{中之島線|なかのしません}', '#6a4c93', 'main'],
    'r_katano_line': ['kh_katano', '{交野線|かたのせん}', '#3f8f3a', 'main'],
    'r_uji_line': ['kh_uji', '{宇治線|うじせん}', '#d9822b', 'main'],
    'r_keishin_line': ['kh_keishin', '{京津線|けいしんせん}', '#1d8a8a', 'otsu'],
    'r_ishiyama_sakamoto_line': ['kh_ishisaka', '{石山坂本線|いしやまさかもとせん}', '#c8553d', 'otsu']},
    services=[['淀屋橋', '出町柳', 3], ['中之島', '出町柳', 1], ['淀屋橋', '樟葉', 1], ['淀屋橋', '萱島', 1], ['中之島', '枚方市', 1],
              ['枚方市', '私市', 2], ['中書島', '宇治', 2], ['御陵', 'びわ湖浜大津', 2, {'aL': '太秦天神川'}], ['石山寺', '坂本比叡山口', 3]]),
}
EXTRA_YOMI = {'太秦天神川': 'うずまさてんじんがわ'}
out = {}
for co, C in CONF.items():
    raw = N.extract(C['ops'])
    lines = {}; yomi = {}; nid = {}
    for rid, (lid, name, color, grp) in C['lines'].items():
        v = raw[rid]
        tram = v.get('type') == 'tram'
        t = 0.0; sta = []
        for i, (nm, kana, km, n_) in enumerate(v['sta']):
            if i: t += (km - v['sta'][i - 1][2]) * (1.4 if tram else 1.15) + (0.7 if tram else 0.6)
            if nm in nid and nid[nm] != n_ and N.nodes.get(nid[nm], {}).get('group') != N.nodes.get(n_, {}).get('group'):
                print('同じ 名前の ちがう 駅:', co, nm, nid[nm], n_, file=sys.stderr)
            nid[nm] = n_
            yomi[nm] = kana or nm
            sta.append([nm, round(km * 10), round(t)])
        lines[lid] = dict(name=name, color=color, grp=grp, sta=sta)
    out[co] = dict(lines=lines, yomi={**yomi, **{k: v for k, v in EXTRA_YOMI.items()}}, services=C['services'])
print(json.dumps(out, ensure_ascii=False, separators=(',', ':')))
