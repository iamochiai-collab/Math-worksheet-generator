# 全国の 地下鉄・大手私鉄(東京・横浜・名古屋・札幌・仙台・福岡・沖縄)の 路線データ(PRIV に 足す)
#   NORIORI_DATA=noriori/data python3 -I tools/kinki/6_national.py > priv2.json → part5b_trainnet.js の const PRIV2 = ...; に はる
# 3_private.py と 同じ 形。運賃は part5b の PFARE(会社ごとの 表)。
import json, os, sys, heapq
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import noriori_now as N

# 会社: ops, lines: route → [id, 名前(ふりがな), 色, 運賃の グループ, しるし]、extra: route → [ほかの 線(線路を いっしょに つかう)]
C = {}
def co(key, ops, lines, extra=None, services=None):
    C[key] = dict(ops=ops, lines=lines, extra=extra or {}, services=services or [])
co('TMETRO', ['o_tokyo_metro'], {
    'r_ginza_line': ['tm_ginza', '{銀座線|ぎんざせん}', '#f39700', 'main', 'G'],
    'r_marunouchi_line': ['tm_maru', '{丸ノ内線|まるのうちせん}', '#e60012', 'main', 'M'],
    'r_marunouchi_line_honancho_branch': ['tm_maru_b', '{丸ノ内線|まるのうちせん}', '#e60012', 'main', 'Mb'],
    'r_hibiya_line': ['tm_hibiya', '{日比谷線|ひびやせん}', '#9caeb7', 'main', 'H'],
    'r_tozai_line_tokyo_metro': ['tm_tozai', '{東西線|とうざいせん}', '#00a7db', 'main', 'T'],
    'r_chiyoda_line': ['tm_chiyoda', '{千代田線|ちよだせん}', '#009944', 'main', 'C'],
    'r_yurakucho_line': ['tm_yuraku', '{有楽町線|ゆうらくちょうせん}', '#c1a470', 'main', 'Y'],
    'r_hanzomon_line': ['tm_hanzo', '{半蔵門線|はんぞうもんせん}', '#8f76d6', 'main', 'Z'],
    'r_namboku_line_tokyo_metro': ['tm_namboku', '{南北線|なんぼくせん}', '#00ada9', 'main', 'N'],
    'r_fukutoshin_line': ['tm_fuku', '{副都心線|ふくとしんせん}', '#9c5e31', 'main', 'F']},
    services=[['浅草', '渋谷', 3], ['池袋', '荻窪', 3], ['中野坂上', '方南町', 2], ['北千住', '中目黒', 3], ['中野', '西船橋', 3], ['中野', '東陽町', 1],
              ['代々木上原', '綾瀬', 3], ['綾瀬', '北綾瀬', 2], ['和光市', '新木場', 3], ['渋谷', '押上', 3], ['目黒', '赤羽岩淵', 3], ['和光市', '渋谷', 2, {'via': ['小竹向原', '池袋']}],
              ['小竹向原', '渋谷', 1]])
co('TOEI', ['o_tokyo_metropolitan_bureau_of_transportation', 'o_tokyo_metro'], {
    'r_asakusa_line': ['te_asakusa', '{浅草線|あさくさせん}', '#e85298', 'main', 'A'],
    'r_mita_line': ['te_mita', '{三田線|みたせん}', '#0079c2', 'main', 'I'],
    'r_shinjuku_line_toei': ['te_shinjuku', '{新宿線|しんじゅくせん}', '#6cbb5a', 'main', 'S'],
    'r_oedo_line': ['te_oedo', '{大江戸線|おおえどせん}', '#b6007a', 'main', 'E']},
    extra={'r_mita_line': ['l_namboku_line_tokyo_metro']},
    services=[['西馬込', '押上', 3], ['目黒', '西高島平', 3], ['新宿', '本八幡', 3], ['新宿', '大島', 1], ['光が丘', '六本木', 3, {'via': ['都庁前', '両国'], 'bL': '都庁前'}], ['六本木', '都庁前', 3, {'via': ['新宿'], 'aL': '光が丘'}]])
