# JR 全国(JR東日本・東海・北海道・四国・九州と、近畿より 外の JR西日本)の 路線データを 作る。
# データは noriori(https://github.com/1window2/noriori の data。駅名・キロ・よみは 事実の 情報)。
# 幹線/地方交通線と 市内(特定都区市内)の 駅は ares(https://github.com/xkikeg/ares の data)から。
# 使い方: NORIORI_DATA=noriori/data python3 -I tools/kinki/4_jr.py ares/data > jr.json
#   出力は {co: {lines, yomi, city, services}}。co は JRE・JRC・JRH・JRS・JRK と JRW(近畿の KINKI に ない JR西日本の 線)
import csv, json, os, re, sys, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import noriori_now as N

ARES = (sys.argv[1] if len(sys.argv) > 1 else 'ares/data').rstrip('/') + '/'
OPS = {'JRE': 'o_jr_east', 'JRC': 'o_jr_central', 'JRH': 'o_jr_hokkaido', 'JRS': 'o_jr_shikoku', 'JRK': 'o_jr_kyushu', 'JRW': 'o_jr_west'}

# --- ares:線ごとの 幹線(1)/地方交通線(0)。会社の 表に あわせて 直す ---
MAIN = {}
for r in csv.reader(open(ARES + 'line.csv')):
    if not r or r[0].startswith('#') or r[0].startswith('linename'): continue
    MAIN[re.sub(r'\d$', '', r[0])] = MAIN.get(re.sub(r'\d$', '', r[0]), 0) or int(r[3] or 0)
MAIN.update({'赤羽': 1, '中央': 1, '常磐': 1, '山手': 1, '鹿児島': 1, '内子': 0, '予土': 0, '鳴門': 0, '徳島': 0, '牟岐': 0, '室蘭': 1, '石勝': 1, '函館': 1, '千歳': 1, '根室': 1})
def kind(name):
    k = re.sub(r'(本線|線)$', '', name)
    if k in MAIN: return 'kan' if MAIN[k] else 'chiho'
    print('幹線か わからない:', name, file=sys.stderr)
    return 'kan'

# --- ares:駅の 市内(1 札幌 2 仙台 3 東京都区内 5 横浜 6 名古屋 10 広島 11 北九州 12 福岡)と 山手線内 ---
ACITY = collections.defaultdict(set)
for r in csv.reader(open(ARES + 'station.csv')):
    if not r or r[0].startswith('#') or r[0].startswith('stationname'): continue
    name = re.sub(r'^（[^）]*）', '', r[0])
    c = int(r[4]) if r[4] else 0
    if r[5] == '1': c = 4  # 山手線内(東京都区内にも 入る)
    ACITY[name].add(c)

# --- KINKI(近畿の JR西日本)の 駅と 線(この 線の 上は 作らない) ---
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../src/generators/tokushi/part5b_trainnet.js'), encoding='utf-8').read()
KINKI = json.loads(re.search(r'const KINKI = (\{.*?\});\n', src, re.S).group(1))
KN = lambda s: re.sub(r'\(.*\)$', '', s).replace('ケ', 'ヶ')
KSTA = {KN(s[0]) for L in KINKI['lines'].values() for s in L['sta']}
# KINKI での 名前(同じ 名前の 駅は 線で 区別:柏原(関西本線)→柏原、柏原(福知山線)、下松(阪和線)→下松)
KNAME = {KN(s[0]): s[0] for L in KINKI['lines'].values() for s in L['sta']}
KFIX = {'柏原(関西本線)': '柏原', '柏原(福知山線)': '柏原(福知山線)', '下松(阪和線)': '下松', '上道(境線)': '上道(境線)'}
KEDGE = set()
for L in KINKI['lines'].values():
    for a, b in zip(L['sta'], L['sta'][1:]):
        KEDGE.add(frozenset((KN(a[0]), KN(b[0]))))

# いまは ない 駅(データに 残っている もの)
DROP = {'船小屋'}
PAL = ['#0072bc', '#e95c26', '#2e8b57', '#8b4513', '#c71585', '#1f8a70', '#d2691e', '#5b4aa6', '#b5495b', '#00a0e9', '#a0522d', '#3c8f3a', '#e0a400', '#1a5aa6']
# 廃止に なった 線路(close の あと open が ない)
CLOSED = set()
for ev in N.events:
    if (ev.get('date') or '9') > N.TODAY: continue
    if ev['type'] == 'open': CLOSED -= set(N.resolve(ev['edges'], ev['line'], ev.get('route')))
    elif ev['type'] == 'close': CLOSED |= set(N.resolve(ev.get('edges', []), ev.get('line'), ev.get('route')))
