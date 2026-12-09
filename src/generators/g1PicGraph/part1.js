// 1年「わかりやすく せいりしよう」(えグラフ)を ふやした 生成器。
// 2年 g2MaruGraph と おなじ かんがえで、1年むけに ひらがな・10までの 数・えの グラフに している。
// テンプレートの picGraph / countGraph / qLines / icon / ICONS / KINDS6 / BOX / WBOX を つかう。
var g1PicGraph = (() => {
  const nmq = (k) => `「${ICONS[k].name}」`;
  // いちばん おおい・すくないが 1つずつに きまる 数を つくる
  function makeCounts(rng, n, min, max, { distinct = false, same = false } = {}) {
    for (let t = 0; t < 500; t++) {
      const c = Array.from({ length: n }, () => rng.int(min, max));
      const mx = Math.max(...c), mn = Math.min(...c);
      if (c.filter((x) => x === mx).length !== 1 || c.filter((x) => x === mn).length !== 1) continue;
      if (distinct && new Set(c).size !== n) continue;
      // same: おなじ 数の ペアが ちょうど 1くみ
      if (same) {
        const pairs = c.filter((x, i) => c.indexOf(x) !== i);
        if (pairs.length !== 1 || c.filter((x) => x === pairs[0]).length !== 2) continue;
      }
      if (!same && !distinct && new Set(c).size < n - 1) continue;
      return c;
    }
    return null;
  }
  const lineAns = (lines) => lines.map((l, i) => `(${i + 1}) ${l}`);
  // こたえの ページで 図の 四角に 入れる 字(四角の あとに「こ」が あるので 数だけ)
  const pgFills = (parts) => parts.flatMap(([l, a]) => l.filter((x) => x && x.box).length === 2 ? String(a).split("と ") : [String(a).replace(/^(\d+)(こ|しゅるい)$/, "$1")]);

  // ===== よこむきの えグラフ =====
  const SC = 10.5, SR = 10;
  function sideGraph(x, y, kinds, counts, cols) {
    const items = [], labW = 12 + Math.max(...kinds.map((k) => [...ICONS[k].name].length)) * 3.6, gx = x + labW;
    for (let r = 0; r <= kinds.length; r++) items.push({ t: "line", x1: gx, y1: y + r * SR, x2: gx + cols * SC, y2: y + r * SR, w: 0.2, lead: true });
    for (let c = 0; c <= cols; c++) items.push({ t: "line", x1: gx + c * SC, y1: y, x2: gx + c * SC, y2: y + kinds.length * SR, w: c === 0 ? 0.6 : 0.2, lead: true });
    kinds.forEach((k, r) => {
      const cy = y + r * SR + SR / 2;
      items.push(...icon(k, x + 5, cy, 7.2));
      items.push({ t: "text", x: x + 10, y: cy + 1.4, s: ICONS[k].name, size: 3.6, anchor: "start", halo: false });
      for (let c = 0; c < counts[r]; c++) items.push(...icon(k, gx + c * SC + SC / 2, cy, 7.8));
    });
    return { items, w: labW + cols * SC, h: kinds.length * SR, gx, y };
  }
  // よこむきの えグラフを 数える(えの まん中が どの 行に あるか)
  function countSide(items, gx, y, n) {
    const out = Array(n).fill(0);
    for (const it of items) {
      let px, py;
      if (it.t === "image" && it.illust) { px = it.x + it.w / 2; py = it.y + it.h / 2; }
      else if (it.t === "path" && it.w > 0) { const m = /^M(-?[\d.]+) (-?[\d.]+)/.exec(it.d); if (!m) continue; px = +m[1]; py = +m[2]; }
      else continue;
      if (px <= gx) continue;
      const r = Math.floor((py - y) / SR);
      if (r >= 0 && r < n && it.t === "image") out[r]++;
    }
    return out;
  }

  // ===== 問いの 部品 =====
  // m: { kind, i, j, n } → [ 問いの 行(qLines の 部品), 答えの もじ ]
  function askOf(m, kinds, c) {
    const nm = (i) => nmq(kinds[i]), name = (i) => ICONS[kinds[i]].name;
    switch (m.kind) {
      case "count": return [[`${nm(m.i)}は`, BOX, "こ"], `${c[m.i]}こ`];
      case "most": return [["いちばん　おおいのは", WBOX], name(c.indexOf(Math.max(...c)))];
      case "least": return [["いちばん　すくないのは", WBOX], name(c.indexOf(Math.min(...c)))];
      case "more": return [[`${nm(m.i)}は　${nm(m.j)}より`, BOX, "こ　おおい"], `${c[m.i] - c[m.j]}こ`];
      case "fewer": return [[`${nm(m.j)}は　${nm(m.i)}より`, BOX, "こ　すくない"], `${c[m.i] - c[m.j]}こ`];
      case "sum2": return [[`${nm(m.i)}と　${nm(m.j)}を　あわせると`, BOX, "こ"], `${c[m.i] + c[m.j]}こ`];
      case "maxmin": return [["いちばん　おおいのと　すくないのの　ちがいは", BOX, "こ"], `${Math.max(...c) - Math.min(...c)}こ`];
      case "same": {
        const v = c.find((x, i) => c.indexOf(x) !== i), [a, b] = c.map((x, i) => x === v ? i : -1).filter((i) => i >= 0);
        return [["おなじ　かずなのは", WBOX, "と", WBOX], `${name(a)}と ${name(b)}`];
      }
      case "over": return [[`${m.n}こより　おおいのは`, BOX, "しゅるい"], `${c.filter((x) => x > m.n).length}しゅるい`];
    }
    throw new Error(`しらない 問い ${m.kind}`);
  }
  // つかえる 問いを えらぶ
  function pickAsk(rng, kind, c, used) {
    const n = c.length, ij = () => {
      for (let t = 0; t < 50; t++) {
        let [i, j] = rng.shuffle([...Array(n).keys()]).slice(0, 2);
        if (c[i] === c[j]) continue;
        if (c[i] < c[j]) [i, j] = [j, i];
        const k = `${i}${j}`;
        if (used.has(k)) continue;
        used.add(k);
        return { i, j };
      }
      return null;
    };
    if (kind === "count") return { kind, i: rng.int(0, n - 1) };
    if (kind === "more" || kind === "fewer") { const p = ij(); return p && { kind, ...p }; }
    if (kind === "sum2") {
      for (let t = 0; t < 50; t++) {
        const [i, j] = rng.shuffle([...Array(n).keys()]).slice(0, 2);
        if (c[i] + c[j] <= 10 || c[i] + c[j] <= 18 && rng.chance(0.3)) return { kind, i: Math.min(i, j), j: Math.max(i, j) };
      }
      return null;
    }
    if (kind === "over") {
      const opts = [3, 4, 5, 6].filter((x) => { const k = c.filter((y) => y > x).length; return k >= 1 && k < n; });
      return opts.length ? { kind, n: rng.pick(opts) } : null;
    }
    return { kind };
  }
  function makeAsks(rng, kinds, c, list) {
    const used = new Set(), out = [];
    for (const k of list) {
      const m = typeof k === "object" ? k : pickAsk(rng, k, c, used);
      if (!m) return null;
      out.push(m);
    }
    return out;
  }
  function verifyAsks(pr, c) {
    const { kinds, asks } = pr.meta;
    const want = asks.map((m) => askOf(m, kinds, c)[1]);
    if (pr.answer.display !== lineAns(want).join("　")) return "答えが えグラフと あわない";
    for (const m of asks) {
      if ((m.kind === "more" || m.kind === "fewer") && c[m.i] <= c[m.j]) return "ちがいが 0より 小さい";
      if (m.kind === "sum2" && c[m.i] + c[m.j] > 18) return "たし算が 大きすぎる";
      if (m.kind === "over" && !(c.some((x) => x > m.n) && c.some((x) => x <= m.n))) return "○こより おおいが きまらない";
    }
    return null;
  }