co('YOKOSUB', ['o_transportation_bureau_city_of_yokohama'], {
    'r_blue_line_line_1': ['ys_blue1', 'ブルーライン', '#0070c0', 'main', 'B'],
    'r_blue_line_line_3': ['ys_blue3', 'ブルーライン', '#0070c0', 'main', 'B'],
    'r_green_line': ['ys_green', 'グリーンライン', '#00b050', 'main', 'G']},
    services=[['湘南台', 'あざみ野', 3, {'via': ['関内']}], ['中山', '日吉', 3]])
co('NAGOSUB', ['o_transportation_bureau_city_of_nagoya'], {
    'r_higashiyama_line': ['ns_higashi', '{東山線|ひがしやません}', '#f7b52c', 'main', 'H'],
    'r_meijo_line': ['ns_meijo1', '{名城線|めいじょうせん}', '#9b59b6', 'main', 'M'],
    'r_meijo_meiko_line': ['ns_meijo2', '{名城線|めいじょうせん}', '#9b59b6', 'main', 'M'],
    'r_tsurumai_line': ['ns_tsuru', '{鶴舞線|つるまいせん}', '#00a3d9', 'main', 'T'],
    'r_sakura_dori_line': ['ns_sakura', '{桜通線|さくらどおりせん}', '#e4007f', 'main', 'S'],
    'r_kamiiida_line': ['ns_kamiiida', '{上飯田線|かみいいだせん}', '#ef7a9c', 'main', 'K']},
    services=[['高畑', '藤が丘', 3], ['大曽根', '金山', 2, {'via': ['八事']}], ['大曽根', '金山', 2, {'via': ['栄']}], ['金山', '名古屋港', 2],
              ['上小田井', '赤池', 3], ['太閤通', '徳重', 3], ['平安通', '上飯田', 2]])
co('SAPPOSUB', ['o_sapporo_city_transportation_bureau'], {
    'r_namboku_line_sapporo_city': ['ss_namboku', '{南北線|なんぼくせん}', '#2e8b57', 'main', 'N'],
    'r_tozai_line_sapporo_city': ['ss_tozai', '{東西線|とうざいせん}', '#f39800', 'main', 'T'],
    'r_toho_line': ['ss_toho', '{東豊線|とうほうせん}', '#0079c2', 'main', 'H']},
    services=[['麻生', '真駒内', 3], ['宮の沢', '新さっぽろ', 3], ['栄町', '福住', 3]])
co('SENDSUB', ['o_sendai_city_transportation_bureau'], {
    'r_namboku_line_sendai_city': ['sd_namboku', '{南北線|なんぼくせん}', '#008a4b', 'main', 'N'],
    'r_tozai_line_sendai_city': ['sd_tozai', '{東西線|とうざいせん}', '#00a0e9', 'main', 'T']},
    services=[['泉中央', '富沢', 3], ['八木山動物公園', '荒井', 3]])
co('FUKUSUB', ['o_fukuoka_city_transportation_bureau'], {
    'r_fukuoka_subway_airport_line': ['fs_kuko', '{空港線|くうこうせん}', '#f48d1f', 'main', 'K'],
    'r_hakozaki_line': ['fs_hako', '{箱崎線|はこざきせん}', '#2a6ebb', 'main', 'H'],
    'r_nanakuma_line': ['fs_nana', '{七隈線|ななくません}', '#4caf50', 'main', 'N']},
    services=[['姪浜', '福岡空港', 3], ['中洲川端', '貝塚', 2], ['橋本', '博多', 3]])
co('YUI', ['o_okinawa_urban_monorail'], {
    'r_okinawa_urban_monorail_line': ['yu_main', 'ゆいレール', '#00a2d8', 'main', '']},
    services=[['那覇空港', 'てだこ浦西', 3], ['那覇空港', '首里', 1]])
