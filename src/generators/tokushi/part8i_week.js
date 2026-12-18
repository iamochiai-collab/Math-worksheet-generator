// 週の アイデア(2026/12/17 木曜の アイデア 1〜4。12/18 先生「つくって」)
//  - t.mirror   はんぶんを かこう(かがみの かたち)。★1 ますを ぬる・★2 線で かく・★3 ななめの 線や、よこの おりめも
//  - t.cubes    つみきの かず。★1 ぜんぶ 見える・★2 かくれた つみき・★3 3だん(さいだい 3×3×3)
//  - t.arrows   やじるしで すすもう。★1 みじかい めいれい・★2 ながい めいれい・★3 めいれいを じぶんで 書く(かべを よける)
//  - t.vending  じどうはんばいき・けんばいきで かおう(2026/12/18 先生:お金の 絵を 入れる・3もんに・★3は「おせる ボタン」)
// どれも 1まいで おわる(onePage)。noAll:「ぜんぶ」には 入れない(まえの 番号が かわらない ように)
var gradeTopicAdds = typeof gradeTopicAdds !== "undefined" ? gradeTopicAdds : [];
(() => {
  const RED = "#d7263d", GRAY = "#9e9e9e";
  const line = (x1, y1, x2, y2, o = {}) => ({ t: "line", x1, y1, x2, y2, w: 0.5, cap: "butt", lead: true, ...o });
  const rect = (x, y, w, h, o = {}) => ({ t: "poly", pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], w: 0.5, fill: "none", lead: true, ...o });
  const txt = (x, y, s, size, o = {}) => ({ t: "text", x, y, s: String(s), size, halo: false, ...o });
  const key = (x, y, s, size = 6, o = {}) => txt(x, y, s, size, { color: RED, bold: true, ...o });
  const ring = (cx, cy, r, o = {}) => ({ t: "circle", cx, cy, r, w: 0.9, color: RED, fill: "none", lead: true, ...o });
  const draw = (W, H, items) => ({ type: "draw", w: W, h: H, items: items.filter(Boolean), scaleK: 1 });
  const pick = (p, k, def) => p[k] && p[k] !== "auto" ? p[k] : def;
  const numOf = (x, y, n) => [{ t: "circle", cx: x, cy: y, r: 3.6, w: 0.5, fill: "white", lead: true }, txt(x, y + 1.6, n, 4.4, { bold: true })];
  const S3 = { basic: { set: "basic" }, normal: { set: "normal" }, challenge: { set: "challenge" } };
  const W = 176;
  const base = (id) => ({ id, instruction: null, defaults: { set: "basic" }, levels: S3 });
  const out = (H, items, keys, o) => ({ noAnswerBox: true, paper: true, wide: true, figCenter: true, workspace: { type: "none" },
    figure: draw(W, H, items), answer: { display: "", figure: draw(W, H, [...items, ...keys]) }, ...o });

  // ===================== 1 はんぶんを かこう =====================
  // ぬる 絵:おりめ(右はし)に くっつく 左はんぶん。1行 = 1だん、# を ぬる(5ます×6だん)
  const FILL_ART = {
    "ハート": [".##..", "####.", "#####", ".####", "..###", "....#"],
    "いえ": ["....#", "...##", "..###", ".####", ".##..", ".##.."],
    "き": ["...##", "..###", ".####", "#####", "....#", "....#"],
    "ロボット": ["..###", "..#.#", "..###", "#####", ".####", "..##."],
    "ちょう": ["#...#", "##..#", "#####", ".####", "##..#", "#...#"],
    "きのこ": ["...##", ".####", "#####", "#####", "...##", "...##"],
    "さかな": ["...##", "..###", ".##.#", ".####", "..###", ".#.##"],
    "かさ": ["....#", "..###", ".####", "#####", "....#", "....#"],
    "コップ": ["#####", "##...", ".####", ".####", "..###", "..###"],
    "カニ": ["#....", "##..#", ".#.##", ".####", "#####", ".#.#."]
  };
  // 線の 絵:[おりめからの はなれ, 上からの だん] を じゅんに つなぐ。さいしょと さいごは おりめの 上(はなれ 0)
  const LINE_EASY = {
    "いえ": [[0, 0], [4, 3], [3, 3], [3, 6], [0, 6]],
    "ダイヤ": [[0, 0], [3, 3], [0, 6]],
    "はこ": [[0, 1], [4, 1], [4, 5], [0, 5]],
    "やじるし": [[0, 0], [4, 3], [2, 3], [2, 6], [0, 6]],
    "ふね": [[0, 3], [5, 3], [3, 6], [0, 6]],
    "ビル": [[0, 0], [2, 0], [2, 2], [4, 2], [4, 6], [0, 6]],
    "コップ": [[0, 0], [4, 0], [3, 6], [0, 6]]
  };
  const LINE_HARD = {
    "ほし": [[0, 0], [1, 2], [4, 2], [2, 4], [3, 6], [0, 5]],
    "き": [[0, 0], [3, 2], [1, 2], [4, 4], [1, 4], [1, 6], [0, 6]],
    "ハート": [[0, 1], [2, 0], [4, 1], [4, 3], [0, 6]],
    "ロケット": [[0, 0], [2, 2], [2, 4], [4, 6], [1, 5], [0, 5]],
    "ちょう": [[0, 2], [4, 0], [5, 2], [1, 3], [4, 4], [3, 6], [0, 4]],
    "おうかん": [[0, 1], [2, 3], [4, 0], [5, 6], [0, 6]],
    "さかな": [[0, 0], [3, 2], [3, 4], [1, 5], [3, 6], [0, 6]]
  };
  const MIR = { basic: { how: "fill", axis: "v" }, normal: { how: "line", art: LINE_EASY, axis: "v" }, challenge: { how: "line", art: LINE_HARD, axis: "mix" } };
  const tMirror = {
    ...base("t.mirror"),
    generate(rng, p) {
      const lv = MIR[p.set] || MIR.basic, how = pick(p, "how", lv.how), side = pick(p, "side", "left");
      const ax0 = pick(p, "axis", lv.axis);
      const art = how === "fill" ? FILL_ART : lv.art || LINE_EASY;
      const names = rng.shuffle(Object.keys(art)).slice(0, 2);
      const C = 5, R = 6, cell = 14, items = [], keys = [], figs = [];
      let y0 = 12;
      names.forEach((nm, i) => {
        const hz = ax0 === "h" || (ax0 === "mix" && i === 1); // よこの おりめ:上が みほん、下に かく
        // よこの おりめは 5だん×2 で たかく なるので ますを すこし 小さく
        const c = hz ? 9.6 : cell, gw = hz ? R * c : C * 2 * c, gh = hz ? C * 2 * c : R * c;
        const x0 = (W - gw) / 2;
        // (はなれ d, だん r) → 紙の 上の ばしょ。given = みほんの がわ
        const P = (d, r, given) => {
          if (hz) return [x0 + r * c, y0 + (C + (given ? -d : d)) * c];
          const s = (side === "left") === given ? -1 : 1;
          return [x0 + (C + s * d) * c, y0 + r * c];
        };
        items.push(...numOf(5, y0 + 2, i + 1));
        if (how === "fill") {
          art[nm].forEach((row, r) => [...row].forEach((ch, q) => {
            if (ch !== "#") return;
            const d = C - q, box = (g) => { const a = P(d, r, g), b = P(d - 1, r + 1, g); return rect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), c, c, g ? { w: 0, fill: "#bdbdbd" } : { w: 0, fill: "#f4a3ad" }); };
            items.push(box(true)); keys.push(box(false));
          }));
        }
        for (let a = 0; a <= (hz ? R : C * 2); a++) items.push(line(x0 + a * c, y0, x0 + a * c, y0 + gh, { w: 0.3, color: "#8a8a8a" }));
        for (let a = 0; a <= (hz ? C * 2 : R); a++) items.push(line(x0, y0 + a * c, x0 + gw, y0 + a * c, { w: 0.3, color: "#8a8a8a" }));
        if (how === "line") {
          const path = art[nm], poly = (g, o) => ({ t: "poly", open: true, pts: path.map(([d, r]) => P(d, r, g)), lead: true, ...o });
          items.push(poly(true, { w: 1.3 })); keys.push(poly(false, { w: 1.3, color: RED }));
          for (const [d, r] of path) { const [x, y] = P(d, r, true); items.push({ t: "dot", x, y, r: 1.1 }); }
        }
        // おりめ(ふとい 点線)
        items.push(hz ? line(x0 - 6, y0 + C * c, x0 + gw + 6, y0 + C * c, { w: 0.9, dash: "dash", color: "#333" }) : line(x0 + C * c, y0 - 5, x0 + C * c, y0 + gh + 5, { w: 0.9, dash: "dash", color: "#333" }));
        items.push(hz ? txt(x0 + gw + 8, y0 + C * c + 1.4, "おりめ", 3.6, { anchor: "start" }) : txt(x0 + C * c, y0 - 6.5, "おりめ", 3.6));
        figs.push({ nm, hz, c });
        y0 += gh + 20;
      });
      const H = y0 - 12;
      return out(H, items, keys, {
        key: `mir:${how}:${side}:${figs.map((f) => f.nm + (f.hz ? "h" : "v")).join(",")}`, softKey: `mir:${how}`,
        text: how === "fill" ? "おりめで おると ぴったり かさなるように、はんたいがわの ますを ぬりましょう。" : "おりめで おると ぴったり かさなるように、はんたいがわに {線|せん}を かきましょう。",
        meta: { how, figs }
      });
    },
    verify(pr) {
      const { how, figs } = pr.meta;
      if (figs.length !== 2 || figs[0].nm === figs[1].nm) return "おなじ 絵が 2つ";
      for (const f of figs) {
        if (how === "fill") { const a = FILL_ART[f.nm]; if (a.length !== 6 || a.some((r) => r.length !== 5)) return "絵の ますが ちがう"; if (!a.some((r) => r[4] === "#")) return "おりめに ついて いない"; }
        else { const a = LINE_EASY[f.nm] && LINE_HARD[f.nm] ? LINE_EASY[f.nm] : LINE_EASY[f.nm] || LINE_HARD[f.nm]; if (a[0][0] !== 0 || a[a.length - 1][0] !== 0) return "線が おりめに ついて いない"; if (a.some(([d, r]) => d < 0 || d > 5 || r < 0 || r > 6)) return "ますの 外"; }
      }
      return pr.answer.figure.items.length > pr.figure.items.length ? null : "答えが ない";
    }
  };

  // ===================== 2 つみきの かず =====================
  // h[x][y] = その ばしょの たかさ。x は 右てまえ、y は 左てまえ。てまえほど ひくく する(見えない つみきの 数が はっきり きまる)
  const sumH = (h) => h.flat().reduce((a, b) => a + b, 0);
  const at = (h, x, y) => (h[x] && h[x][y]) || 0;
  // 上・右てまえ・左てまえの どれかが あいて いれば 見える
  const hiddenOf = (h) => { let n = 0; h.forEach((r, x) => r.forEach((v, y) => { for (let z = 0; z < v; z++) if (z < v - 1 && at(h, x + 1, y) > z && at(h, x, y + 1) > z) n++; })); return n; };
  const CUBE = {
    basic: { X: 3, Y: 2, Z: 2, n: [2, 6], hid: [0, 0] },
    normal: { X: 3, Y: 3, Z: 2, n: [5, 10], hid: [1, 2] },
    challenge: { X: 3, Y: 3, Z: 3, n: [9, 18], hid: [1, 6] }
  };
  function makeStack(rng, L, hid) {
    for (let t = 0; t < 4000; t++) {
      const h = Array.from({ length: L.X }, () => Array(L.Y).fill(0));
      for (let x = 0; x < L.X; x++) for (let y = 0; y < L.Y; y++) {
        const top = Math.min(L.Z, x ? h[x - 1][y] : L.Z, y ? h[x][y - 1] : L.Z);
        h[x][y] = x || y ? rng.int(0, top) : rng.int(1, top);
      }
      const n = sumH(h), k = hiddenOf(h);
      if (n < L.n[0] || n > L.n[1] || k < hid[0] || k > hid[1]) continue;
      return h;
    }
    throw new Error("つみきが 作れない");
  }
  function cubeItems(h, cx, yTop, boxH, s) {
    const ux = s * 0.866, uy = s * 0.5;
    // まず だいたいの 大きさを しらべて まん中に おく
    const pt = (x, y, z) => [(x - y) * ux, (x + y) * uy - z * s];
    const all = [];
    h.forEach((r, x) => r.forEach((v, y) => { if (v) for (const [a, b, c] of [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, v], [1, 0, v], [0, 1, v]]) all.push(pt(x + a, y + b, c)); }));
    const x0 = Math.min(...all.map((q) => q[0])), x1 = Math.max(...all.map((q) => q[0])), y1 = Math.max(...all.map((q) => q[1]));
    const ox = cx - (x0 + x1) / 2, oy = yTop + boxH - y1;
    const face = (pts, fill) => ({ t: "poly", pts: pts.map(([x, y, z]) => { const q = pt(x, y, z); return [q[0] + ox, q[1] + oy]; }), w: 0.6, fill, lead: true });
    const items = [];
    for (let x = 0; x < h.length; x++) for (let y = 0; y < h[0].length; y++) for (let z = 0; z < h[x][y]; z++) {
      if (at(h, x, y + 1) <= z) items.push(face([[x, y + 1, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]], "#e2e2e2"));
      if (at(h, x + 1, y) <= z) items.push(face([[x + 1, y, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x + 1, y, z + 1]], "#b9b9b9"));
      if (z === h[x][y] - 1) items.push(face([[x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]], "#ffffff"));
    }
    return items;
  }
  const tCubes = {
    ...base("t.cubes"),
    generate(rng, p) {
      const L = CUBE[p.set] || CUBE.basic, hd = pick(p, "hid", "lv");
      const hid = hd === "none" ? [0, 0] : hd === "some" ? [1, L.Z === 3 ? 6 : 2] : L.hid;
      const LL = { ...L, Y: hid[0] ? 3 : L.Y, n: hid[0] ? [Math.max(4, L.n[0]), Math.max(10, L.n[1])] : L.n };
      if (!hid[1]) LL.n = [Math.min(4, L.n[0]), Math.min(9, L.n[1])]; // かくれた つみきが ない つみ方は 9こ くらいまで
      const N = Number(pick(p, "per", p.set === "basic" ? "6" : "4")), cols = 2, rows = N / 2;
      const stacks = [], used = new Set(), cnt = {};
      for (let t = 0; stacks.length < N && t < 800; t++) {
        const h = makeStack(rng, LL, hid), k = JSON.stringify(h), n = sumH(h);
        if (used.has(k) || (cnt[n] || 0) >= 2) continue;
        used.add(k); cnt[n] = (cnt[n] || 0) + 1; stacks.push(h);
      }
      if (stacks.length < N) throw new Error("つみきが たりない");
      const items = [], keys = [], cw = W / cols, ch = 212 / rows, figH = ch - 26;
      const size = Math.min(13, figH / (LL.Z + (LL.X + LL.Y) / 2), (cw - 10) / ((LL.X + LL.Y) * 0.866));
      stacks.forEach((h, i) => {
        const c = i % cols, r = Math.floor(i / cols), x = c * cw, y = 2 + r * ch;
        items.push(...numOf(x + 6, y + 5, i + 1), ...cubeItems(h, x + cw / 2, y, figH, size));
        items.push(rect(x + cw / 2 - 16, y + figH + 4, 28, 15, { w: 0.7 }), txt(x + cw / 2 + 18, y + figH + 14, "こ", 6));
        keys.push(key(x + cw / 2 - 2, y + figH + 15, sumH(h), 9));
        if (r) items.push(line(2, y - 2.5, W - 2, y - 2.5, { w: 0.25, color: "#bbb" }));
      });
      return out(216, items, keys, {
        key: `cub:${stacks.map((h) => h.map((r) => r.join("")).join("-")).join(",")}`, softKey: `cub:${p.set}`,
        text: hid[1] ? "つみきは なんこ ありますか。かくれて {見|み}えない つみきも かぞえましょう。" : "つみきは なんこ ありますか。",
        meta: { stacks, hid }
      });
    },
    verify(pr) {
      for (const h of pr.meta.stacks) {
        h.forEach((r, x) => r.forEach((v, y) => { if (at(h, x + 1, y) > v || at(h, x, y + 1) > v) throw new Error("てまえが 高い"); }));
        const k = hiddenOf(h);
        if (k < pr.meta.hid[0] || k > pr.meta.hid[1]) return "かくれた 数が ちがう";
      }
      const red = pr.answer.figure.items.filter((i) => i.color === RED && i.t === "text").map((i) => Number(i.s));
      return red.join() === pr.meta.stacks.map(sumH).join() ? null : "数が ちがう";
    }
  };

  // ===================== 3 やじるしで すすもう =====================
  const DIR = { U: [0, -1, "うえ", "↑"], D: [0, 1, "した", "↓"], L: [-1, 0, "ひだり", "←"], R: [1, 0, "みぎ", "→"] };
  const GOAL = [["apple", "りんご"], ["banana", "バナナ"], ["strawberry", "いちご"], ["dog", "いぬ"], ["cat", "ねこ"], ["rabbit", "うさぎ"], ["fish", "さかな"], ["flower", "はな"], ["star", "ほし"], ["car", "くるま"], ["donut", "ドーナツ"], ["onigiri", "おにぎり"], ["soccerball", "ボール"], ["tree", "き"], ["umbrella", "かさ"]]
    .filter(([k]) => typeof ILLUST !== "undefined" && ILLUST[k]);
  const ill = (k, cx, cy, s) => { const im = ILLUST[k], q = Math.min(s / im.w, s / im.h), w = im.w * q, h = im.h * q; return { t: "image", href: im.u, x: cx - w / 2, y: cy - h / 2, w, h }; };
  const arrow = (d, cx, cy, s, o = {}) => { // ふとい やじるし(かたち)
    const a = { R: 0, D: 90, L: 180, U: 270 }[d] * Math.PI / 180, co = Math.cos(a), si = Math.sin(a), k = s / 2;
    return { t: "poly", pts: [[-k, -k * 0.32], [k * 0.1, -k * 0.32], [k * 0.1, -k * 0.85], [k, 0], [k * 0.1, k * 0.85], [k * 0.1, k * 0.32], [-k, k * 0.32]].map(([x, y]) => [cx + x * co - y * si, cy + x * si + y * co]), w: 0.5, fill: o.color ? o.color : "#333", lead: true, ...o };
  };
  const ARW = { basic: { n: 5, len: [2, 3], q: 4, wall: 0, mode: "read" }, normal: { n: 6, len: [4, 5], q: 4, wall: 0, mode: "read" }, challenge: { n: 6, len: [4, 7], q: 3, wall: 5, mode: "write" } };
  const tArrows = {
    ...base("t.arrows"),
    generate(rng, p) {
      const L = ARW[p.set] || ARW.basic, mode = pick(p, "mode", L.mode), form = pick(p, "form", "arrow"), n = L.n;
      const len = mode === "write" ? [3, 7] : L.len, wallN = mode === "write" ? Math.max(3, L.wall) : L.wall, Q = mode === "write" ? 3 : L.q;
      const id = ([x, y]) => `${x},${y}`;
      for (let t = 0; t < 3000; t++) {
        const start = p.set === "basic" ? [Math.floor(n / 2), n - 1] : [rng.int(1, n - 2), rng.int(1, n - 2)];
        const cells = [];
        for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) if (id([x, y]) !== id(start)) cells.push([x, y]);
        const sh = rng.shuffle(cells), walls = new Set(sh.slice(0, wallN).map(id));
        const free = (c) => c[0] >= 0 && c[1] >= 0 && c[0] < n && c[1] < n && !walls.has(id(c));
        // スタートからの いちばん みじかい みち(はばゆうせん)
        const dist = { [id(start)]: 0 }, prev = {}, que = [start];
        while (que.length) { const c = que.shift(); for (const d of rng.shuffle(Object.keys(DIR))) { const e = [c[0] + DIR[d][0], c[1] + DIR[d][1]]; if (free(e) && dist[id(e)] === void 0) { dist[id(e)] = dist[id(c)] + 1; prev[id(e)] = [c, d]; que.push(e); } } }
        const pathTo = (e) => { const r = []; for (let c = e; id(c) !== id(start); c = prev[id(c)][0]) r.unshift(prev[id(c)][1]); return r; };
        const pool = cells.filter((c) => dist[id(c)] >= len[0] && dist[id(c)] <= len[1]);
        // 絵は ばらばらに:となりの ますには なるべく おかない(basic は 6こ、ほかは 8こ)
        const goals = [];
        for (const c of rng.shuffle(pool)) { if (goals.length >= (p.set === "basic" ? 6 : 8)) break; if (goals.every((g) => Math.abs(g.c[0] - c[0]) + Math.abs(g.c[1] - c[1]) > 1)) goals.push({ c }); }
        if (goals.length < Q + 1) continue;
        const pics = rng.shuffle(GOAL).slice(0, goals.length);
        goals.forEach((g, i) => { g.pic = pics[i][0]; g.name = pics[i][1]; g.path = pathTo(g.c); });
        // もんだい:みじかい じゅん。読む ときは とちゅうで ほかの 絵を とおっても よい(さいごに ついた ところ)
        const qs = rng.shuffle(goals).slice(0, Q).sort((a, b) => a.path.length - b.path.length);
        if (p.set !== "basic" && qs.some((q) => new Set(q.path).size < 2)) continue;
        const items = [], keys = [], cell = p.set === "basic" ? 19 : 16, gw = n * cell, gx = (W - gw) / 2, gy = 12;
        // ほうがく
        items.push(txt(W / 2, gy - 3, "うえ", 4), txt(W / 2, gy + gw + 6, "した", 4), txt(gx - 4, gy + gw / 2 + 1.5, "ひだり", 4, { anchor: "end" }), txt(gx + gw + 4, gy + gw / 2 + 1.5, "みぎ", 4, { anchor: "start" }));
        const C = ([x, y]) => [gx + (x + 0.5) * cell, gy + (y + 0.5) * cell];
        for (const w of walls) { const [x, y] = w.split(",").map(Number); items.push(rect(gx + x * cell, gy + y * cell, cell, cell, { w: 0, fill: "#777" })); }
        for (let a = 0; a <= n; a++) items.push(line(gx + a * cell, gy, gx + a * cell, gy + gw, { w: a % n ? 0.4 : 0.8 }), line(gx, gy + a * cell, gx + gw, gy + a * cell, { w: a % n ? 0.4 : 0.8 }));
        const [sx, sy] = C(start);
        items.push({ ...ill("child", sx, sy - 1.6, cell * 0.72) }, txt(sx, sy + cell / 2 - 1.2, "スタート", 2.9, { bold: true }));
        for (const g of goals) { const [x, y] = C(g.c); items.push(ill(g.pic, x, y, cell * 0.72)); }
        let y = gy + gw + 13;
        const rh = Math.min(mode === "write" ? 27 : 23, (226 - y) / Q);
        if (mode === "read") qs.forEach((q, i) => {
          const cy = y + (i + 0.5) * rh;
          if (i) items.push(line(2, y + i * rh, W - 2, y + i * rh, { w: 0.25, color: "#bbb" }));
          items.push(...numOf(5, cy, i + 1));
          // めいれい:やじるし / やじるしと 数 / ことば
          const runs = []; for (const d of q.path) runs.length && runs[runs.length - 1][0] === d ? runs[runs.length - 1][1]++ : runs.push([d, 1]);
          if (form === "arrow") { const s = Math.min(13, 92 / q.path.length); q.path.forEach((d, k) => items.push(rect(12 + k * s, cy - s / 2, s, s, { w: 0.4 }), arrow(d, 12 + (k + 0.5) * s, cy, s * 0.66))); }
          else if (form === "num") runs.forEach(([d, m], k) => { const bx = 12 + k * 18.6; items.push(rect(bx, cy - 6, 17.6, 12, { w: 0.4 }), arrow(d, bx + 6, cy, 8), txt(bx + 13, cy + 2.2, m, 6, { bold: true })); });
          else items.push(...(runs.length <= 3 ? [runs] : [runs.slice(0, 3), runs.slice(3)]).map((rs, li, al) => txt(12, cy + (al.length > 1 ? (li ? 5.6 : -2) : 1.8), rs.map(([d, m]) => `${DIR[d][2]}へ ${m}`).join("、") + (li === al.length - 1 ? "。" : "、"), runs.length <= 3 ? 5 : 4.6, { anchor: "start" })));
          // えらぶ 絵 3つ
          const opts = rng.shuffle([q, ...rng.shuffle(goals.filter((g) => g !== q)).slice(0, 2)]);
          items.push(txt(109, cy + 1.6, "→", 6));
          opts.forEach((g, k) => { const x = 123 + k * 20.5; items.push(ill(g.pic, x, cy, 13)); if (g === q) keys.push(ring(x, cy, 9.2)); });
        });
        else qs.forEach((q, i) => {
          const cy = y + (i + 0.5) * rh;
          if (i) items.push(line(2, y + i * rh, W - 2, y + i * rh, { w: 0.25, color: "#bbb" }));
          items.push(...numOf(5, cy, i + 1), ill("child", 17, cy, 14), txt(27, cy + 2, "→", 6), ill(q.pic, 38, cy, 14));
          const s = Math.min(17, 124 / q.path.length);
          q.path.forEach((d, k) => { items.push(rect(50 + k * s, cy - s / 2, s, s, { w: 0.7 })); keys.push(arrow(d, 50 + (k + 0.5) * s, cy, s * 0.62, { color: RED, fill: RED })); });
        });
        const H = y + Q * rh + (mode === "write" ? 6 : 1);
        if (mode === "write") keys.push(key(W - 2, H - 1, "れい(ほかの みちでも、ますの かずが おなじなら せいかい)", 3.6, { anchor: "end" }));
        return out(H, items, keys, {
          key: `arw:${mode}:${form}:${id(start)}:${[...walls].join(";")}:${qs.map((q) => q.pic + q.path.join("")).join(",")}`, softKey: `arw:${p.set}`,
          text: mode === "read" ? "スタートから めいれいの とおりに 1ますずつ すすみます。ついた ところの {絵|え}に ○を つけましょう。" : "スタートから {絵|え}の ところまで いく めいれいを、□に やじるし(↑ ↓ ← →)で かきましょう。はいいろの ますは とおれません。",
          meta: { n, start, walls: [...walls], mode, qs: qs.map((q) => ({ c: q.c, path: q.path })), goals: goals.map((g) => g.c) }
        });
      }
      throw new Error("めいろが 作れない");
    },
    verify(pr) {
      const { n, start, walls, qs, goals } = pr.meta;
      if (new Set(goals.map(String)).size !== goals.length) return "絵が かさなる";
      for (const q of qs) {
        let [x, y] = start;
        for (const d of q.path) { x += DIR[d][0]; y += DIR[d][1]; if (x < 0 || y < 0 || x >= n || y >= n || walls.includes(`${x},${y}`)) return "とおれない"; }
        if (x !== q.c[0] || y !== q.c[1]) return "つかない";
      }
      return null;
    }
  };

  // ===================== 4 じどうはんばいき・けんばいきで かおう =====================
  const noR = (x) => x.replace(/\{([^{}|]+)\|[^{}]*\}/g, "$1");
  const DRINK = [["おちゃ", "petbottle"], ["みず", "petbottle"], ["ソーダ", "petbottle"], ["コーラ", "can"], ["ココア", "can"], ["コーンスープ", "can"], ["りんごジュース", "juicepack"], ["みかんジュース", "juicepack"], ["やさいジュース", "juicepack"], ["ぎゅうにゅう", "smallbottle"], ["コーヒーぎゅうにゅう", "smallbottle"]];
  const FOOD = [["ラーメン", 600, 800], ["カレーライス", 550, 750], ["うどん", 350, 500], ["そば", 350, 500], ["チャーハン", 500, 700], ["からあげ", 250, 400], ["ぎょうざ", 250, 380], ["おにぎり", 120, 180], ["サラダ", 150, 250], ["アイス", 150, 250]];
  const STOPS = ["うみまえ", "みどりがおか", "やまのうえ", "さくらまち", "ひがしやま", "みなみがわ", "ほしのもり", "にじがはま", "たけのした"];
  const LET = ["ア", "イ", "ウ", "エ", "オ", "カ"];
  // はらう お金:A だんかい=ぴったり(100円だまと 10円だまの まいすう)、B=1まいの お金で はらって おつり、C=2つ かって おつり
  const VEND = { basic: "exact", normal: "change", challenge: "two" };
  const payFor = (rng, cost) => { const c = [200, 500, 1000, 2000].filter((v) => v > cost); return c.length > 1 && rng.chance(0.4) ? c[1] : c[0]; };
  const tVending = {
    ...base("t.vending"),
    generate(rng, p) {
      const how = pick(p, "pay", VEND[p.set] || "exact"), machine = pick(p, "machine", rng.pick(["drink", "food", "ticket"]));
      const N = 6;
      let goods;
      if (machine === "drink") { const pr = rng.shuffle([100, 110, 120, 130, 140, 150, 160, 170, 180]); goods = rng.shuffle(DRINK).slice(0, N).map(([nm, im], i) => ({ nm, im, yen: pr[i] })); }
      else if (machine === "food") { const used = new Set(); goods = rng.shuffle(FOOD).slice(0, N).map(([nm, a, b]) => { let v; do v = rng.int(a / 10, b / 10) * 10; while (used.has(v)); used.add(v); return { nm, yen: v }; }); }
      else { let v = rng.int(12, 17) * 10; goods = rng.shuffle(STOPS).slice(0, N).map((nm) => { const g = { nm, yen: v }; v += rng.int(3, 8) * 10; return g; }); }
      const btn = machine === "ticket" ? goods : goods; // ボタンの じゅん
      btn.forEach((g, i) => { g.id = LET[i]; });
      const items = [], keys = [];
      // ---- きかい ----
      const title = { drink: "じどうはんばいき", food: "しょくどうの けんばいき", ticket: "きっぷの けんばいき" }[machine];
      let y = 2;
      if (machine === "ticket") {
        // うんちんひょう:いまの えき → えきの なまえと ねだん
        items.push(txt(4, y + 5, "うんちんひょう", 4.6, { bold: true, anchor: "start" }));
        const sx = 14, st = (W - 30) / N, ly = y + 17;
        items.push(line(sx, ly, sx + N * st, ly, { w: 1.6 }));
        items.push({ t: "circle", cx: sx, cy: ly, r: 3.4, w: 0.8, fill: "#333", lead: true }, txt(sx, ly + 9, "いまの えき", 3.3, { bold: true }));
        goods.forEach((g, i) => { const x = sx + (i + 1) * st; items.push({ t: "circle", cx: x, cy: ly, r: 2.6, w: 0.7, fill: "white", lead: true }, txt(x, ly + 9, g.nm, 3.3), txt(x, ly - 5, `${g.yen}{円|えん}`, 4, { bold: true })); });
        y += 32;
      }
      const mh = machine === "drink" ? 92 : machine === "food" ? 72 : 56, mx = 8, mw = W - 16;
      items.push(rect(mx, y, mw, mh, { w: 1.1, fill: "#f3f3f3" }), rect(mx + 4, y + 3, mw - 8, 9, { w: 0.5, fill: "white" }), txt(W / 2, y + 9.4, title, 5, { bold: true }));
      const cw = (mw - 8) / 3, chh = (mh - 16) / 2, btnAt = {};
      btn.forEach((g, i) => {
        const x = mx + 4 + (i % 3) * cw, yy = y + 14 + Math.floor(i / 3) * chh, cx = x + cw / 2;
        if (machine === "drink") {
          items.push(rect(x + 1.5, yy, cw - 3, chh - 1.5, { w: 0.4, fill: "white" }), ill(g.im, x + 13, yy + 13, 19), txt(x + (cw + 18) / 2 + 2, yy + 9, g.nm.length > 6 ? g.nm.slice(0, g.nm.length > 8 ? 4 : 3) : g.nm, 3.6));
          if (g.nm.length > 6) items.push(txt(x + (cw + 18) / 2 + 2, yy + 13.4, g.nm.slice(g.nm.length > 8 ? 4 : 3), 3.6));
          items.push(txt(x + (cw + 18) / 2 + 2, yy + 20.5, `${g.yen}{円|えん}`, 5.4, { bold: true }));
          btnAt[g.id] = [cx, yy + 30.5];
          items.push(rect(cx - 13, yy + 25.5, 26, 9.6, { w: 0.8, fill: "#dedede" }), txt(cx, yy + 32.5, g.id, 6, { bold: true }));
        } else {
          items.push(rect(x + 2, yy + 1, cw - 4, chh - 3.5, { w: 0.8, fill: "white" }), txt(x + 9, yy + chh / 2 + 1.6, g.id, 7, { bold: true }), line(x + 16, yy + 1, x + 16, yy + chh - 2.5, { w: 0.35 }));
          const c2 = x + 16 + (cw - 18) / 2;
          if (machine === "food") items.push(txt(c2, yy + chh / 2 - 2.2, g.nm, 4.3), txt(c2, yy + chh / 2 + 6, `${g.yen}{円|えん}`, 5.4, { bold: true }));
          else items.push(txt(c2, yy + chh / 2 + 2, `${g.yen}{円|えん}`, 6.4, { bold: true }));
          btnAt[g.id] = [x + 9, yy + chh / 2 - 0.8];
        }
      });
      y += mh + 7;
      // ---- もんだい(3もん。★3の 3もんめは「おせる ボタン」)----
      const unit = { drink: "を 1つ かいます。", food: "を たべます。", ticket: "まで いきます。" }[machine];
      const HH = 250, Q = 3, rh = (HH - 2 - y) / Q, qs = [];
      const sel = rng.shuffle(goods);
      // お金の 絵(アプリの お金の 絵。ない ときは かかない)
      const MI = typeof MONEY_IMG !== "undefined" ? MONEY_IMG : {};
      const money = (v, x, cy, s = 9) => { // v の お金を 1まい かいて、つぎの x を かえす
        if (!MI[v]) return x;
        const w = v >= 1000 ? s * 2 : s;
        items.push({ t: "image", href: MI[v], x, y: cy - (v >= 1000 ? s * 0.51 : s) / 2, w, h: v >= 1000 ? s * 1.02 : s });
        return x + w + 1;
      };
      // いれた お金を 大きい じゅんに(1000円さつ・500円だま・100円だま・50円だま・10円だま)。7まいより 多い ときは 絵を かかない
      const payImgs = (v) => { const r = []; for (const c of [1000, 500, 100, 50, 10]) while (v >= c) { r.push(c); v -= c; } return r.length <= 7 ? r : []; };
      for (let i = 0; i < Q; i++) {
        const yy = y + i * rh;
        if (i) items.push(line(2, yy - 2, W - 2, yy - 2, { w: 0.25, color: "#bbb" }));
        if (how === "two" && i === 2) {
          // おせる ボタン:いれた お金で かえる ボタンを ぜんぶ(ほんものの きかいは、かえる ボタンだけ ひかる)
          // いれる お金:k+1こ(2〜N-2こ)が かえる 金がく。100円・50円・10円 きざみで きりの いい 数に
          const ps = goods.map((g) => g.yen).sort((p1, p2) => p1 - p2), cand = [];
          for (let k = 1; k <= N - 3; k++) {
            const v2 = [100, 50, 10].map((u) => Math.ceil(ps[k] / u) * u).find((v3) => v3 < ps[k + 1]);
            if (v2 && !cand.includes(v2)) cand.push(v2);
          }
          // きりの いい 数(100円・50円)を さきに
          const nice = cand.filter((v3) => v3 % 50 === 0), v = rng.pick(nice.length ? nice : cand);
          const ok = btn.filter((g) => g.yen <= v).map((g) => g.id);
          qs.push({ kind: "can", pay: v, ok });
          items.push(...numOf(5, yy + 5, i + 1), txt(12, yy + 7, `${v}{円|えん} いれました。おせる ボタンは どれかな。`, 5.2, { anchor: "start", bold: true }));
          let mx2 = 12;
          for (const c of payImgs(v)) mx2 = money(c, mx2, yy + 19);
          items.push(txt(mx2 + 2, yy + 21, "おせる ボタン(ぜんぶ)", 4.4, { anchor: "start" }));
          const bx = mx2 + 48;
          items.push(rect(bx, yy + 12, W - 8 - bx, 15, { w: 0.7 }));
          keys.push(key((bx + W - 8) / 2, yy + 22, ok.join("・"), 6.4));
          continue;
        }
        const buy = how === "two" ? (machine === "ticket" ? [sel[i], sel[i]] : [sel[i * 2], sel[i * 2 + 1]]) : [sel[i]];
        const cost = buy.reduce((a, g) => a + g.yen, 0), pay = how === "exact" ? cost : payFor(rng, cost);
        qs.push({ buy: buy.map((g) => g.id), names: buy.map((g) => g.nm), prices: buy.map((g) => g.yen), cost, pay, change: pay - cost });
        const say = how === "two" ? (machine === "ticket" ? `${buy[0].nm}まで、ふたりで いきます(きっぷを 2まい)。` : machine === "food" ? `${buy[0].nm}と ${buy[1].nm}を たべます。` : `${buy[0].nm}と ${buy[1].nm}を かいます。`) : `${buy[0].nm}${unit}`;
        items.push(...numOf(5, yy + 5, i + 1), txt(12, yy + 7, say, 5.2, { anchor: "start", bold: true }));
        const bh = 15, by = yy + 12;
        const boxQ = (x, yb, lab, w, unitS, ans, fs = 7) => { // ことば → □ → たんい
          items.push(txt(x, yb + 9.4, lab, 4.4, { anchor: "start" }));
          const bx = x + [...noR(lab)].reduce((a, c) => a + (/[ 0-9]/.test(c) ? 2.5 : 4.4), 0) + 2;
          items.push(rect(bx, yb, w, bh, { w: 0.7 }), txt(bx + w + 1.5, yb + 9.4, unitS, 4.4, { anchor: "start" }));
          keys.push(key(bx + w / 2, yb + 10, ans, fs));
          return bx + w + 1.5 + noR(unitS).length * 4.4 + 5;
        };
        const ids = how === "two" && machine !== "ticket" ? buy.map((g) => g.id).join("・") : buy[0].id;
        let x = boxQ(12, by, "おす ボタン", ids.length > 1 ? 30 : 18, "", ids);
        x = boxQ(x + 2, by, how === "two" ? "ぜんぶで" : "ねだん", 30, "{円|えん}", cost);
        const by2 = by + bh + 4;
        if (how === "exact") {
          const a = Math.floor(cost / 100), b = (cost % 100) / 10;
          // 字の まえに その お金の 絵
          x = boxQ(money(100, 12, by2 + 7.5), by2, "100{円|えん}だま", 18, "まい", a);
          boxQ(money(10, x, by2 + 7.5), by2, "10{円|えん}だま", 18, "まい", b);
        } else {
          let mx2 = 12;
          for (const c of payImgs(pay)) mx2 = money(c, mx2, by2 + 7.5);
          items.push(txt(mx2 + 1, by2 + 9.4, `${pay}{円|えん} いれました。`, 4.8, { anchor: "start" }));
          // 「○円 いれました。」の 字の はば(数字 2.7mm、かな 4.8mm)の あとに おつり
          const tw = [...`${pay}円 いれました。`].reduce((a2, c) => a2 + (/[0-9 ]/.test(c) ? 2.7 : 4.8), 0);
          boxQ(Math.max(66, mx2 + 1 + tw + 4), by2, "おつり", 32, "{円|えん}", pay - cost);
        }
      }
      const tx = how === "exact" ? "{機械|きかい}を {見|み}て、おす ボタンと ねだん、いれる お{金|かね}を かきましょう。" : "{機械|きかい}を {見|み}て、おす ボタンと ねだん、おつりを かきましょう。";
      return out(HH, items, keys, {
        key: `vend:${machine}:${how}:${goods.map((g) => g.nm + g.yen).join(",")}:${qs.map((q) => q.kind === "can" ? `c${q.pay}` : q.buy.join("")).join(",")}`, softKey: `vend:${machine}:${how}`,
        text: tx, meta: { machine, how, goods: goods.map((g) => [g.id, g.nm, g.yen]), qs }
      });
    },
    verify(pr) {
      const { how, goods, qs } = pr.meta;
      if (new Set(goods.map((g) => g[2])).size !== goods.length && pr.meta.machine === "ticket") return "おなじ ねだんの ボタン";
      if (new Set(goods.map((g) => g[1])).size !== goods.length) return "おなじ しなもの";
      for (const q of qs) {
        if (q.kind === "can") {
          // おせる ボタン = ねだんが いれた お金 いか の ボタン(1つも ない/ぜんぶ は だめ)
          const ok = goods.filter((g) => g[2] <= q.pay).map((g) => g[0]);
          if (ok.join() !== q.ok.join()) return "おせる ボタンが ちがう";
          if (!ok.length || ok.length === goods.length) return "おせる ボタンが 0か ぜんぶ";
          continue;
        }
        const s = q.buy.reduce((a, id) => a + goods.find((g) => g[0] === id)[2], 0);
        if (s !== q.cost) return "ねだんが ちがう";
        if (how !== "exact" && (q.change <= 0 || q.pay !== q.cost + q.change)) return "おつりが ちがう";
        if (how === "exact" && (s % 10 || s >= 1000)) return "100{円|えん}と 10{円|えん}で はらえない";
      }
      return null;
    }
  };

  tokushi.push(tMirror, tCubes, tArrows, tVending);
  const AUTO = ["auto", "★に合わせる"];
  const T = {
    mirror: { label: "はんぶんを かこう(かがみの かたち)", generator: "t.mirror", options: [
      { key: "how", label: "かきかた", choices: [["auto", "★に合わせる(★1は ぬる)"], ["fill", "ますを ぬる"], ["line", "線で かく"]] },
      { key: "axis", label: "おりめの むき", choices: [AUTO, ["v", "たて"], ["h", "よこ"]] },
      { key: "side", label: "みほんの がわ", choices: [["left", "左(右ききむき)"], ["right", "右(左ききむき)"]] }] },
    cubes: { label: "つみきの かず", generator: "t.cubes", options: [
      { key: "hid", label: "かくれた つみき", choices: [AUTO, ["none", "なし"], ["some", "あり"]] },
      { key: "per", label: "1まいの 数", choices: [AUTO, ["2", "2こ"], ["4", "4こ"], ["6", "6こ"]] }] },
    arrows: { label: "やじるしで すすもう", generator: "t.arrows", options: [
      { key: "mode", label: "やりかた", choices: [AUTO, ["read", "めいれいを 読んで すすむ"], ["write", "めいれいを 書く"]] },
      { key: "form", label: "めいれいの 形(読む とき)", choices: [["arrow", "やじるし(→→↑)"], ["num", "やじるしと 数(→2 ↑1)"], ["word", "ことば(みぎへ 2)"]] }] },
    vending: { label: "じどうはんばいき・けんばいきで かおう", generator: "t.vending", options: [
      { key: "machine", label: "きかい", choices: [["auto", "いろいろ"], ["drink", "じどうはんばいき(のみもの)"], ["food", "しょくどうの けんばいき"], ["ticket", "きっぷの けんばいき"]] },
      { key: "pay", label: "はらいかた", choices: [AUTO, ["exact", "ぴったり(100円だまと 10円だま)"], ["change", "おつり(1つ かう)"], ["two", "おつり(2つ かう)"]] }] }
  };
  const tp = (k, kinds) => ({ ...T[k], kinds, paper: true, onePage: true, noAll: true, levels: S3 });
  // 学年の 単元(特別支援の 段階は、その 単元を つかって いる ところに 自動で 入る)
  gradeTopicAdds.push(["g1-18", tp("mirror", ["figure"])]);   // 1年 かたちづくり → 小学部3段階
  gradeTopicAdds.push(["g1-12", tp("cubes", ["figure"])]);    // 1年 かたちあそび → 小学部3段階
  gradeTopicAdds.push(["g2-17", tp("cubes", ["figure"])]);    // 2年 はこの形 → 中学部1段階
  gradeTopicAdds.push(["y-08", tp("arrows", ["yoji"])]);      // ようじ うえ・した・みぎ・ひだり → 小学部3段階
  // 段階の 単元に じかに 足す
  const addTo = (key, re, k, kinds) => {
    const u = (tokushiStages.find((s) => s.key === key) || { units: [] }).units.find((x) => re.test(x.name.replace(/\{([^{}|]+)\|[^{}]*\}/g, "$1")));
    if (!u) throw new Error(`単元が ない: ${key} ${re}`);
    const { label, options } = T[k];
    u.from.push([T[k].generator, S3, { label, options, kinds, paper: true, onePage: true, noAll: true }]);
  };
  addTo(22, /もしゃ/, "mirror", ["yoji"]);
  addTo(23, /^お金$/, "vending", ["yoji"]);
  addTo(24, /^お金と かいもの$/, "vending", ["yoji"]);
  addTo(28, /^買い物をしよう$/, "vending", ["word"]);
})();
