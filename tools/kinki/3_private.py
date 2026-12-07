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
    services=[['江坂', 'なかもず', 3, {'aL': '箕面萱野'}], ['新大阪', 'なかもず', 1], ['大日', '八尾南', 2], ['大日', '文の里', 1], ['西梅田', '住之江公園', 3],
              ['夢洲', '長田', 2, {'bL': '学研奈良登美ヶ丘'}], ['コスモスクエア', '長田', 1], ['野田阪神', '南巽', 3], ['天神橋筋六丁目', '天下茶屋', 3, {'aL': '北千里'}],
              ['大正', '門真南', 3], ['井高野', '今里', 3], ['コスモスクエア', '住之江公園', 3]]),
  'KINTETSU': dict(ops=['o_kintetsu_railway'], kinki=True, lines={
    'r_namba_line': ['kt_namba', '{難波線|なんばせん}', '#d9474b', 'main'],
    'r_nara_line_kintetsu': ['kt_nara', '{奈良線|ならせん}', '#d9474b', 'main'],
    'r_osaka_line': ['kt_osaka', '{大阪線|おおさかせん}', '#c47f2c', 'main'],
    'r_shigi_line': ['kt_shigi', '{信貴線|しぎせん}', '#c47f2c', 'main'],
    'r_keihanna_line': ['kt_keihanna', 'けいはんな{線|せん}', '#1aa37a', 'keihanna'],
    'r_kyoto_line': ['kt_kyoto', '{京都線|きょうとせん}', '#2f6db5', 'main'],
    'r_kashihara_line': ['kt_kashihara', '{橿原線|かしはらせん}', '#2f6db5', 'main'],
    'r_tenri_line': ['kt_tenri', '{天理線|てんりせん}', '#2f6db5', 'main'],
    'r_ikoma_line': ['kt_ikoma', '{生駒線|いこません}', '#7a5ba6', 'main'],
    'r_tawaramoto_line': ['kt_tawara', '{田原本線|たわらもとせん}', '#9c6bb8', 'main'],
    'r_minami_osaka_line': ['kt_minami', '{南大阪線|みなみおおさかせん}', '#3c8f3a', 'main'],
    'r_yoshino_line': ['kt_yoshino', '{吉野線|よしのせん}', '#3c8f3a', 'yoshino'],
    'r_nagano_line_kintetsu': ['kt_nagano', '{長野線|ながのせん}', '#3c8f3a', 'main'],
    'r_domyoji_line': ['kt_domyoji', '{道明寺線|どうみょうじせん}', '#3c8f3a', 'main'],
    'r_gose_line': ['kt_gose', '{御所線|ごせせん}', '#3c8f3a', 'main']},
    services=[['大阪難波', '近鉄奈良', 3], ['大阪難波', '東花園', 1], ['大阪上本町', '三本松', 2, {'bL': '名張'}], ['大阪上本町', '高安', 1],
              ['長田', '学研奈良登美ヶ丘', 3, {'aL': 'コスモスクエア'}], ['京都', '近鉄奈良', 2], ['京都', '橿原神宮前', 2], ['大和西大寺', '橿原神宮前', 1],
              ['平端', '天理', 2], ['王寺', '生駒', 2], ['新王寺', '西田原本', 2], ['河内山本', '信貴山口', 2], ['大阪阿部野橋', '橿原神宮前', 2],
              ['大阪阿部野橋', '古市', 1], ['大阪阿部野橋', '吉野', 1], ['橿原神宮前', '吉野', 2], ['古市', '河内長野', 2], ['道明寺', '柏原', 2], ['尺土', '近鉄御所', 2]]),
  # 2026-12 たした 会社(京都市営地下鉄・神戸市営地下鉄・嵐電・山陽電車・神戸電鉄・北大阪急行・大阪モノレール)
  'KYOTOSUB': dict(ops=['o_kyoto_municipal_transportation_bureau'], lines={
    'r_karasuma_line': ['ks_karasuma', '{烏丸線|からすません}', '#2a8a3e', 'main', 'K'],
    'r_tozai_line_kyoto_city': ['ks_tozai', '{東西線|とうざいせん}', '#e3632d', 'main', 'T']},
    services=[['国際会館', '竹田', 3], ['六地蔵', '太秦天神川', 3], ['太秦天神川', '御陵', 1, {'bL': 'びわ湖浜大津'}]]),
  'KOBESUB': dict(ops=['o_kobe_city_transportation_bureau'], lines={
    'r_seishin_extension_line': ['kb_seishin2', '{西神|せいしん}・{山手線|やまてせん}', '#0f8a3c', 'main', 'S'],
    'r_seishin_line': ['kb_seishin', '{西神|せいしん}・{山手線|やまてせん}', '#0f8a3c', 'main', 'S'],
    'r_yamate_line': ['kb_yamate', '{西神|せいしん}・{山手線|やまてせん}', '#0f8a3c', 'main', 'S'],
    'r_hokushin_line': ['kb_hokushin', '{北神線|ほくしんせん}', '#0f8a3c', 'hoku', 'S'],
    'r_kaigan_line': ['kb_kaigan', '{海岸線|かいがんせん}', '#1f6fb2', 'main', 'K']},
    services=[['西神中央', '新神戸', 2], ['西神中央', '谷上', 2], ['名谷', '新神戸', 1], ['三宮・花時計前', '新長田', 3]]),
  'RANDEN': dict(ops=['o_keifuku_electric_railroad'], lines={
    'r_arashiyama_main_line': ['rd_arashi', '{嵐山本線|あらしやまほんせん}', '#8a3b2a', 'main'],
    'r_kitano_line': ['rd_kitano', '{北野線|きたのせん}', '#c0703a', 'main']},
    services=[['四条大宮', '嵐山', 3], ['北野白梅町', '帷子ノ辻', 3]]),
  'SANYO': dict(ops=['o_sanyo_electric_railway'], lines={
    'r_sanyo_main_line_sanyo': ['sy_main', '{山陽|さんよう}{本線|ほんせん}', '#d22e3a', 'main'],
    'r_aboshi_line': ['sy_aboshi', '{網干線|あぼしせん}', '#e0738a', 'main']},
    services=[['西代', '山陽姫路', 2, {'aL': '神戸三宮'}], ['西代', '東二見', 2, {'aL': '神戸三宮'}], ['東二見', '山陽姫路', 1], ['飾磨', '山陽網干', 2]]),
  'SHINTETSU': dict(ops=['o_kobe_electric_railway'], lines={
    'r_arima_line': ['st_arima', '{有馬線|ありません}', '#e95c26', 'main'],
    'r_sanda_line': ['st_sanda', '{三田線|さんだせん}', '#e95c26', 'main'],
    'r_koen_toshi_line': ['st_koen', '{公園都市線|こうえんとしせん}', '#4a9a3a', 'main'],
    'r_ao_line': ['st_ao', '{粟生線|あおせん}', '#1f73b7', 'main']},
    services=[['湊川', '三田', 2, {'aL': '新開地'}], ['湊川', '有馬温泉', 1, {'aL': '新開地'}], ['有馬口', '有馬温泉', 2], ['湊川', '粟生', 1, {'aL': '新開地'}],
              ['湊川', '志染', 1, {'aL': '新開地'}], ['鈴蘭台', '粟生', 1], ['三田', 'ウッディタウン中央', 2]]),
  'KITAKYU': dict(ops=['o_kita_osaka_kyuko_railway'], lines={
    'r_namboku_line_kita_osaka_kyuko': ['kk_namboku', '{南北線|なんぼくせん}', '#e5171f', 'main', 'M']},
    services=[['江坂', '箕面萱野', 3, {'aL': 'なかもず'}], ['江坂', '千里中央', 1, {'aL': 'なかもず'}]]),
  'MONO': dict(ops=['o_osaka_monorail'], lines={
    'r_osaka_monorail_main_line': ['mo_main', '{大阪|おおさか}モノレール{線|せん}', '#1a5aa6', 'main'],
    'r_saito_line': ['mo_saito', '{彩都線|さいとせん}', '#2aa198', 'main']},
    services=[['大阪空港', '門真市', 3], ['万博記念公園', '彩都西', 2]]),
}
EXTRA_YOMI = {'名張': 'なばり', '太秦天神川': 'うずまさてんじんがわ', '高速神戸': 'こうそくこうべ', '箕面萱野': 'みのおかやの', '学研奈良登美ヶ丘': 'がくけんならとみがおか', '新開地': 'しんかいち', '神戸三宮': 'こうべさんのみや', 'なかもず': 'なかもず', 'びわ湖浜大津': 'びわこはまおおつ'}
out = {}
for co, C in CONF.items():
    raw = N.extract(C['ops'])
    lines = {}; yomi = {}; nid = {}
    for rid, (lid, name, color, grp, *mk) in C['lines'].items():
        v = raw[rid]
        if C.get('kinki'):
            # 近畿(滋賀・京都・大阪・兵庫・奈良・和歌山)の 中だけ。はじめから つづく ところまで
            k = 0
            while k < len(v['sta']) and N.nodes.get(v['sta'][k][3], {}).get('pref') in ('25', '26', '27', '28', '29', '30'): k += 1
            v = dict(v, sta=v['sta'][:k])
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