co('TOKYU', ['o_tokyu_railways'], {
    'r_toyoko_line': ['tq_toyoko', '{東横線|とうよこせん}', '#da0442', 'main', 'TY'],
    'r_meguro_line': ['tq_meguro', '{目黒線|めぐろせん}', '#009cd2', 'main', 'MG'],
    'r_tokyu_shin_yokohama_line': ['tq_shinyoko', '{東急新横浜線|とうきゅうしんよこはません}', '#0068b7', 'shinyoko', 'SH'],
    'r_tokyu_tamagawa_line': ['tq_tamagawa', '{東急多摩川線|とうきゅうたまがわせん}', '#ae0378', 'main', 'TM'],
    'r_oimachi_line': ['tq_oimachi', '{大井町線|おおいまちせん}', '#f18c43', 'main', 'OM'],
    'r_ikegami_line': ['tq_ikegami', '{池上線|いけがみせん}', '#ee86a7', 'main', 'IK'],
    'r_den_en_toshi_line': ['tq_dento', '{田園都市線|でんえんとしせん}', '#20a288', 'main', 'DT'],
    'r_kodomonokuni_line': ['tq_kodomo', 'こどもの{国線|くにせん}', '#0067b0', 'kodomo', 'KD']},
    services=[['渋谷', '横浜', 3, {'bL': '元町・中華街'}], ['渋谷', '菊名', 1], ['目黒', '日吉', 3], ['目黒', '新横浜', 1, {'via': ['日吉']}], ['多摩川', '蒲田', 3],
              ['大井町', '溝の口', 3], ['五反田', '蒲田', 3], ['渋谷', '中央林間', 3], ['渋谷', '長津田', 1], ['長津田', 'こどもの国', 2]])
co('ODAKYU', ['o_odakyu_electric_railway'], {
    'r_odawara_line': ['oq_odawara', '{小田原線|おだわらせん}', '#2288cc', 'main', 'OH'],
    'r_enoshima_line_odakyu': ['oq_enoshima', '{江ノ島線|えのしません}', '#2288cc', 'main', 'OE'],
    'r_tama_line': ['oq_tama', '{多摩線|たません}', '#2288cc', 'main', 'OT']},
    services=[['新宿', '小田原', 2], ['新宿', '本厚木', 2], ['新宿', '向ヶ丘遊園', 1], ['新宿', '片瀬江ノ島', 1, {'via': ['相模大野']}], ['相模大野', '片瀬江ノ島', 2],
              ['新宿', '唐木田', 1, {'via': ['新百合ヶ丘']}], ['新百合ヶ丘', '唐木田', 2], ['本厚木', '小田原', 1]])
co('KEIO', ['o_keio'], {
    'r_keio_line': ['ko_keio', '{京王線|けいおうせん}', '#dd0077', 'main', 'KO'],
    'r_keio_line_shinsen_shinjuku_sasazuka': ['ko_shinsen', '{京王新線|けいおうしんせん}', '#b2bf3f', 'main', 'KO'],
    'r_sagamihara_line': ['ko_sagami', '{相模原線|さがみはらせん}', '#dd0077', 'main', 'KO'],
    'r_takao_line': ['ko_takao', '{高尾線|たかおせん}', '#dd0077', 'main', 'KO'],
    'r_keibajo_line': ['ko_keiba', '{競馬場線|けいばじょうせん}', '#dd0077', 'main', 'KO'],
    'r_dobutsuen_line': ['ko_dobutsu', '{動物園線|どうぶつえんせん}', '#dd0077', 'main', 'KO'],
    'r_inogashira_line': ['ko_inoka', '{井の頭線|いのかしらせん}', '#2f3d8b', 'main', 'IN']},
    services=[['新宿', '京王八王子', 3], ['新宿', '高尾山口', 2, {'via': ['北野']}], ['新宿', '橋本', 2, {'via': ['調布']}], ['新宿', '笹塚', 2, {'via': ['初台'], 'aL': '本八幡'}],
              ['東府中', '府中競馬正門前', 1], ['高幡不動', '多摩動物公園', 1], ['渋谷', '吉祥寺', 3]])
