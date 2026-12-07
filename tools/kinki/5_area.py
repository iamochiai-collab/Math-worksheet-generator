# 駅を 都道府県・市区町村に わける(電車に乗ろうの「駅を 地図で えらぶ」用)と、えらぶ 画面の 日本地図
#   NORIORI_DATA=noriori/data python3 -I tools/kinki/5_area.py sta_dump.json N03-21_210101.json > area.json
#   sta_dump.json:part5b の 駅(scratch の dumpsta.js で 書き出す)。N03:国土数値情報 行政区域(smartnews-smri/japan-topography の s0010)
# 駅の 場所は noriori の 座標。同じ 名前の 駅が いくつか あるときは、となりの 駅に 近い ほう。
import json, sys, os, re, math
sys.path.insert(0, os.path.dirname(__file__))
import noriori_now as N
from shapely.geometry import shape, Point
from shapely.strtree import STRtree
from shapely.ops import unary_union

sta = json.load(open(sys.argv[1]))
n03 = json.load(open(sys.argv[2]))
pos = {}
for line in open(os.path.join(N.R, 'source/positions/positions.yaml'), encoding='utf-8'):
    if line.startswith('- {'):
        r = json.loads(line[2:])
        pos[r['node']] = (r['lon'], r['lat'])
cand = {}
for n, v in N.nodes.items():
    if n not in pos: continue
    nm = N.nm(n)[0]
    cand.setdefault(nm, []).append(n)
def names(x):
    b = re.sub(r'\(.*?\)$', '', x)
    return [b, re.sub(r'^JR', '', b), 'JR' + b, b.replace('ヶ', 'ケ'), b.replace('ケ', 'ヶ')]
P = {}
for s in sta:
    cs = []
    for nm in names(s['name']):
        cs = cand.get(nm, [])
        if cs: break
    s['cs'] = cs
    if len(cs) == 1: P[(s['co'], s['k'])] = pos[cs[0]]
bykey = {(s['co'], s['k']): s for s in sta}
for _ in range(30):
    ch = False
    for s in sta:
        key = (s['co'], s['k'])
        if key in P: continue
        nb = [P[(s['co'], x)] for x in s['nb'] if (s['co'], x) in P]
        if not nb: continue
        cx, cy = sum(p[0] for p in nb) / len(nb), sum(p[1] for p in nb) / len(nb)
        if s['cs']:
            best = min(s['cs'], key=lambda n: (pos[n][0] - cx) ** 2 + (pos[n][1] - cy) ** 2)
            P[key] = pos[best]
        else:
            P[key] = (cx, cy)
            print('座標なし(となりの まんなか):', s['key'], file=sys.stderr)
        ch = True
    if not ch: break
# 市区町村(政令市は 市。東京の 区は 区)
polys, info = [], []
for f in n03['features']:
    p = f['properties']
    if not f['geometry']: continue
    code = p['N03_007'] or ''
    pref = p['N03_001']
    muni = p['N03_003'] if (p['N03_003'] or '').endswith('市') else (p['N03_004'] or p['N03_003'] or '')
    polys.append(shape(f['geometry'])); info.append((code[:2], pref, muni))
tree = STRtree(polys)
PREF = {}
AREA = {}
miss = 0
for s in sta:
    key = (s['co'], s['k'])
    if key not in P: miss += 1; print('場所 わからず:', s['key'], file=sys.stderr); continue
    pt = Point(P[key])
    hit = [i for i in tree.query(pt) if polys[i].contains(pt)]
    if not hit:
        i = min(tree.query(pt.buffer(0.05)) if len(tree.query(pt.buffer(0.05))) else range(len(polys)), key=lambda i: polys[i].distance(pt))
        hit = [i]
    pc, pref, muni = info[hit[0]]
    PREF[pc] = pref
    AREA.setdefault(pc, {}).setdefault(muni, []).append(s['key'])
# 地図:県ごとに まとめて 単純に して、SVG の 道に する(沖縄は 左上に うつす)
bypref = {}
for g, (pc, pref, muni) in zip(polys, info): bypref.setdefault(pc, []).append(g)
X0, X1, Y0, Y1 = 128.4, 146.0, 30.0, 45.6
W = 600.0
sc = W / (X1 - X0)
OKI = (6.0, 13.0)  # 沖縄を 日本海の 左上へ うつす(わくで かこむ)
def proj(x, y, pc):
    if pc == '47': x, y = x + OKI[0], y + OKI[1]
    return ((x - X0) * sc * math.cos(math.radians(37)), (Y1 - y) * sc)
MAP, allp = {}, []
for pc, gs in sorted(bypref.items()):
    u = unary_union(gs).simplify(0.03, preserve_topology=True)
    geoms = getattr(u, 'geoms', [u])
    d = []
    for g in geoms:
        c = g.centroid
        if pc != '47' and (g.area < 0.004 or c.y < 30.5 or c.x > 146): continue  # 小笠原・奄美などの 遠い 島は のせない
        if pc == '47' and (g.area < 0.002 or c.x > 129.5): continue
        pts = [proj(x, y, pc) for x, y in g.exterior.coords]
        allp += pts
        d.append('M' + 'L'.join(f'{x:.0f},{y:.0f}' for x, y in pts) + 'Z')
    MAP[pc] = ''.join(d)
xs, ys = [p[0] for p in allp], [p[1] for p in allp]
VB = [math.floor(min(xs)) - 4, math.floor(min(ys)) - 4, math.ceil(max(xs) - min(xs)) + 8, math.ceil(max(ys) - min(ys)) + 8]
op = [proj(x, y, '47') for x, y in [(122.9, 24.0), (128.4, 27.0)]]
OKIBOX = [round(op[0][0]) - 4, round(op[1][1]) - 4, round(op[1][0] - op[0][0]) + 8, round(op[0][1] - op[1][1]) + 8]
for pc in AREA:
    for m in AREA[pc]: AREA[pc][m].sort()
print('駅', len(sta), '場所なし', miss, file=sys.stderr)
json.dump({'pref': PREF, 'area': AREA, 'map': MAP, 'vb': VB, 'oki': OKIBOX}, sys.stdout, ensure_ascii=False, separators=(',', ':'))
