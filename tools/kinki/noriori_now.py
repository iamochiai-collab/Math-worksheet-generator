# noriori の data(CC BY-SA 4.0。駅名・キロ・よみは 事実の 情報)から、いまの 路線・駅・営業キロを 取り出す(じぶんで 書いた かんたんな 読み方)
import json, os, sys, heapq, collections, re
R = os.environ.get('NORIORI_DATA', 'noriori/data')  # git clone https://github.com/1window2/noriori の data
TODAY = '2026-12-07'
KEYS = {'operators':'id','edges':'id','nodes':'id','routes':'id','lines':'id','km':'edge','events':None,'names':('entity_type','id','lang','line','valid_from','valid_to')}
def rows(d):
    r = []
    if not os.path.isdir(d): return r
    for f in sorted(os.listdir(d)):
        if f.endswith('.yaml'):
            for l in open(os.path.join(d, f), encoding='utf-8'):
                if l.startswith('- '): r.append(json.loads(l[2:]))
    return r
def load(mod):
    r = rows(f'{R}/source/{mod}')
    key = KEYS[mod]
    k = (lambda x: tuple(x.get(f) for f in key)) if isinstance(key, tuple) else (lambda x: x[key])
    have = {k(x): i for i, x in enumerate(r)} if key else {}
    drop = set()
    for x in rows(f'{R}/overrides/source_patch/{mod}'):
        x = dict(x); op = x.pop('patch'); x.pop('why', None)
        if op == "add":
            r.append(x)
            if key: have[k(x)] = len(r) - 1
        elif op == 'replace': r[have[k(x)]] = x
        elif op == 'drop': drop.add(have[k(x)])
    return [x for i, x in enumerate(r) if i not in drop]
edges = {e['id']: e for e in load('edges')}
km = {x['edge']: x['km'] for x in load('km')}
for f in json.load(open(f'{R}/overrides/km_fix.json')):
    for e in edges.values():
        if {e['a'], e['b']} == {f['a'], f['b']}: km[e['id']] = f['km']
nodes = {n['id']: n for n in load('nodes')}
lines = {l['id']: l for l in load('lines')}
routes = {r['id']: r for r in load('routes')}
events = load('events')
for x in json.load(open(f'{R}/overrides/events_fix.json')):
    if 'add' in x: events.append(x['add'])
    elif 'match' in x:
        hit = [e for e in events if all(e.get(k) == v for k, v in x['match'].items())]
        if len(hit) == 1: hit[0].update(x.get('set', {}))
events.sort(key=lambda e: e.get('date') or '')
names = collections.defaultdict(list)
for n in load('names'):
    if n['entity_type'] == 'node' and n['lang'] == 'ja': names[n['id']].append(n)
def nm(nid, line=None):
    # いまの 名前。線ごとの 名前(line つき)は その 線の ときだけ。期間の ない ふつうの 名前を 先に
    ok = lambda n: (n.get('valid_from') or '0') <= TODAY and (n.get('valid_to') in (None, 'ongoing') or n['valid_to'] > TODAY)
    c = [n for n in names[nid] if ok(n) and n.get('line') == line and line] or [n for n in names[nid] if ok(n) and not n.get('line')] or names[nid]
    c = sorted(c, key=lambda n: (n.get('valid_from') or '0'))
    return (c[-1]['text'], c[-1].get('kana')) if c else (nid, None)
other = lambda e, n: e['b'] if e['a'] == n else e['a']
def path(a, b, S):
    g = collections.defaultdict(list)
    for e in S: g[e['a']].append(e); g[e['b']].append(e)
    pq = [(0, a)]; best = {a: 0}; prev = {}
    while pq:
        d, n = heapq.heappop(pq)
        if n == b: break
        if d > best.get(n, 1e12): continue
        for e in g[n]:
            m = other(e, n); nd = d + km.get(e['id'], 0) + 1e-4
            if nd < best.get(m, 1e12): best[m] = nd; prev[m] = (n, e); heapq.heappush(pq, (nd, m))
    if a != b and b not in prev: return None
    o = []; n = b
    while n != a: p, e = prev[n]; o.append(e['id']); n = p
    return o[::-1]
byline = collections.defaultdict(list)
for e in edges.values():
    if not e.get('alt'): byline[e.get('seed_line')].append(e)