co('KEIKYU', ['o_keikyu'], {
    'r_keikyu_main_line': ['kq_main', '{京急本線|けいきゅうほんせん}', '#e5171f', 'main', 'KK'],
    'r_keikyu_airport_line': ['kq_kuko', '{空港線|くうこうせん}', '#e5171f', 'main', 'KK'],
    'r_daishi_line': ['kq_daishi', '{大師線|だいしせん}', '#e5171f', 'main', 'KK'],
    'r_zushi_line': ['kq_zushi', '{逗子線|ずしせん}', '#e5171f', 'main', 'KK'],
    'r_kurihama_line': ['kq_kuri', '{久里浜線|くりはません}', '#e5171f', 'main', 'KK']},
    services=[['泉岳寺', '浦賀', 2, {'aL': '押上'}], ['品川', '三崎口', 2, {'via': ['堀ノ内']}], ['泉岳寺', '羽田空港第1・第2ターミナル', 2, {'via': ['京急蒲田'], 'aL': '押上'}],
              ['品川', '金沢文庫', 1], ['京急川崎', '小島新田', 2], ['金沢八景', '逗子・葉山', 2], ['堀ノ内', '三崎口', 1]])
co('SEIBU', ['o_seibu_railway'], {
    'r_ikebukuro_line': ['sb_ikebukuro', '{池袋線|いけぶくろせん}', '#ff6600', 'main', 'SI'],
    'r_seibu_chichibu_line': ['sb_chichibu', '{西武秩父線|せいぶちちぶせん}', '#ff6600', 'main', 'SI'],
    'r_shinjuku_line_seibu': ['sb_shinjuku', '{新宿線|しんじゅくせん}', '#0099ff', 'main', 'SS'],
    'r_seibuen_line': ['sb_seibuen', '{西武園線|せいぶえんせん}', '#0099ff', 'main', 'SS'],
    'r_kokubunji_line': ['sb_kokubunji', '{国分寺線|こくぶんじせん}', '#0099ff', 'main', 'SK'],
    'r_tamako_line': ['sb_tamako', '{多摩湖線|たまこせん}', '#ffb300', 'main', 'ST'],
    'r_seibu_yurakucho_line': ['sb_yuraku', '{西武有楽町線|せいぶゆうらくちょうせん}', '#ff6600', 'main', 'SI'],
    'r_toshima_line': ['sb_toshima', '{豊島線|としません}', '#ff6600', 'main', 'SI'],
    'r_sayama_line': ['sb_sayama', '{狭山線|さやません}', '#ff6600', 'main', 'SI'],
    'r_haijima_line': ['sb_haijima', '{拝島線|はいじません}', '#0099ff', 'main', 'SS'],
    'r_tamagawa_line': ['sb_tamagawa', '{多摩川線|たまがわせん}', '#ffb300', 'main', 'SW']},
    services=[['池袋', '飯能', 2], ['池袋', '所沢', 1], ['飯能', '西武秩父', 1], ['西武新宿', '本川越', 2], ['西武新宿', '拝島', 1, {'via': ['小平']}], ['小平', '拝島', 1],
              ['東村山', '西武園', 1], ['国分寺', '東村山', 2], ['国分寺', '多摩湖', 2], ['練馬', '小竹向原', 1], ['練馬', '豊島園', 1], ['西所沢', '西武球場前', 1], ['武蔵境', '是政', 2]])
