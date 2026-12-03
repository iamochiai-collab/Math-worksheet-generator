// 特別支援:みる・かく(もしゃ・かたちの じゅんばん)。先生が みせて くれた ワークブック(2026/12)の しゅるいを もとに、
// 形は この ファイルで つくった もの(本の 絵は つかわない)。
//  - t.copyShape  おなじ かたちを かこう(上の おてほんを 下の わくに うつす。1まいに 4つ)
//  - t.copyRow    おなじ かたちを くりかえし かこう(左の おてほん+右に 3つの わく。1まいに 4だん)
//  - t.seqRow     かたちの じゅんばん(ならびの きまりを 見つけて、あいた マスに かく。うすい 形は なぞる)
//  - t.seqMaze    かたちの じゅんばんめいろ(きめた じゅんばんに となりへ すすむ。はしで つながった めいろも)
// どれも 紙に かく プリント(タブレットでは 出さない:paper)。
(() => {
  const RED = "#d7263d", FAINT = "#b9b9b9";
  const line = (x1, y1, x2, y2, o = {}) => ({ t: "line", x1, y1, x2, y2, w: 0.9, cap: "round", lead: true, ...o });
  const rect = (x, y, w, h, o = {}) => ({ t: "poly", pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], w: 0.5, fill: "none", lead: true, ...o });
  const txt = (x, y, s, size, o = {}) => ({ t: "text", x, y, s: String(s), size, halo: false, ...o });
  // 色を かえる(赤い 答え・うすい なぞり)
  const paint = (items, color, extra = {}) => items.map((it) => {
    const o = { ...it, ...extra };
    delete o.lead;
    if (color === FAINT) o.lead = true;
    o.color = color;
    if (o.fill === "black") o.fill = color;
    return o;
  });

  // ===================== 形(じゅんばん・めいろ 用)=====================
  // maru ○ / kuro ● / san △ / kurosan ▲ / shi □ / kurosh ■ / plus ＋ / batsu × / hoshi ☆
  const SHAPES = ["maru", "kuro", "san", "kurosan", "shi", "kurosh", "plus", "batsu", "hoshi"];
  function shape(k, cx, cy, s, w = 0.9) {
    const r = s / 2, tri = (fill) => ({ t: "poly", pts: [[cx, cy - r], [cx + r * 0.95, cy + r * 0.72], [cx - r * 0.95, cy + r * 0.72]], w, fill, lead: true });
    const sq = (fill) => rect(cx - r * 0.82, cy - r * 0.82, r * 1.64, r * 1.64, { w, fill });
    switch (k) {
      case "maru": return [{ t: "circle", cx, cy, r: r * 0.9, w, fill: "white", lead: true }];
      case "kuro": return [{ t: "circle", cx, cy, r: r * 0.9, w, fill: "black", lead: true }];
      case "san": return [tri("white")];
      case "kurosan": return [tri("black")];
      case "shi": return [sq("white")];
      case "kurosh": return [sq("black")];
      case "plus": return [line(cx - r, cy, cx + r, cy, { w }), line(cx, cy - r, cx, cy + r, { w })];
      case "batsu": return [line(cx - r * 0.8, cy - r * 0.8, cx + r * 0.8, cy + r * 0.8, { w }), line(cx - r * 0.8, cy + r * 0.8, cx + r * 0.8, cy - r * 0.8, { w })];
      case "hoshi": {
        const pts = [];
        for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.42 : r; pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); }
        return [{ t: "poly", pts, w, fill: "white", lead: true }];
      }
    }
    return [];
  }

  // ===================== おなじ かたちを かこう =====================
  // おてほんの 形:中心(0,0)、よこ はば 56・たて 32 くらいに おさまる 線・円・多角形。s は 大きさ(0.85〜1)
  const L = (a, b, c, d) => ({ t: "line", x1: a, y1: b, x2: c, y2: d });
  const C = (x, y, r) => ({ t: "circle", cx: x, cy: y, r });
  const P = (...pts) => ({ t: "poly", pts });
  const PL = (...pts) => ({ t: "pline", pts });
  const COPY = {
    basic: {
      yoko: () => [L(-26, 0, 26, 0)],
      tate: () => [L(0, -16, 0, 16)],
      juji: () => [L(-22, 0, 22, 0), L(0, -16, 0, 16)],
      tee: () => [L(-22, -14, 22, -14), L(0, -14, 0, 16)],
      ell: () => [L(-14, -16, -14, 14), L(-14, 14, 18, 14)],
      nibon: () => [L(-10, -15, -10, 15), L(10, -15, 10, 15)],
      nanaame: () => [L(-20, -15, 20, 15)],
      maru: () => [C(0, 0, 15)],
      batsu: () => [L(-15, -14, 15, 14), L(-15, 14, 15, -14)],
      ni: () => [L(-20, -8, 20, -8), L(-22, 9, 22, 9)]
    },
    normal: {
      hashi: () => [L(-22, -12, -22, 12), L(22, -12, 22, 12), L(-22, 0, 22, 0)],
      nimaru: () => [C(-13, 0, 13), C(13, 0, 13)],
      sanmaru: () => [C(-20, 0, 10), C(0, 0, 10), C(20, 0, 10)],
      hishi: () => [P([0, -16], [18, 0], [0, 16], [-18, 0])],
      shikaku: () => [P([-15, -15], [15, -15], [15, 15], [-15, 15])],
      sankaku: () => [P([0, -16], [19, 15], [-19, 15])],
      maruyoko: () => [C(0, 0, 14), L(-26, 0, 26, 0)],
      shikakujuji: () => [P([-15, -15], [15, -15], [15, 15], [-15, 15]), L(-15, 0, 15, 0), L(0, -15, 0, 15)],
      bui: () => [PL([-18, -14], [0, 14], [18, -14])],
      giza: () => [PL([-26, 12], [-13, -12], [0, 12], [13, -12], [26, 12])],
      ie: () => [P([-14, -2], [14, -2], [14, 16], [-14, 16]), PL([-18, -2], [0, -17], [18, -2])],
      kou: () => [L(-16, -14, 16, -14), L(0, -14, 0, 14), L(-16, 14, 16, 14)]
    },
    challenge: {
      sankaku2: () => [P([0, -17], [22, 15], [-22, 15]), P([0, -3], [8, 9], [-8, 9])],
      nichi: () => [P([-13, -16], [13, -16], [13, 16], [-13, 16]), L(-13, 0, 13, 0)],
      nami: () => [{ t: "path", d: "M-27 0 Q-20.25 -14 -13.5 0 T0 0 T13.5 0 T27 0" }],
      marubatsu: () => [C(0, 0, 15), L(-10.6, -10.6, 10.6, 10.6), L(-10.6, 10.6, 10.6, -10.6)],
      kaidan: () => [PL([-24, 15], [-24, 5], [-12, 5], [-12, -5], [0, -5], [0, -15], [12, -15])],
      hoshi: () => { const pts = []; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 4 * Math.PI / 5; pts.push([17 * Math.cos(a), 17 * Math.sin(a) + 1]); } return [P(...pts)]; },
      yajirushi: () => [L(-24, 0, 22, 0), PL([12, -9], [23, 0], [12, 9])],
      daikei: () => [P([-10, -14], [10, -14], [22, 14], [-22, 14]), L(0, -14, 0, 14)],
      nijumaru: () => [C(0, 0, 16), C(0, 0, 8)],
      sentou: () => [PL([-27, -6], [-10, -6], [0, 14], [10, -6], [27, -6])],
      maruyoko2: () => [C(0, 0, 14), L(-26, 0, 26, 0), L(0, -14, 0, 14)],
      sankakusen: () => [P([0, -16], [19, 15], [-19, 15]), L(0, -16, 0, 15)]
    }
  };
  // 形を 置く(中心 cx,cy・大きさ k・左右 はんてん)
  function placeShape(parts, cx, cy, k, flip, w = 1) {
    const X = (x) => cx + (flip ? -x : x) * k, Y = (y) => cy + y * k;
    return parts.map((p) => {
      if (p.t === "line") return { t: "line", x1: X(p.x1), y1: Y(p.y1), x2: X(p.x2), y2: Y(p.y2), w, cap: "round", lead: true };
      if (p.t === "circle") return { t: "circle", cx: X(p.cx), cy: Y(p.cy), r: p.r * k, w, fill: "none", lead: true };
      if (p.t === "poly") return { t: "poly", pts: p.pts.map(([x, y]) => [X(x), Y(y)]), w, fill: "none", lead: true };
      if (p.t === "pline") return { t: "poly", open: true, pts: p.pts.map(([x, y]) => [X(x), Y(y)]), w, fill: "none", lead: true };
      if (p.t === "path") {
        const d = p.d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => `${(X(Number(a))).toFixed(2)} ${(Y(Number(b))).toFixed(2)}`);
        return { t: "path", d, w, fill: "none", lead: true };
      }
      return null;
    }).filter(Boolean);
  }
  const PW = 80, TH = 46, BH = 54, GX = 10, GY = 10;
  const guideOpt = (p) => p.guide && p.guide !== "auto" ? p.guide : p.defGuide || "none";
  const tCopyShape = {
    id: "t.copyShape",
    instruction: "うえの おてほんと おなじ かたちを、したの わくに かきましょう。",
    defaults: { set: "basic", defGuide: "trace" },
    levels: { basic: { set: "basic", defGuide: "trace" }, normal: { set: "normal", defGuide: "none" }, challenge: { set: "challenge", defGuide: "none" } },
    generate(rng, p) {
      const pool = Object.keys(COPY[p.set] || COPY.basic);
      const names = rng.shuffle(pool).slice(0, 4), g = guideOpt(p);
      const items = [], keys = [], shapes = [];
      names.forEach((nm, i) => {
        const col = i % 2, row = Math.floor(i / 2), x0 = 2 + col * (PW + GX), y0 = 2 + row * (TH + BH + GY);
        const k = rng.pick([0.9, 1, 1.05]), flip = rng.chance(0.5);
        const parts = COPY[p.set][nm]();
        items.push(rect(x0, y0, PW, TH, { w: 0.6 }), rect(x0, y0 + TH, PW, BH, { w: 0.6 }));
        items.push(...placeShape(parts, x0 + PW / 2, y0 + TH / 2, k, flip, 1));
        const lower = placeShape(parts, x0 + PW / 2, y0 + TH + BH / 2, k, flip, 1);
        if (g === "trace") items.push(...paint(lower, FAINT, { w: 0.7, dash: "dash" }));
        keys.push(...paint(lower, RED));
        shapes.push({ nm, k, flip });
      });
      const W = 2 * PW + GX + 4, H = 2 * (TH + BH) + GY + 4;
      const f = (extra) => ({ type: "draw", w: W, h: H, items: [...items, ...extra], scaleK: 1 });
      return {
        key: `cs:${p.set}:${shapes.map((s) => `${s.nm}${s.k}${s.flip ? "f" : ""}`).join(",")}:${g}`,
        softKey: `cs:${names.join(",")}`,
        text: "", noAnswerBox: true, paper: true, wide: true,
        figure: f([]),
        answer: { display: "", figure: f(keys) },
        workspace: { type: "none" },
        meta: { set: p.set, shapes }
      };
    },
    verify(pr, p) {
      const { set, shapes } = pr.meta;
      if (set !== p.set || shapes.length !== 4 || new Set(shapes.map((s) => s.nm)).size !== 4) return "形の えらびかたが ちがう";
      if (shapes.some((s) => !COPY[set][s.nm])) return "ない 形";
      return null;
    }
  };

  // ===================== おなじ かたちを くりかえし かこう =====================
  // 正方形の わくの 中に、かどと まん中の 点(3×3)を むすぶ 線で 形を つくる
  const LAT = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) LAT.push([c, r]);
  const SEGS = [];
  for (let i = 0; i < 9; i++) for (let j = i + 1; j < 9; j++) {
    const [a, b] = [LAT[i], LAT[j]], dx = b[0] - a[0], dy = b[1] - a[1];
    if (Math.max(Math.abs(dx), Math.abs(dy)) === 1 || Math.abs(dx) === Math.abs(dy)) SEGS.push([i, j]);   // となり・ななめ 45°
  }
  const onFrame = ([i, j]) => { const [a, b] = [LAT[i], LAT[j]]; return a[0] === b[0] && (a[0] === 0 || a[0] === 2) || a[1] === b[1] && (a[1] === 0 || a[1] === 2); };
  const ROWK = { basic: [1, 2], normal: [2, 3], challenge: [3, 5] };
  function rowShape(rng, n) {
    for (let t = 0; t < 200; t++) {
      const segs = rng.shuffle(SEGS.filter((s) => !onFrame(s))).slice(0, n);
      // おなじ 向きで かさなる 線は つかわない
      const dir = (s) => { const [a, b] = [LAT[s[0]], LAT[s[1]]]; return [b[0] - a[0], b[1] - a[1]]; };
      const overlap = segs.some((s, i) => segs.some((u, j) => {
        if (j <= i) return false;
        const [p1, p2] = [LAT[s[0]], LAT[s[1]]], [q1, q2] = [LAT[u[0]], LAT[u[1]]], d1 = dir(s), d2 = dir(u);
        if (d1[0] * d2[1] - d1[1] * d2[0] !== 0) return false;
        const cr = (q) => (q[0] - p1[0]) * d1[1] - (q[1] - p1[1]) * d1[0];
        return cr(q1) === 0 && cr(q2) === 0;
      }));
      if (!overlap) return segs.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    }
    return null;
  }
  const tCopyRow = {
    id: "t.copyRow",
    instruction: "ひだりの おてほんと おなじ かたちを、みぎの わくに かきましょう。",
    defaults: { set: "basic", defGuide: "trace" },
    levels: { basic: { set: "basic", defGuide: "trace" }, normal: { set: "normal", defGuide: "none" }, challenge: { set: "challenge", defGuide: "none" } },
    generate(rng, p) {
      const [lo, hi] = ROWK[p.set] || ROWK.basic, g = guideOpt(p);
      const S = 30, gap = 9, items = [], keys = [], rows = [];
      for (let r = 0; r < 4; r++) {
        const segs = rowShape(rng, rng.int(lo, hi));
        if (!segs) throw new Error("形が つくれない");
        rows.push(segs);
        const y0 = 2 + r * (S + gap);
        items.push(txt(3, y0 + S / 2 + 2, r + 1, 5, { bold: true }));
        items.push(line(8 + S + 6, y0 - 2, 8 + S + 6, y0 + S + 2, { w: 0.5, cap: "butt" }));
        for (let c = 0; c < 4; c++) {
          const x0 = 8 + c * (S + 6) + (c ? 6 : 0);
          items.push(rect(x0, y0, S, S, { w: c ? 0.6 : 1 }));
          const segItems = segs.map(([i, j]) => line(x0 + 3 + LAT[i][0] * (S - 6) / 2, y0 + 3 + LAT[i][1] * (S - 6) / 2, x0 + 3 + LAT[j][0] * (S - 6) / 2, y0 + 3 + LAT[j][1] * (S - 6) / 2, { w: 0.9 }));
          const inner = rect(x0 + 3, y0 + 3, S - 6, S - 6, { w: 0.9 });
          if (c === 0) items.push(inner, ...segItems);
          else {
            if (g === "trace" && c === 1) items.push(...paint([inner, ...segItems], FAINT, { w: 0.7, dash: "dash" }));
            keys.push(...paint([inner, ...segItems], RED));
          }
        }
      }
      const W = 8 + 4 * (S + 6) + 6, H = 4 * (S + gap) + 2;
      const f = (extra) => ({ type: "draw", w: W, h: H, items: [...items, ...extra], scaleK: 1 });
      return {
        key: `cr:${p.set}:${rows.map((s) => s.map((q) => q.join("")).join(".")).join("|")}:${g}`,
        softKey: `cr:${rows[0].map((q) => q.join("")).join(".")}`,
        text: "", noAnswerBox: true, paper: true, wide: true,
        figure: f([]),
        answer: { display: "", figure: f(keys) },
        workspace: { type: "none" },
        meta: { set: p.set, rows }
      };
    },
    verify(pr, p) {
      const [lo, hi] = ROWK[p.set] || ROWK.basic;
      if (pr.meta.rows.some((s) => s.length < lo || s.length > hi)) return "線の 数が ちがう";
      return null;
    }
  };

  // ===================== かたちの じゅんばん =====================
  // きまり:A B / A B C / A A B / A B B / A B C D。1だんに 6マス。下の だんほど かく マスが ふえる
  const PATS = { basic: ["AB"], normal: ["ABC", "AB", "AAB"], challenge: ["ABC", "ABB", "AAB", "ABCD"] };
  const SEQSET = { basic: ["maru", "kuro", "plus", "san"], normal: ["maru", "kuro", "plus", "san", "shi", "batsu"], challenge: SHAPES };
  const tSeqRow = {
    id: "t.seqRow",
    instruction: "じゅんばんの きまりを みつけて、あいている マスに かたちを かきましょう。うすい かたちは なぞりましょう。",
    defaults: { set: "basic" },
    levels: { basic: { set: "basic" }, normal: { set: "normal" }, challenge: { set: "challenge" } },
    generate(rng, p) {
      const set = PATS[p.set] ? p.set : "basic", N = 6, S = 24, rows = [], items = [], keys = [];
      for (let r = 0; r < 4; r++) {
        const pat = rng.pick(PATS[set]), letters = [...new Set(pat)];
        const syms = rng.shuffle(SEQSET[set].slice()).slice(0, letters.length);
        const seq = Array.from({ length: N }, (_, i) => syms[letters.indexOf(pat[i % pat.length])]);
        // かく マス(blank)と なぞる マス(faint)。さいしょの 1しゅうは かならず 見せる
        const rest = rng.shuffle([...Array(N).keys()].filter((i) => i >= pat.length));
        const nb = set === "basic" ? [0, 1, 1, 2][r] : set === "normal" ? [1, 1, 2, 2][r] : [1, 2, 2, 3][r];
        const nf = set === "challenge" ? 0 : [1, 1, 1, 0][r];
        const blank = rest.slice(0, nb), faint = rest.slice(nb, nb + nf);
        rows.push({ pat, seq, blank, faint });
        const y0 = 2 + r * (S + 10);
        for (let i = 0; i < N; i++) {
          const x0 = 2 + i * S;
          items.push(rect(x0, y0, S, S, { w: 0.6 }));
          const sh = shape(seq[i], x0 + S / 2, y0 + S / 2, 13, 1);
          if (blank.includes(i)) keys.push(...paint(sh, RED));
          else if (faint.includes(i)) { items.push(...paint(sh, FAINT)); keys.push(...paint(sh, RED)); }
          else items.push(...sh);
        }
        items.push(rect(2, y0, N * S, S, { w: 1 }));
      }
      const W = 4 + N * S, H = 4 * (S + 10);
      const f = (extra) => ({ type: "draw", w: W, h: H, items: [...items, ...extra], scaleK: 1 });
      return {
        key: `sr:${set}:${rows.map((q) => `${q.seq.join(".")}/${q.blank.join(".")}/${q.faint.join(".")}`).join("|")}`,
        softKey: `sr:${rows[0].seq.join(".")}`,
        text: "", noAnswerBox: true, paper: true, wide: true,
        figure: f([]),
        answer: { display: "", figure: f(keys) },
        workspace: { type: "none" },
        meta: { set, rows }
      };
    },
    verify(pr) {
      for (const q of pr.meta.rows) {
        const L2 = q.pat.length;
        for (let i = 0; i < q.seq.length; i++) if (q.seq[i] !== q.seq[i % L2]) return "きまりに あわない";
        if ([...q.blank, ...q.faint].some((i) => i < L2)) return "さいしょの 1しゅうが 見えない";
        // ちがう 文字は ちがう 形
        const m = new Map();
        for (let i = 0; i < L2; i++) { if (m.has(q.pat[i]) && m.get(q.pat[i]) !== q.seq[i]) return "形が ずれる"; m.set(q.pat[i], q.seq[i]); }
        if (new Set(m.values()).size !== m.size) return "おなじ 形が 2つの 文字に";
      }
      return null;
    }
  };

  // ===================== かたちの じゅんばんめいろ =====================
  const MZ = {
    basic: { seq: ["maru", "kuro"], R: 4, C: 5, others: ["san", "kurosh"], minL: 10, bridge: false, induced: true },
    normal: { seq: ["maru", "san", "shi"], R: 5, C: 4, others: ["kuro", "kurosh", "kurosan"], minL: 9, bridge: false },
    challenge: { seq: ["maru", "san", "shi"], R: 5, C: 3, others: [], minL: 9, bridge: true }
  };
  const ek = (a, b) => [a, b].sort().join("|");
  // induced:道の マスどうしが、となりの じゅんばん いがいで くっつかない(○● の 2つの くりかえしは、くっつくと ちかみちが できる)
  function seqPath(rng, R, C, minL, induced) {
    const goal = [R - 1, C - 1];
    for (let t = 0; t < 400; t++) {
      const path = [[0, 0]], seen = new Set(["0,0"]);
      let steps = 0;
      const rec = () => {
        if (++steps > 3000) return false;
        const [r, c] = path[path.length - 1];
        if (r === goal[0] && c === goal[1]) return path.length >= minL;
        for (const [dr, dc] of rng.shuffle([[1, 0], [-1, 0], [0, 1], [0, -1]])) {
          const q = [r + dr, c + dc];
          if (q[0] < 0 || q[1] < 0 || q[0] >= R || q[1] >= C || seen.has(q.join())) continue;
          if (induced && path.slice(0, -1).some(([a, b]) => Math.abs(a - q[0]) + Math.abs(b - q[1]) === 1)) continue;
          path.push(q); seen.add(q.join());
          if (rec()) return true;
          path.pop(); seen.delete(q.join());
        }
        return false;
      };
      if (rec()) return path;
    }
    return null;
  }
  // スタートから きまりの じゅんに すすんで ゴールに つく 道の 数(2で うちきり)
  function countWays(grid, seq, R, C, edgeOk) {
    let n = 0;
    const seen = new Set(["0,0"]);
    const rec = (r, c, i) => {
      if (n > 1) return;
      if (r === R - 1 && c === C - 1) { n++; return; }
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const q = [r + dr, c + dc];
        if (q[0] < 0 || q[1] < 0 || q[0] >= R || q[1] >= C || seen.has(q.join())) continue;
        if (!edgeOk([r, c], q) || grid[q[0]][q[1]] !== seq[(i + 1) % seq.length]) continue;
        seen.add(q.join()); rec(q[0], q[1], i + 1); seen.delete(q.join());
      }
    };
    if (grid[0][0] === seq[0]) rec(0, 0, 0);
    return n;
  }
  const tSeqMaze = {
    id: "t.seqMaze",
    instruction: "スタートから、うえの じゅんばんで となりの マスへ すすみます。ゴールまで せんを ひきましょう。",
    defaults: { set: "basic" },
    levels: { basic: { set: "basic" }, normal: { set: "normal" }, challenge: { set: "challenge" } },
    generate(rng, p) {
      const m = MZ[p.set] || MZ.basic, { seq, R, C } = m;
      for (let t = 0; t < 300; t++) {
        const path = seqPath(rng, R, C, m.minL, m.induced);
        if (!path) continue;
        const grid = Array.from({ length: R }, () => Array(C).fill(null));
        path.forEach(([r, c], i) => grid[r][c] = seq[i % seq.length]);
        // はし:道の はしは かならず。ほかは はんぶんくらい
        let edges = null;
        if (m.bridge) {
          edges = new Set(path.slice(1).map((q, i) => ek(path[i].join(), q.join())));
          for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) for (const [dr, dc] of [[1, 0], [0, 1]]) {
            const q = [r + dr, c + dc];
            if (q[0] < R && q[1] < C && rng.chance(0.55)) edges.add(ek([r, c].join(), q.join()));
          }
        }
        const pool = [...seq, ...seq, ...m.others];
        for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (!grid[r][c]) grid[r][c] = rng.pick(pool);
        const edgeOk = edges ? (a, b) => edges.has(ek(a.join(), b.join())) : () => true;
        if (countWays(grid, seq, R, C, edgeOk) !== 1) continue;
        // ゴールの マスで おわる(ゴールの 形は じゅんばんの つづき)
        const S = m.bridge ? 24 : Math.min(30, 150 / C), gap = m.bridge ? 13 : 0, x0 = 16, y0 = 18;
        const X = (c) => x0 + c * (S + gap), Y = (r) => y0 + r * (S + gap);
        const items = [], keys = [];
        // うえの じゅんばん(形 → 形 → …)
        items.push(txt(2, 7, "じゅんばん", 3.8, { anchor: "start", bold: true }));
        [...seq, seq[0]].forEach((k, i) => {
          const cx = 30 + i * 17;
          items.push(...shape(k, cx, 6, 8, 0.8));
          if (i < seq.length) items.push(txt(cx + 8.5, 7.4, "→", 4));
        });
        items.push(txt(30 + (seq.length + 1) * 17 - 7, 7.4, "…", 4, { anchor: "start" }));
        if (m.bridge) {
          for (const e of edges) {
            const [a, b] = e.split("|").map((s) => s.split(",").map(Number));
            if (a[0] === b[0]) { const yy = Y(a[0]) + S / 2, xa = X(Math.min(a[1], b[1])) + S, xb = xa + gap; items.push(line(xa, yy - 3, xb, yy - 3, { w: 0.5, cap: "butt" }), line(xa, yy + 3, xb, yy + 3, { w: 0.5, cap: "butt" })); }
            else { const xx = X(a[1]) + S / 2, ya = Y(Math.min(a[0], b[0])) + S, yb = ya + gap; items.push(line(xx - 3, ya, xx - 3, yb, { w: 0.5, cap: "butt" }), line(xx + 3, ya, xx + 3, yb, { w: 0.5, cap: "butt" })); }
          }
        }
        for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
          items.push(rect(X(c), Y(r), S, S, { w: m.bridge ? 0.6 : 0.5, fill: "white" }));
          items.push(...shape(grid[r][c], X(c) + S / 2, Y(r) + S / 2, S * 0.56, 1));
        }
        if (!m.bridge) items.push(rect(x0, y0, C * S, R * S, { w: 0.9 }));
        // スタート(左から)・ゴール(右へ)の やじるし
        const arrow = (xa, ya, xb, yb) => [line(xa, ya, xb, yb, { w: 1.6, cap: "butt" }), { t: "poly", pts: [[xb + 3, yb], [xb - 1, yb - 3], [xb - 1, yb + 3]], w: 0, fill: "black", lead: true }];
        items.push(...arrow(2, Y(0) + S / 2, x0 - 4, Y(0) + S / 2), txt(2, Y(0) + S / 2 - 4, "スタート", 3.2, { anchor: "start", bold: true }));
        const gx = X(C - 1) + S + 2, gy = Y(R - 1) + S / 2;
        items.push(...arrow(gx, gy, gx + 9, gy), txt(gx + 1, gy - 4, "ゴール", 3.2, { anchor: "start", bold: true }));
        const ctr = ([r, c]) => [X(c) + S / 2, Y(r) + S / 2];
        for (let i = 1; i < path.length; i++) { const [a1, b1] = ctr(path[i - 1]), [a2, b2] = ctr(path[i]); keys.push({ t: "line", x1: a1, y1: b1, x2: a2, y2: b2, w: 1.3, color: RED, cap: "round" }); }
        const W = gx + 24, H = Y(R - 1) + S + 3;
        const f = (extra) => ({ type: "draw", w: W, h: H, items: [...items, ...extra], scaleK: 1 });
        return {
          key: `sm:${p.set}:${grid.flat().join(".")}:${edges ? [...edges].sort().join(";") : ""}`,
          softKey: `sm:${p.set}:${path.map((q) => q.join("")).join("")}`,
          text: "", noAnswerBox: true, paper: true, wide: true,
          figure: f([]),
          answer: { display: "", figure: f(keys) },
          workspace: { type: "none" },
          meta: { set: p.set, grid, path, edges: edges ? [...edges] : null }
        };
      }
      throw new Error("じゅんばんめいろが つくれない");
    },
    verify(pr, p) {
      const m = MZ[pr.meta.set], { grid, path, edges } = pr.meta, R = grid.length, C = grid[0].length;
      const E = edges ? new Set(edges) : null, edgeOk = E ? (a, b) => E.has(ek(a.join(), b.join())) : () => true;
      for (let i = 0; i < path.length; i++) {
        if (grid[path[i][0]][path[i][1]] !== m.seq[i % m.seq.length]) return "道の 形が じゅんばんで ない";
        if (i && (Math.abs(path[i][0] - path[i - 1][0]) + Math.abs(path[i][1] - path[i - 1][1]) !== 1 || !edgeOk(path[i - 1], path[i]))) return "となりで ない";
      }
      if (path[path.length - 1].join() !== [R - 1, C - 1].join()) return "ゴールで おわらない";
      if (countWays(grid, m.seq, R, C, edgeOk) !== 1) return "道が 1つに きまらない";
      return null;
    }
  };

  tokushi.push(tCopyShape, tCopyRow, tSeqRow, tSeqMaze);
  // 「計算・パズル」にも 入れる
  if (typeof puzzleStage !== "undefined") {
    puzzleStage.units.push({ name: "みる・うつす・じゅんばん", domain: "パズル", from: [
      ["t.copyShape", null, { label: "おなじ かたちを かこう", kinds: ["figure"], onePage: true, paper: true, options: [{ key: "guide", label: "なぞり せん", choices: [["auto", "★に合わせる(★は あり)"], ["trace", "うすい なぞり せん あり"], ["none", "なし"]] }] }],
      ["t.copyRow", null, { label: "おなじ かたちを くりかえし かこう", kinds: ["figure"], onePage: true, paper: true, options: [{ key: "guide", label: "なぞり せん", choices: [["auto", "★に合わせる(★は あり)"], ["trace", "うすい なぞり せん あり"], ["none", "なし"]] }] }],
      ["t.seqRow", null, { label: "かたちの じゅんばん", kinds: ["figure"], onePage: true, paper: true }],
      ["t.seqMaze", null, { label: "じゅんばんめいろ", kinds: ["figure"], onePage: true, paper: true }]
    ] });
    puzzleStage.note += "、もしゃ・かたちの じゅんばん";
  }
})();