out = {}
for co, op in OPS.items():
    raw = N.extract([op])
    # 同じ 線が とちゅうで 切れて いるとき(ほかの 会社と 共用の 線路・データの 都合)、すきまが 20km までなら つなぐ
    base_of = lambda rid: rid.split('#')[0]
    VIA = {('七飯', '大沼'): '新函館北斗', ('陸前大塚', '陸前小野'): '野蒜'}
    groups = collections.defaultdict(list)
    for rid in raw: groups[base_of(rid)].append(rid)
    G = collections.defaultdict(dict)
    for v in raw.values():
        if v.get('type') != 'rail' or '新幹線' in v['name']: continue
        for x, y in zip(v['sta'], v['sta'][1:]):
            d_ = abs(y[2] - x[2]); G[x[3]][y[3]] = d_; G[y[3]][x[3]] = d_
    def linked(a, b):  # 会社の 線で a から b までの きょり(つながって いなければ とても 大きい)
        import heapq
        best_, pq = {a: 0}, [(0, a)]
        while pq:
            d_, n = heapq.heappop(pq)
            if n == b: return d_
            if d_ > best_.get(n, 1e12): continue
            for m, w in G[n].items():
                if d_ + w < best_.get(m, 1e12): best_[m] = d_ + w; heapq.heappush(pq, (d_ + w, m))
        return 1e12
    for b_, rids in groups.items():
        rids.sort(key=lambda r: int(r.split('#')[1]) if '#' in r else 0)
        if len(rids) < 2 or any('#' not in r for r in rids[1:]) is False and False: pass
        merged = raw[rids[0]]
        for r2 in rids[1:]:
            nx = raw[r2]
            a_, z_ = merged['sta'][-1][3], nx['sta'][0][3]
            km_ = lambda q: sum(N.km.get(x, 0) for x in q) if q else 1e9
            pe = N.path(a_, z_, [e for e in N.byline[merged['line']] if e['id'] not in CLOSED])  # 廃止に なった 線路は 通らない
            via_ = VIA.get((N.nm(a_)[0], N.nm(z_)[0]))  # 近道の 線路(藤城線 など)では なく 駅の ある ほうを 通る
            if via_:
                vn = next(n for n in N.nodes if N.nm(n)[0] == via_ and any(e['seed_line'] == merged['line'] for e in N.edges.values() if n in (e['a'], e['b'])))
                pe = N.path(a_, vn, N.byline[merged['line']]) + N.path(vn, z_, N.byline[merged['line']])
            if km_(pe) > 20:  # 会社の ほかの 線で 近くで つながって いなければ、廃止の しるしが あっても つなぐ(データの まちがい)
                p2 = N.path(a_, z_, N.byline[merged['line']]); lk = linked(a_, z_)
                pe = p2 if km_(p2) <= 20 and lk > km_(p2) * 3 else None
                if pe is None: print('つながない:', co, b_, merged['sta'][-1][0], nx['sta'][0][0], round(min(km_(p2), 9999), 1), round(min(lk, 9999), 1), file=sys.stderr)
            if pe is None or merged.get('type') != nx.get('type'): continue
            gap = km_(pe)
            seq = [a_]; add = []; k = merged['sta'][-1][2]
            for x in pe:
                n2 = N.other(N.edges[x], seq[-1]); seq.append(n2); k = round(k + N.km.get(x, 0), 1)
                if n2 != z_:
                    t_, kana_ = N.nm(n2, merged['line'])
                    add.append([t_, kana_, k, n2])
            off = k - nx['sta'][0][2]
            print('つないだ:', co, b_, merged['sta'][-1][0], '〜', nx['sta'][0][0], round(gap, 1), 'km', file=sys.stderr)
            merged = dict(merged, sta=merged['sta'] + add + [[s_[0], s_[1], round(s_[2] + off, 1), s_[3]] for s_ in nx['sta']])
            raw[rids[0]] = merged
            del raw[r2]
    # その 計統だけの 線路(route_only)を 通る 線(品鶴線・埼京線・尾久まわり)は、その 線路で 作りなおす
    RO = {'r_tokaido_main_line_shinagawa_tsurumi': 'JRE', 'r_tohoku_main_line_akabane_omiya': 'JRE', 'r_tohoku_main_line_nippori_akabane': 'JRE', 'r_chuo_main_line_okaya_shiojiri': 'JRE',
          'r_kagoshima_main_line_sendai_kagoshima': 'JRK', 'r_nagasaki_main_line_kikitsu_urakami': 'JRK', 'r_hakodate_main_line_onuma_mori': 'JRH'}
    for rid_ in [r for r, c in RO.items() if c == co]:
        if rid_ not in raw:
            sib = next((v for v in raw.values() if v.get('line') == N.routes[rid_]['line']), None)
            if sib: raw[rid_] = {k: v for k, v in sib.items() if k != 'sta'}
            else: continue
        r_ = N.routes[rid_]; ln = r_['line']
        ro = [e for e in N.byline[ln] if e.get('route_only') == rid_]
        pe = N.path(r_['from'], r_['to'], ro)
        if not pe: print('作りなおせない:', rid_, file=sys.stderr); continue
        seq = [r_['from']]; k = 0.0; sta = [list(N.nm(seq[0], ln)) + [0.0, seq[0]]]
        for x in pe:
            seq.append(N.other(N.edges[x], seq[-1])); k = round(k + N.km.get(x, 0), 1)
            if N.stopst.get((rid_, seq[-1])) == 'close_stop': continue
            t_, kana_ = N.nm(seq[-1], ln); sta.append([t_, kana_, k, seq[-1]])
        raw[rid_] = dict(raw[rid_], sta=sta)
        print('作りなおした:', rid_, ' '.join(x[0] for x in sta), file=sys.stderr)
    # データで 切れて いるが 本当は 走って いる 区間を 足す(根室本線 野花南〜富良野)
    for co_, rid_, x_, y_ in [('JRH', 'r_nemuro_main_line', '野花南', '富良野')]:
        if co_ != co: continue
        ln = N.routes[rid_]['line']
        nx_ = lambda t: next(n for n in N.nodes if N.nm(n)[0] == t)
        pe = N.path(nx_(x_), nx_(y_), N.byline[ln]); seq = [nx_(x_)]; k = 0.0; sta = [[x_, N.nm(seq[0], ln)[1], 0.0, seq[0]]]
        for x in pe:
            seq.append(N.other(N.edges[x], seq[-1])); k = round(k + N.km.get(x, 0), 1)
            t_, kana_ = N.nm(seq[-1], ln); sta.append([t_, kana_, k, seq[-1]])
        raw[rid_ + '#fix'] = dict(raw[rid_], sta=sta)
        print('足した:', co, x_, '〜', y_, k, 'km', file=sys.stderr)
    # 新幹線・貨物線・博多南線・BRT は 入れない。長い 線から 先に(同じ 線路が 2つの 線に 出るとき 先の ほうに する)
    rs = [(rid, v) for rid, v in raw.items() if v.get('type') == 'rail' and '新幹線' not in v['name'] and 'freight' not in rid and '貨物' not in v['name'] and '博多南' not in v['name'] and '臨港' not in v['name']]
    rs.sort(key=lambda x: (-len(x[1]['sta']), x[0]))
    # 駅の 名前:同じ 会社に 同じ 名前の ちがう 駅が あれば「名前(線)」
    grp = lambda n: N.nodes.get(n, {}).get('group') or n
    first = {}
    isst = lambda n_, nm: N.nodes.get(n_, {}).get('kind', 'station') == 'station' and '旧' not in N.nodes.get(n_, {}).get('export_name', '') and '旧' not in nm and nm not in DROP and not nm.endswith('信号場')
    for rid, v in rs:
        for nm, kana, km, n_ in v['sta']:
            if not isst(n_, nm): continue
            first.setdefault(grp(n_), (nm, v['name']))
    byname = collections.defaultdict(set)
    for g, (nm, ln) in first.items(): byname[nm].add(g)
    key = {g: (nm if len(byname[nm]) == 1 else f'{nm}({ln})') for g, (nm, ln) in first.items()}
    if co == 'JRW':  # 近畿の 駅は KINKI と 同じ 名前に
        key = {g: KFIX.get(k, KNAME.get(KN(k), k) if '(' not in k else k) for g, k in key.items()}
    seen = set(); lines = {}; yomi = {}; city = {}; services = []
    pid = collections.Counter()
    for rid, v in rs:
        st = [(key[grp(n_)], kana, km) for nm, kana, km, n_ in v['sta'] if isst(n_, nm)]
        # まだ ない 線路だけを つなげて 1本の 線に する(近畿の JR西日本の 線路も のぞく)
        runs, cur = [], []
        for a, b in zip(st, st[1:]):
            e = frozenset((a[0], b[0]))
            skip = e in seen or (co == 'JRW' and (frozenset((KN(a[0]), KN(b[0]))) in KEDGE or (KN(a[0]) in KSTA and KN(b[0]) in KSTA)))
            if skip:
                if len(cur) > 1: runs.append(cur)
                cur = []
                continue
            seen.add(e)
            if not cur: cur = [a]
            cur.append(b)
        if len(cur) > 1: runs.append(cur)
        for run in runs:
            base = re.sub(r'[^a-z0-9]', '', rid.replace('r_', '').replace('_line', '').replace('_main', ''))[:10]
            pid[base] += 1
            lid = f'{co.lower()}_{base}{pid[base] if pid[base] > 1 else ""}'
            k0 = run[0][2]; t = 0.0; sta = []
            for i, (nm, kana, km) in enumerate(run):
                if i: t += abs(km - run[i - 1][2]) * 1.15 + 0.6
                sta.append([nm, round(abs(km - k0) * 10), round(t)])
                if kana: yomi[nm] = kana
                c = ACITY.get(re.sub(r'\(.*\)$', '', nm))
                if c and len(c) == 1 and list(c)[0]: city[nm] = list(c)[0]
            # キロが 前後で ぎゃくに なっていたら(まちがい)とばす
            if any(sta[i + 1][1] <= sta[i][1] for i in range(len(sta) - 1)):
                print('キロが おかしい:', co, rid, run[0][0], run[-1][0], file=sys.stderr)
                continue
            name = v['name']; kn = v.get('kana') or ''
            lines[lid] = dict(name=f'{{{name}|{kn}}}' if kn and re.search(r'[一-龥々]', name) else name, color=PAL[len(lines) % len(PAL)], kind=kind(name), sta=sta)
    # 電車(線ごと)。120km より 長い 線は、ほかの 線と 分かれる 駅(なければ どこでも)で 60〜120km ごとに 切る
    deg = collections.Counter()
    nb = collections.defaultdict(set)
    for L in lines.values():
        for a, b in zip(L['sta'], L['sta'][1:]): nb[a[0]].add(b[0]); nb[b[0]].add(a[0])
    for L in lines.values():
        for x in (L['sta'][0][0], L['sta'][-1][0]): deg[x] += 1
    major = lambda x: len(nb[x]) >= 3 or deg[x] >= 1
    for lid, L in lines.items():
        sta = L['sta']
        cuts = [0]
        while sta[-1][1] - sta[cuts[-1]][1] > 1200:
            i0 = cuts[-1]
            cand = [j for j in range(i0 + 1, len(sta)) if 600 <= sta[j][1] - sta[i0][1] <= 1200]
            good = [j for j in cand if major(sta[j][0])]
            j = (good or cand or [next(j for j in range(i0 + 1, len(sta)) if sta[j][1] - sta[i0][1] > 1200)])[-1]
            cuts.append(j)
        cuts.append(len(sta) - 1)
        for a, b in zip(cuts, cuts[1:]):
            if b > a: services.append([sta[a][0], sta[b][0], 2, {'line': lid}])
    # 新しい 駅(ares に ない)の 市内:線の 前と 後の 駅が 同じ 市なら その 市
    for L in lines.values():
        for i in range(1, len(L['sta']) - 1):
            nm = L['sta'][i][0]
            if nm in city: continue
            p, q = city.get(L['sta'][i - 1][0]), city.get(L['sta'][i + 1][0])
            if p and p == q: city[nm] = p
    out[co] = dict(lines=lines, yomi=yomi, city=city, services=services)
    print(co, '線', len(lines), '駅', len({s[0] for L in lines.values() for s in L['sta']}), '電車', len(services), file=sys.stderr)
print(json.dumps(out, ensure_ascii=False, separators=(',', ':')))