co('TOBU', ['o_tobu_railway'], {
    'r_isesaki_line': ['tb_isesaki', '{伊勢崎線|いせさきせん}', '#0f6cc3', 'main', 'TI'],
    'r_isesaki_line_oshiage_hikifune': ['tb_oshiage', '{伊勢崎線|いせさきせん}', '#0f6cc3', 'main', 'TS'],
    'r_kameido_line': ['tb_kameido', '{亀戸線|かめいどせん}', '#0f6cc3', 'main', 'TS'],
    'r_taishi_line': ['tb_daishi', '{大師線|だいしせん}', '#0f6cc3', 'main', 'TS'],
    'r_kiryu_line': ['tb_kiryu', '{桐生線|きりゅうせん}', '#0f6cc3', 'main', 'TI'],
    'r_koizumi_line': ['tb_koizumi', '{小泉線|こいずみせん}', '#0f6cc3', 'main', 'TI'],
    'r_koizumi_line_ota_higashi_koizumi': ['tb_koizumi2', '{小泉線|こいずみせん}', '#0f6cc3', 'main', 'TI'],
    'r_sano_line': ['tb_sano', '{佐野線|さのせん}', '#0f6cc3', 'main', 'TI'],
    'r_nikko_line_tobu': ['tb_nikko', '{日光線|にっこうせん}', '#f68b1f', 'main', 'TN'],
    'r_kinugawa_line': ['tb_kinu', '{鬼怒川線|きぬがわせん}', '#f68b1f', 'main', 'TN'],
    'r_utsunomiya_line': ['tb_utsu', '{宇都宮線|うつのみやせん}', '#f68b1f', 'main', 'TN'],
    'r_noda_line': ['tb_noda', '{野田線|のだせん}', '#00a5e3', 'main', 'TD'],
    'r_tojo_main_line': ['tb_tojo', '{東上線|とうじょうせん}', '#004098', 'main', 'TJ'],
    'r_ogose_line': ['tb_ogose', '{越生線|おごせせん}', '#004098', 'main', 'TJ']},
    services=[['浅草', '東武動物公園', 2], ['浅草', '北千住', 1], ['北千住', '久喜', 1, {'aL': '中目黒'}], ['東武動物公園', '館林', 1], ['館林', '太田', 1], ['太田', '伊勢崎', 1],
              ['押上', '曳舟', 2, {'aL': '渋谷'}], ['亀戸', '曳舟', 2], ['西新井', '大師前', 2], ['太田', '赤城', 1], ['館林', '西小泉', 1], ['太田', '東小泉', 1], ['館林', '葛生', 1],
              ['東武動物公園', '南栗橋', 2], ['南栗橋', '新栃木', 1], ['新栃木', '東武日光', 1], ['下今市', '新藤原', 1], ['新栃木', '東武宇都宮', 1],
              ['大宮', '春日部', 2], ['春日部', '柏', 1], ['柏', '船橋', 2], ['池袋', '川越市', 2], ['池袋', '森林公園', 1], ['森林公園', '小川町', 1], ['小川町', '寄居', 1], ['坂戸', '越生', 1]])
co('KEISEI', ['o_keisei_electric_railway'], {
    'r_keisei_main_line': ['ks_main', '{京成本線|けいせいほんせん}', '#0055a5', 'main', 'KS'],
    'r_higashi_narita_line': ['ks_higashi', '{東成田線|ひがしなりたせん}', '#0055a5', 'main', 'KS'],
    'r_oshiage_line': ['ks_oshiage', '{押上線|おしあげせん}', '#0055a5', 'main', 'KS'],
    'r_chiba_line': ['ks_chiba', '{千葉線|ちばせん}', '#0055a5', 'main', 'KS'],
    'r_chihara_line': ['ks_chihara', '{千原線|ちはらせん}', '#0055a5', 'chihara', 'KS'],
    'r_kanamachi_line': ['ks_kanamachi', '{金町線|かなまちせん}', '#0055a5', 'main', 'KS'],
    'r_matsudo_line': ['ks_matsudo', '{松戸線|まつどせん}', '#ee86a7', 'main', 'KS'],
    'r_narita_airport_line': ['ks_sky', '{成田|なりた}スカイアクセス{線|せん}', '#ff7f00', 'sky', 'KS']},
    services=[['京成上野', '成田空港', 2], ['京成上野', '京成津田沼', 1], ['押上', '青砥', 2, {'aL': '西馬込'}], ['京成津田沼', 'ちはら台', 2], ['京成高砂', '京成金町', 2],
              ['京成上野', '成田空港', 1, {'via': ['成田湯川'], 'rapid': 'アクセス特急', 'pass': ['新三河島', '町屋', '千住大橋', '京成関屋', '堀切菖蒲園', 'お花茶屋']}], ['松戸', '京成津田沼', 2], ['京成成田', '東成田', 1]])
