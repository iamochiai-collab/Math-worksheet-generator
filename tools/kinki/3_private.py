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
  'HANKYU': dict(ops=['o_hankyu_corporation'], lines={
    'r_kobe_main_line': ['hk_kobe', '{神戸本線|こうべほんせん}', '#2a6fb5', 'main'],
    'r_imazu_line': ['hk_imazu', '{今津線|いまづせん}', '#5a95cf', 'main'],
    'r_itami_line': ['hk_itami', '{伊丹線|いたみせん}', '#5a95cf', 'main'],
    'r_koyo_line': ['hk_koyo', '{甲陽線|こうようせん}', '#5a95cf', 'main'],
    'r_takarazuka_main_line': ['hk_takara', '{宝塚本線|たからづかほんせん}', '#d64b2a', 'main'],
    'r_minoo_line': ['hk_minoo', '{箕面線|みのおせん}', '#e07b57', 'main'],
    'r_kyoto_main_line': ['hk_kyoto', '{京都本線|きょうとほんせん}', '#2f8f4e', 'main'],
    'r_senri_line': ['hk_senri', '{千里線|せんりせん}', '#4caf6b', 'main'],
    'r_arashiyama_line': ['hk_arashi', '{嵐山線|あらしやません}', '#6bbf7d', 'main']},
    services=[['大阪梅田', '神戸三宮', 3], ['大阪梅田', '西宮北口', 1], ['宝塚', '西宮北口', 2], ['西宮北口', '今津', 2], ['塚口', '伊丹', 2], ['夙川', '甲陽園', 2],
              ['大阪梅田', '宝塚', 3], ['大阪梅田', '雲雀丘花屋敷', 1], ['石橋阪大前', '箕面', 2], ['大阪梅田', '京都河原町', 3], ['大阪梅田', '高槻市', 1],
              ['天神橋筋六丁目', '北千里', 2], ['桂', '嵐山', 2]]),
  'HANSHIN': dict(ops=['o_hanshin_electric_railway'], lines={
    'r_hanshin_main_line': ['hs_main', '{阪神本線|はんしんほんせん}', '#f08a00', 'main'],
    'r_hanshin_namba_line': ['hs_namba', '{阪神|はんしん}なんば{線|せん}', '#6b3fa0', 'main'],
    'r_mukogawa_line': ['hs_muko', '{武庫川線|むこがわせん}', '#d4a000', 'main']},
    services=[['大阪梅田', '元町', 3, {'bL': '高速神戸'}], ['大阪梅田', '甲子園', 1], ['尼崎', '大阪難波', 2], ['武庫川', '武庫川団地前', 3]]),
  'NANKAI': dict(ops=['o_nankai_electric_railway'], lines={
    'r_nankai_main_line': ['nk_main', '{南海本線|なんかいほんせん}', '#00843d', 'main'],
    'r_koya_line': ['nk_koya', '{高野線|こうやせん}', '#d06d28', 'main'],
    'r_semboku_line': ['nk_semboku', '{泉北線|せんぼくせん}', '#2b7bd6', 'semboku'],
    'r_nankai_airport_line': ['nk_kuko', '{空港線|くうこうせん}', '#4b4fc4', 'main'],
    'r_takashinohama_line': ['nk_takashi', '{高師浜線|たかしのはません}', '#5fae4f', 'main'],
    'r_tanagawa_line': ['nk_tana', '{多奈川線|たながわせん}', '#5fae4f', 'main'],
    'r_kada_line': ['nk_kada', '{加太線|かだせん}', '#5fae4f', 'main'],
    'r_wakayamako_line': ['nk_wakako', '{和歌山港線|わかやまこうせん}', '#5fae4f', 'main']},
    services=[['難波', '和歌山市', 2], ['難波', 'みさき公園', 1], ['難波', '関西空港', 2], ['難波', '羽倉崎', 1], ['羽衣', '高師浜', 2], ['みさき公園', '多奈川', 2],
              ['紀ノ川', '加太', 2, {'aL': '和歌山市'}], ['和歌山市', '和歌山港', 1], ['難波', '橋本', 2], ['難波', '極楽橋', 1], ['難波', '河内長野', 1],
              ['汐見橋', '岸里玉出', 2], ['難波', '和泉中央', 2], ['中百舌鳥', '和泉中央', 1]]),
  'METRO': dict(ops=['o_osaka_metro'], lines={
    'r_midosuji_line': ['om_midosuji', '{御堂筋線|みどうすじせん}', '#e5171f', 'main', 'M'],
    'r_tanimachi_line': ['om_tanimachi', '{谷町線|たにまちせん}', '#522886', 'main', 'T'],
    'r_yotsubashi_line': ['om_yotsubashi', '{四つ橋線|よつばしせん}', '#0078ba', 'main', 'Y'],
    'r_osaka_metro_chuo_line': ['om_chuo', '{中央線|ちゅうおうせん}', '#019a66', 'main', 'C'],
    'r_sennichimae_line': ['om_sennichimae', '{千日前線|せんにちまえせん}', '#e44d93', 'main', 'S'],
    'r_sakaisuji_line': ['om_sakaisuji', '{堺筋線|さかいすじせん}', '#814721', 'main', 'K'],
    'r_nagahori_tsurumi_ryokuchi_line': ['om_nagahori', '{長堀鶴見緑地線|ながほりつるみりょくちせん}', '#8fb83a', 'main', 'N'],
    'r_imazatosuji_line': ['om_imazato', '{今里筋線|いまざとすじせん}', '#ee7b1a', 'main', 'I'],
    'r_nanko_port_town_line': ['om_nanko', '{南港|なんこう}ポートタウン{線|せん}', '#00a3d9', 'main', 'P']},
    services=[['江坂', 'なかもず', 3, {'aL': '箕面萱野'}], ['新大阪', '天王寺', 1], ['大日', '八尾南', 2], ['大日', '文の里', 1], ['西梅田', '住之江公園', 3],
              ['夢洲', '長田', 2, {'bL': '学研奈良登美ヶ丘'}], ['コスモスクエア', '長田', 1], ['野田阪神', '南巽', 3], ['天神橋筋六丁目', '天下茶屋', 3, {'aL': '北千里'}],
              ['大正', '門真南', 3], ['井高野', '今里', 3], ['コスモスクエア', '住之江公園', 3]]),
}
EXTRA_YOMI = {'太秦天神川': 'うずまさてんじんがわ', '高速神戸': 'こうそくこうべ', '箕面萱野': 'みのおかやの', '学研奈良登美ヶ丘': 'がくけんならとみがおか'}
out = {}
for co, C in CONF.items():
    raw = N.extract(C['ops'])
    lines = {}; yomi = {}; nid = {}
    for rid, (lid, name, color, grp, *mk) in C['lines'].items():
        v = raw[rid]
        tram = v.get('type') in ('tram', 'agt')
        t = 0.0; sta = []
        for i, (nm, kana, km, n_) in enumerate(v['sta']):
            if i: t += (km - v['sta'][i - 1][2]) * (1.4 if tram else 1.15) + (0.7 if tram else 0.6)
            if nm in nid and nid[nm] != n_ and N.nodes.get(nid[nm], {}).get('group') != N.nodes.get(n_, {}).get('group'):
                print('同じ 名前の ちがう 駅:', co, nm, nid[nm], n_, file=sys.stderr)
            nid[nm] = n_
            yomi[nm] = kana or nm
            sta.append([nm, round(km * 10), round(t)])
        lines[lid] = dict(name=name, color=color, grp=grp, mark=(mk or [''])[0], sta=sta)
    out[co] = dict(lines=lines, yomi={**yomi, **{k: v for k, v in EXTRA_YOMI.items()}}, services=C['services'])
print(json.dumps(out, ensure_ascii=False, separators=(',', ':')))