def resolve(spec, line, route=None):
    out = []
    for sp in spec:
        if sp in edges: out.append(sp); continue
        m = re.match(r'^(n_[^.@]+)\.\.(n_[^.@]+)(?:@(\w+))?$', sp)
        if not m or m.group(3): continue
        a, b = m.group(1), m.group(2)
        # 計統(route)を 書いていない 出来事は、計統 だけの 線路(route_only)を 通らない(noriori の compile と 同じ)
        S = [e for e in byline[line] if not e.get('route_only') or e.get('route_only') == route]
        p = path(a, b, S)
        if p is None: p = path(a, b, list(edges.values()))
        if p: out += p
    return out
# いまの 線(edge → line, operator)
live = {}; opline = {}
for ev in events:
    if (ev.get('date') or '9') > TODAY: continue
    t = ev['type']
    if t == 'open':
        for x in resolve(ev['edges'], ev['line'], ev.get('route')): live[x] = [ev['line'], ev.get('operator')]
    elif t == 'close':
        for x in resolve(ev.get('edges', []), ev.get('line'), ev.get('route')): live.pop(x, None)
    elif t == 'suspend':
        for x in resolve(ev.get('edges', []), ev.get('line')): live.get(x, [0, 0, 0]).append('S') if x in live else None
    elif t == 'resume':
        for x in resolve(ev.get('edges', []), ev.get('line')):
            if x in live and live[x][-1] == 'S': live[x].pop()
    elif t == 'transfer':
        for x in resolve(ev.get('edges', []), ev.get('from', {}).get('line') or ev.get('line')):
            if x in live: live[x] = [ev['to'].get('line', live[x][0]), ev['to'].get('operator', live[x][1])] + live[x][2:]
# 駅の 開業・廃止(route ごと)
stopst = {}
sd = json.load(open(f'{R}/overrides/stop_dates.json'))
for ev in events:
    if (ev.get('date') or '9') > TODAY: continue
    if ev['type'] in ('open_stop', 'close_stop'): stopst[(ev['route'], ev['node'])] = ev['type']
for k, v in sd.items():
    if k.count('|') != 1: continue
    r_, n_ = k.split('|')
    if not isinstance(v, list) or not v: continue
    spans = v if isinstance(v[0], list) else [v]
    alive = any(s[0] and s[0] <= TODAY and (not s[1] or s[1] > TODAY) for s in spans if isinstance(s, list) and len(s) >= 2)
    stopst[(r_, n_)] = 'open_stop' if alive else 'close_stop'
def seqpath(r):
    # 計統に 駅の じゅん(seq)が あれば、そのとおりに 通る(大江戸線の 輪 など)
    line = r['line']; p = []
    for a_, b_ in zip(r['seq'], r['seq'][1:]):
        q = path(a_, b_, byline[line])
        if q is None: return None
        p += q
    return p
def extract(ops, use_seq=False):
    ops = set(ops)
    out = {}
    for rid, r in routes.items():
        line = r['line']
        if r.get('old'): continue
        # いま 走っている 線を 先に(古い 線路を 通らないように)。両はしが 廃止なら 古い 線路も 入れて さがし、生きている 区間を 取り出す
        p = (use_seq and r.get('seq') and seqpath(r)) or path(r['from'], r['to'], [edges[x] for x, v in live.items() if v[0] == line]) or path(r['from'], r['to'], byline[line])
        if p is None: continue
        ok = lambda x: x in live and live[x][0] == line and live[x][1] in ops and len(live[x]) == 2
        seq = [r['from']]
        for x in p: seq.append(other(edges[x], seq[-1]))
        # 生きている 区間ごとに 分ける
        segs = []; cur = None
        for i, x in enumerate(p):
            if ok(x):
                if cur is None: cur = [i]
                cur.append(i + 1)
            else:
                if cur: segs.append(cur)
                cur = None
        if cur: segs.append(cur)
        for si, sg in enumerate(segs):
            kms = [0.0]; sta = []
            for j in range(sg[0], sg[-1]):
                kms.append(round(kms[-1] + km.get(p[j], 0), 1))
            for n_, k_ in zip(seq[sg[0]:sg[-1] + 1], kms):
                nd = nodes.get(n_, {})
                if nd.get('kind') != 'station': continue
                if stopst.get((rid, n_)) == 'close_stop': continue
                t, kana = nm(n_, line)
                sta.append([t, kana, k_, n_])
            if len(sta) < 2: continue
            out[rid + ('' if si == 0 else f'#{si}')] = dict(line=line, type=lines[line].get('type'), name=lines[line]['name_ja'], kana=lines[line].get('kana'), op=live[p[sg[0]]][1], sta=sta)
    return out
if __name__ == '__main__':
    o = extract(sys.argv[1].split(','))
    for rid, v in o.items(): print(rid, v['name'], len(v['sta']), v['sta'][0][0], v['sta'][-1][0], v['sta'][-1][2])