co('SOTETSU', ['o_sagami_railway'], {
    'r_sotetsu_main_line': ['so_main', '{相鉄本線|そうてつほんせん}', '#00539c', 'main', 'SO'],
    'r_izumino_line': ['so_izumino', 'いずみ{野線|のせん}', '#00539c', 'main', 'SO'],
    'r_sotetsu_shin_yokohama_line': ['so_shinyoko', '{相鉄新横浜線|そうてつしんよこはません}', '#00539c', 'main', 'SO']},
    services=[['横浜', '海老名', 3], ['横浜', '湘南台', 2, {'via': ['二俣川']}], ['新横浜', '海老名', 1, {'via': ['西谷']}], ['新横浜', '湘南台', 1, {'via': ['西谷', '二俣川']}]])
co('TX', ['o_metropolitan_intercity_railway_company'], {
    'r_tsukuba_express_line': ['tx_main', 'つくばエクスプレス', '#d6012a', 'main', 'TX']},
    services=[['秋葉原', 'つくば', 3], ['秋葉原', '守谷', 2]])
co('NISHITETSU', ['o_nishi_nippon_railroad'], {
    'r_tenjin_omuta_line': ['nt_tenjin', '{天神大牟田線|てんじんおおむたせん}', '#d7000f', 'main', 'T'],
    'r_dazaifu_line': ['nt_dazaifu', '{太宰府線|だざいふせん}', '#d7000f', 'main', 'D'],
    'r_kaizuka_line': ['nt_kaizuka', '{貝塚線|かいづかせん}', '#d7000f', 'main', 'K'],
    'r_amagi_line_nishi_nippon': ['nt_amagi', '{甘木線|あまぎせん}', '#d7000f', 'main', 'A']},
    services=[['西鉄福岡(天神)', '西鉄久留米', 2], ['西鉄福岡(天神)', '大牟田', 1], ['西鉄福岡(天神)', '西鉄二日市', 1], ['西鉄二日市', '太宰府', 2], ['貝塚', '西鉄新宮', 2], ['宮の陣', '甘木', 1]])

YFIX = {'下本郷': 'しもほんごう'}
# 名鉄:運賃の グループは 線の 区分(A 営業キロ、B ×1.15、C ×1.25)
co('MEITETSU', ['o_nagoya_railroad'], {
    'r_nagoya_main_line': ['mt_main', '{名古屋本線|なごやほんせん}', '#d61c3a', 'A', 'NH'],
    'r_toyokawa_line': ['mt_toyokawa', '{豊川線|とよかわせん}', '#d61c3a', 'C', 'TK'],
    'r_nishio_line': ['mt_nishio', '{西尾線|にしおせん}', '#d61c3a', 'B', 'GN'],
    'r_gamagori_line': ['mt_gamagori', '{蒲郡線|がまごおりせん}', '#d61c3a', 'B', 'GN'],
    'r_mikawa_line': ['mt_mikawa', '{三河線|みかわせん}', '#d61c3a', 'C', 'MU'],
    'r_toyota_line': ['mt_toyota', '{豊田線|とよたせん}', '#d61c3a', 'B', 'TT'],
    'r_tokoname_line': ['mt_tokoname', '{常滑線|とこなめせん}', '#d61c3a', 'B', 'TA'],
    'r_meitetsu_airport_line': ['mt_airport', '{空港線|くうこうせん}', '#d61c3a', 'B', 'TA'],
    'r_chikko_line': ['mt_chikko', '{築港線|ちっこうせん}', '#d61c3a', 'B', 'TA'],
    'r_kowa_line': ['mt_kowa', '{河和線|こうわせん}', '#d61c3a', 'B', 'KC'],
    'r_chita_new_line': ['mt_chita', '{知多新線|ちたしんせん}', '#d61c3a', 'C', 'KC'],
    'r_seto_line': ['mt_seto', '{瀬戸線|せとせん}', '#d61c3a', 'B', 'ST'],
    'r_komaki_line': ['mt_komaki', '{小牧線|こまきせん}', '#d61c3a', 'B', 'KM'],
    'r_inuyama_line': ['mt_inuyama', '{犬山線|いぬやません}', '#d61c3a', 'B', 'IY'],
    'r_kakamigahara_line': ['mt_kakami', '{各務原線|かかみがはらせん}', '#d61c3a', 'B', 'KG'],
    'r_hiromi_line': ['mt_hiromi', '{広見線|ひろみせん}', '#d61c3a', 'C', 'HM'],
    'r_tsushima_line': ['mt_tsushima', '{津島線|つしません}', '#d61c3a', 'B', 'TB'],
    'r_bisai_line': ['mt_bisai', '{尾西線|びさいせん}', '#d61c3a', 'C', 'TB'],
    'r_takehana_line': ['mt_takehana', '{竹鼻線|たけはなせん}', '#d61c3a', 'C', 'TH'],
    'r_hashima_line': ['mt_hashima', '{羽島線|はしません}', '#d61c3a', 'C', 'TH']},
    services=[['豊橋', '名鉄岐阜', 2], ['名鉄名古屋', '豊橋', 1], ['名鉄名古屋', '名鉄岐阜', 1], ['国府', '豊川稲荷', 1], ['新安城', '吉良吉田', 1], ['吉良吉田', '蒲郡', 1],
              ['知立', '碧南', 1], ['知立', '猿投', 1], ['赤池', '豊田市', 2], ['名鉄名古屋', '中部国際空港', 2, {'via': ['神宮前']}], ['名鉄名古屋', '河和', 1, {'via': ['太田川']}],
              ['名鉄名古屋', '内海', 1, {'via': ['富貴']}], ['太田川', '河和', 1], ['栄町', '尾張瀬戸', 3], ['上飯田', '犬山', 2], ['名鉄名古屋', '新鵜沼', 2, {'via': ['岩倉']}],
              ['名鉄岐阜', '新鵜沼', 2], ['犬山', '新可児', 1], ['新可児', '御嵩', 1], ['名鉄名古屋', '津島', 1, {'via': ['須ヶ口']}], ['弥富', '津島', 1], ['津島', '名鉄一宮', 1],
              ['名鉄一宮', '玉ノ井', 1], ['笠松', '新羽島', 1], ['大江', '東名古屋港', 1]])
co('HOKUSO', ['o_hokuso_railway'], {
    'r_hokuso_line': ['hk_main', '{北総線|ほくそうせん}', '#00a0e9', 'main', 'HS']},
    services=[['京成高砂', '印旛日本医大', 2, {'aL': '羽田空港第1・第2ターミナル'}], ['京成高砂', '印西牧の原', 1]])

RENAME = {'新線新宿': '新宿'}
# はしが 分岐点の 線の、ほんとうの 始まりの 駅(名前、よみ、次の 駅までの km)
START = {'r_enoshima_line_odakyu': ['相模大野', 'さがみおおの', 1.5], 'r_inuyama_line': ['東枇杷島', 'ひがしびわじま', 1.8]}
def other(e, n): return e['b'] if e['a'] == n else e['a']
def station_seq(rid, extra, ops):
    r = N.routes[rid]; line = r['line']
    pool = list(N.byline[line]) + [e for l in extra for e in N.byline[l]]
    liveok = lambda x: x in N.live and N.live[x][1] in ops
    p = None
    if r.get('seq'): p = N.seqpath(r)
    if p is None: p = N.path(r['from'], r['to'], [e for e in pool if liveok(e['id'])]) or N.path(r['from'], r['to'], pool)
    if p is None: return None
    seq = [r['from']]
    for x in p: seq.append(other(N.edges[x], seq[-1]))
    # 生きている いちばん 長い 区間
    best = None; cur = None
    for i, x in enumerate(p):
        if liveok(x):
            if cur is None: cur = [i, i + 1]
            cur[1] = i + 1
        else:
            if cur and (best is None or cur[1] - cur[0] > best[1] - best[0]): best = cur
            cur = None
    if cur and (best is None or cur[1] - cur[0] > best[1] - best[0]): best = cur
    if not best: return None
    nodes_ = seq[best[0]:best[1] + 1]; edges_ = p[best[0]:best[1]]
    out = []; k = 0.0
    for i, n_ in enumerate(nodes_):
        if i: k += N.km.get(edges_[i - 1], 0)
        nd = N.nodes.get(n_, {})
        if nd.get('kind') != 'station' or N.stopst.get((rid, n_)) == 'close_stop': continue
        nm, kana = N.nm(n_, line)
        if '旧' in nm: continue
        nm = nm.replace('（', '(').replace('）', ')')
        nm = RENAME.get(nm, nm)
        out.append([nm, kana, round(k, 2), n_])
    # はしが 分岐点(駅でない)なら、となりの 駅を つなぐ(相模大野分岐点 など)
    for end in (0, -1):
        n0 = nodes_[end]
        if N.nodes.get(n0, {}).get('kind') == 'station': continue
        best2 = None
        for e in N.edges.values():
            if n0 in (e['a'], e['b']) and e['id'] not in edges_:
                m = other(e, n0)
                if N.nodes.get(m, {}).get('kind') == 'station': best2 = (m, N.km.get(e['id'], 0))
        if best2:
            nm, kana = N.nm(best2[0])
            if end == 0: out = [[nm, kana, 0.0, best2[0]]] + [[a, b, round(c + best2[1], 2), d] for a, b, c, d in out]
            else: out = out + [[nm, kana, round(out[-1][2] + best2[1] + (k - out[-1][2]), 2), best2[0]]]
    if rid in START:
        nm, kana, d = START[rid]
        out = [x for x in out if x[0] not in ('小田急相模原', '西枇杷島', '東枇杷島')]
        out = [[nm, kana, out[0][2] - d, None]] + out
    return out

res = {}
for key, cf in C.items():
    lines = {}; yomi = {}
    for rid, (lid, name, color, grp, mk) in cf['lines'].items():
        st = station_seq(rid, cf['extra'].get(rid, []), set(cf['ops']))
        if not st: print('NG route', key, rid, file=sys.stderr); continue
        # 同じ 駅が 2回(大江戸線の 輪)→ 2つの 線に 分ける
        names = [s[0] for s in st]
        dup = next((j for j in range(1, len(names)) if names[j] in names[:j]), None)
        parts = [st] if dup is None else [st[:dup], st[dup - 1:]]
        for pi, part in enumerate(parts):
            t = 0.0; sta = []
            base = part[0][2]
            for i, (nm, kana, km, n_) in enumerate(part):
                if i: t += (km - part[i - 1][2]) * 1.15 + 0.6
                yomi[nm] = YFIX.get(nm) or kana or nm
                sta.append([nm, round((km - base) * 10), round(t)])
            lines[lid + ('' if pi == 0 else '_2')] = dict(name=name, color=color, grp=grp, mark=mk, sta=sta)
    res[key] = dict(lines=lines, yomi=yomi, services=cf['services'])
print(json.dumps(res, ensure_ascii=False, separators=(',', ':')))
