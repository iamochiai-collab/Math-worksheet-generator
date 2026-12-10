// 特別支援:週の アイデア(2026/12/10 先生 OK「1234で やってみて」)。
//  - t.dotConnect  てんつなぎ(1→2→3… と じゅんに 点を つなぐと 絵が でる)
//  - t.shopSugoroku おかいもの すごろく(サイコロの 目で すすみ、とまった マスの しなものの ごうけい)
//  - t.cardNum     数字カードで 数を つくる(いちばん 大きい 数・小さい 数)
//  - t.tangram     タングラム(7まいの いたで かたちを つくる。いたの せんを かく)
(() => {
  const RED = "#d7263d";
  const line = (x1, y1, x2, y2, o = {}) => ({ t: "line", x1, y1, x2, y2, w: 0.9, cap: "round", lead: true, ...o });
  const rect = (x, y, w, h, o = {}) => ({ t: "poly", pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], w: 0.5, fill: "none", lead: true, ...o });
  const txt = (x, y, s, size, o = {}) => ({ t: "text", x, y, s: String(s), size, halo: false, ...o });
  const dotI = (x, y, r = 1.3, o = {}) => ({ t: "circle", cx: x, cy: y, r, w: 0, fill: "black", lead: true, ...o });
  const draw = (W, H, items) => ({ type: "draw", w: W, h: H, items: items.filter(Boolean), scaleK: 1 });
  const pick = (p, key, def) => p[key] && p[key] !== "auto" ? p[key] : def;
  function inPoly([x, y], poly) {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [x1, y1] = poly[i], [x2, y2] = poly[j];
      if (y1 > y !== y2 > y && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1) c = !c;
    }
    return c;
  }

  // ===================== てんつなぎ =====================
  // 絵は 0〜100 の 中に かく。pts は 線の かど(c: かならず 点に する ところ)。
  const star = () => Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 20 : 48;
    return [50 + r * Math.cos(a), 54 + r * Math.sin(a)];
  });
  const heart = () => {
    // 上の くぼみ(0)と 下の さき(中ほど)が かど。あいだは なめらかな 線
    const out = [];
    for (let i = 0; i <= 40; i++) {
      const t = Math.PI * (i / 40) * 2;
      const x = 16 * Math.sin(t) ** 3, y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      out.push([50 + x * 2.8, 46 + y * 2.8]);
    }
    out.pop();
    return out;
  };
  // まるい かたち:t=-90°(上)から まわる。k は よこの のび
  function polar(cx, cy, rf, k = 1) {
    return Array.from({ length: 48 }, (_, i) => {
      const t = -Math.PI / 2 + i * Math.PI * 2 / 48, r = rf(t);
      return [cx + r * Math.cos(t) * k, cy + r * Math.sin(t)];
    });
  }
  const DC_SHAPES = [
    { name: "ほし", pts: star() },
    { name: "いえ", pts: [[15, 95], [15, 48], [50, 12], [64, 26], [64, 12], [76, 12], [76, 38], [85, 48], [85, 95]], deco: [[42, 95, 42, 72], [42, 72, 58, 72], [58, 72, 58, 95]] },
    { name: "さかな", pts: [[5, 50], [25, 28], [55, 22], [75, 38], [95, 20], [90, 50], [95, 80], [75, 62], [55, 78], [25, 72]], eye: [24, 46, 3] },
    { name: "くるま", pts: [[5, 74], [5, 54], [24, 51], [34, 30], [70, 30], [82, 51], [95, 55], [95, 74]], wheels: [[27, 76, 9], [73, 76, 9]] },
    { name: "ねこ", pts: [[14, 92], [8, 45], [14, 8], [38, 28], [62, 28], [86, 8], [92, 45], [86, 92]], eyes: [[36, 52, 3], [64, 52, 3]] },
    { name: "き", pts: [[50, 4], [70, 28], [60, 28], [80, 52], [66, 52], [88, 78], [56, 78], [56, 96], [44, 96], [44, 78], [12, 78], [34, 52], [20, 52], [40, 28], [30, 28]] },
    { name: "ロケット", pts: [[50, 2], [64, 22], [64, 68], [78, 86], [64, 84], [60, 94], [40, 94], [36, 84], [22, 86], [36, 68], [36, 22]], eye: [50, 40, 6] },
    { name: "ハート", pts: heart(), corners: [0, 20] },
    // かんたんな かたち(すうじなしでも つなぎやすい)
    { name: "しかく", pts: [[14, 14], [86, 14], [86, 86], [14, 86]] },
    { name: "さんかく", pts: [[50, 8], [94, 88], [6, 88]] },
    { name: "ひしがた", pts: [[50, 4], [86, 50], [50, 96], [14, 50]] },
    { name: "ろっかくけい", pts: [[30, 12], [70, 12], [92, 50], [70, 88], [30, 88], [8, 50]] },
    { name: "やじるし", pts: [[4, 36], [54, 36], [54, 12], [96, 50], [54, 88], [54, 64], [4, 64]] },
    { name: "コップ", pts: [[16, 12], [84, 12], [72, 92], [28, 92]] },
    { name: "まる", pts: polar(50, 50, () => 44), corners: [0] },
    { name: "たまご", pts: polar(50, 54, (t) => Math.sin(t) < 0 ? 46 - 8 * Math.abs(Math.cos(t)) : 38, 0.82), corners: [0] },
    { name: "おにぎり", pts: polar(50, 56, (t) => 40 * (1 + 0.16 * Math.cos(3 * (t + Math.PI / 2)))), corners: [0], deco: [[38, 70, 62, 70], [38, 70, 38, 89], [62, 70, 62, 89]] },
    { name: "ふうせん", pts: polar(50, 38, () => 34, 0.85), corners: [0], deco: [[50, 69, 46, 80], [46, 80, 54, 90], [54, 90, 50, 99]] },
    { name: "りんご", pts: polar(50, 54, (t) => 42 * (1 - 0.22 * Math.exp(-((t + Math.PI / 2) ** 2) / 0.05))), corners: [0], deco: [[50, 21, 54, 6]] }
  ];
  // かどを みんな 入れて、n この 点に する(のこりは 線の 長さで わける)
  function resample(shape, n) {
    const P = shape.pts, m = P.length;
    const cs = shape.corners || P.map((_, i) => i);
    if (cs.length > n) return null;
    const seg = cs.map((c, k) => {
      const e = cs[(k + 1) % cs.length], path = [P[c]];
      for (let i = (c + 1) % m; ; i = (i + 1) % m) { path.push(P[i]); if (i === e) break; }
      let L = 0;
      for (let i = 1; i < path.length; i++) L += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
      return { path, L };
    });
    const total = seg.reduce((a, s) => a + s.L, 0), extra = n - cs.length;
    const raw = seg.map((s) => extra * s.L / total), add = raw.map(Math.floor);
    let left = extra - add.reduce((a, b) => a + b, 0);
    raw.map((r, i) => [r - add[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { add[i]++; left--; } });
    const out = [];
    seg.forEach((s, k) => {
      out.push(s.path[0]);
      for (let j = 1; j <= add[k]; j++) {
        let d = s.L * j / (add[k] + 1);
        for (let i = 1; i < s.path.length; i++) {
          const [x1, y1] = s.path[i - 1], [x2, y2] = s.path[i], l = Math.hypot(x2 - x1, y2 - y1);
          if (d <= l || i === s.path.length - 1) { const t = l ? Math.min(1, d / l) : 0; out.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]); break; }
          d -= l;
        }
      }
    });
    return out;
  }
  // ちかくの 点で まよわない:線で つながって いない とおくの 点(3つ いじょう はなれた 点)は、となりの 点より 1.35ばい いじょう とおい
  function nearOk(pts) {
    const n = pts.length, D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    for (let i = 0; i < n; i++) {
      const lim = Math.max(D(pts[i], pts[(i + 1) % n]), D(pts[i], pts[(i - 1 + n) % n])) * 1.35;
      for (let j = 0; j < n; j++) {
        const k = Math.min((j - i + n) % n, (i - j + n) % n);
        if (k >= 3 && D(pts[i], pts[j]) < lim) return false;
      }
    }
    return true;
  }
  const DC = { basic: { n: 10, step: 1 }, normal: { n: 20, step: 1 }, challenge: { n: 30, step: 1 } };
  const tDotConnect = {
    id: "t.dotConnect",
    instruction: null,
    defaults: { set: "basic" },
    levels: { basic: { set: "basic" }, normal: { set: "normal" }, challenge: { set: "challenge" } },
    generate(rng, p) {
      const base = DC[p.set] || DC.basic;
      const nonum = pick(p, "num", base.num || "on") === "off";
      let n = Number(pick(p, "dots", nonum ? { basic: 14, normal: 20, challenge: 28 }[p.set] || 14 : base.n));
      const step = Number(pick(p, "step", base.step));
      const start = step === 1 ? 1 : step;
      let shape, pts;
      if (nonum) {
        // すうじなし:どの 点も、つなぐ 2つが いちばん ちかい 点に なる ものだけ(ほかの 点は はっきり とおい)
        n = Math.max(n, 14);
        for (const sh of rng.shuffle(DC_SHAPES.slice())) {
          for (let m = n; m <= n + 16 && !pts; m += 2) {
            if ((sh.corners || sh.pts).length > m) continue;
            const q = resample(sh, m);
            if (q && nearOk(q)) { shape = sh; pts = q; n = m; }
          }
          if (pts) break;
        }
        if (!pts) throw new Error("ちかくの 点で つなげる 絵が ない");
      } else {
        const cands = DC_SHAPES.filter((s) => (s.corners || s.pts).length <= n);
        shape = rng.pick(cands);
        pts = resample(shape, n);
      }
      // はじまりの 点と まわる 向きを かえる
      const off = rng.int(0, n - 1);
      pts = [...pts.slice(off), ...pts.slice(0, off)];
      if (rng.chance(0.5)) pts = [pts[0], ...pts.slice(1).reverse()];
      const S = n >= 30 ? 1.55 : 1.45, X0 = 88 - 50 * S, Y0 = 6, mp = ([x, y]) => [X0 + x * S, Y0 + y * S];
      const poly = shape.pts;
      const items = [], keys = [], nums = pts.map((_, i) => start + i * step);
      const fs = nums[nums.length - 1] >= 100 ? 3.2 : 3.7;
      pts.forEach((q, i) => {
        const prev = pts[(i - 1 + n) % n], next = pts[(i + 1) % n];
        // 外がわの 向き(となりの 2つの 辺の 法線の まん中)
        const nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; };
        const n1 = nrm(prev, q), n2 = nrm(q, next);
        let v = [n1[0] + n2[0], n1[1] + n2[1]];
        const lv = Math.hypot(v[0], v[1]);
        v = lv < 0.2 ? n1 : [v[0] / lv, v[1] / lv];
        if (inPoly([q[0] + v[0] * 2, q[1] + v[1] * 2], poly)) v = [-v[0], -v[1]];
        const [x, y] = mp(q);
        items.push(dotI(x, y, nonum ? 1.4 : 1.1));
        if (!nonum) items.push(txt(x + v[0] * 4.6, y + v[1] * 4.6 + fs * 0.35, nums[i], fs, { bold: i === 0 }));
        const [x2, y2] = mp(next);
        keys.push({ t: "line", x1: x, y1: y, x2, y2, w: 1, cap: "round", color: RED });
      });
      // はじめの 点に ◎(★1 か 設定)
      if (pick(p, "mark", p.set === "basic" ? "on" : "off") === "on") {
        const [x, y] = mp(pts[0]);
        items.push({ t: "circle", cx: x, cy: y, r: 2.6, w: 0.6, fill: "none", lead: true });
      }
      // 目・まど・タイヤ(絵が わかりやすく なるように)
      const deco = [];
      if (shape.eye) { const [x, y] = mp(shape.eye); deco.push({ t: "circle", cx: x, cy: y, r: shape.eye[2] * S * 0.6, w: 0.6, fill: "none", lead: true }); }
      // すうじなしの ときは 目を 白ぬきに(点と まちがえない ように)
      (shape.eyes || []).forEach((e) => { const [x, y] = mp(e); deco.push(nonum ? { t: "circle", cx: x, cy: y, r: e[2] * S * 0.9, w: 0.6, fill: "none", lead: true } : { t: "circle", cx: x, cy: y, r: e[2] * S * 0.6, w: 0, fill: "black", lead: true }); });
      (shape.wheels || []).forEach((e) => { const [x, y] = mp(e); deco.push({ t: "circle", cx: x, cy: y, r: e[2] * S, w: 0.7, fill: "none", lead: true }); });
      (shape.deco || []).forEach(([a, b, c, d]) => { const [x1, y1] = mp([a, b]), [x2, y2] = mp([c, d]); deco.push(line(x1, y1, x2, y2, { w: 0.7 })); });
      const H = Y0 + 100 * S + 6;
      const say = step === 1 ? "1から" : `${start}から ${step}とびで`;
      return {
        key: nonum ? `dn0:${shape.name}:${n}` : `dn:${shape.name}:${n}:${step}:${off}`,
        softKey: `dn${nonum ? 0 : ""}:${shape.name}:${n}`,
        text: nonum ? "ちかくの てんを じゅんに せんで つなぎましょう。ぐるっと ひとまわり したら、できあがり。なんの えが できるかな。"
          : `${say} じゅんばんに てんを せんで つなぎましょう。さいごの ${nums[n - 1]}は ${start}に つなぎます。なんの えが できるかな。`,
        noAnswerBox: true, paper: true, wide: true,
        figure: draw(176, H, [...deco, ...items]),
        answer: { display: "", figure: draw(176, H, [...deco, ...keys, ...items, txt(176 - 4, H - 2, `(${shape.name})`, 4.4, { anchor: "end", color: RED, bold: true })]) },
        workspace: { type: "none" },
        meta: { n, step, start, nums, shape: shape.name, nonum, pts }
      };
    },
    verify(pr) {
      const { n, step, start, nums, nonum, pts } = pr.meta;
      if (nonum && !nearOk(pts)) return "ちかくの 点が まぎらわしい";
      if (nums.length !== n) return "点の 数が ちがう";
      if (nums.some((v, i) => v !== start + i * step)) return "数の じゅんばんが ちがう";
      if (pr.answer.figure.items.filter((it) => it.t === "line" && it.color === RED).length !== n) return "線の 数";
      return null;
    }
  };

  // ===================== おかいもの すごろく =====================
  const GOODS = [["apple", "りんご"], ["mikan", "みかん"], ["banana", "バナナ"], ["onigiri", "おにぎり"], ["cookie", "クッキー"], ["pencil", "えんぴつ"], ["notebook", "ノート"],
    ["egg", "たまご"], ["strawberry", "いちご"], ["candy", "あめ"], ["donut", "ドーナツ"], ["juicepack", "ジュース"], ["eraser", "けしゴム"], ["grape", "ぶどう"], ["dango", "だんご"], ["petbottle", "おちゃ"]];
  // ねだん:p1 = 1〜9えん、p10 = 10えん だんい(10〜90)、p100 = 10えん だんい(100〜390)
  const PRICE = { p1: (rng) => rng.int(1, 9), p10: (rng) => rng.int(1, 9) * 10, p100: (rng) => rng.int(10, 39) * 10 };
  const SG = { basic: { price: "p1", m: 2, change: false }, normal: { price: "p10", m: 3, change: false }, challenge: { price: "p100", m: 3, change: true } };
  const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
  const die = (x, y, s, v) => [{ ...frame(x, y, s, s, 2), w: 0.7 }, ...PIPS[v].map(([a, b]) => ({ t: "circle", cx: x + s / 2 + a * s * 0.27, cy: y + s / 2 + b * s * 0.27, r: v === 1 ? s * 0.12 : s * 0.085, w: 0, fill: v === 1 ? "#c62828" : "black", lead: true }))];
  const tSugoroku = {
    id: "t.shopSugoroku",
    instruction: "サイコロを ふって すすみます。とまった マスの ものを かいます。",
    defaults: { set: "basic" },
    levels: { basic: { set: "basic" }, normal: { set: "normal" }, challenge: { set: "challenge" } },
    generate(rng, p) {
      const base = SG[p.set] || SG.basic;
      const pk = pick(p, "price", base.price), m = Number(pick(p, "throws", base.m)), change = pick(p, "change", base.change ? "on" : "off") === "on";
      const COLS = 5, ROWS = 3, NSQ = COLS * ROWS, CW = 31, CH = 25, GX = 3.5, GY = 7;
      const X0 = (176 - COLS * CW - (COLS - 1) * GX) / 2, Y0 = 2;
      // マスの いち(へびの ように おりかえす)
      const pos = (i) => { const r = Math.floor(i / COLS), c = r % 2 ? COLS - 1 - i % COLS : i % COLS; return [X0 + c * (CW + GX), Y0 + r * (CH + GY)]; };
      let dice;
      for (let t = 0; t < 100; t++) { dice = Array.from({ length: m }, () => rng.int(1, 6)); if (dice.reduce((a, b) => a + b, 0) <= NSQ - 2) break; }
      const goods = rng.shuffle(GOODS.slice()).slice(0, NSQ - 2).map(([k, nm]) => ({ k, nm, yen: PRICE[pk](rng) }));
      const items = [], keys = [];
      for (let i = 0; i < NSQ; i++) {
        const [x, y] = pos(i);
        items.push({ ...frame(x, y, CW, CH, 2), w: 0.6, ...i === 0 || i === NSQ - 1 ? { fill: "#eeeeee" } : {} });
        if (i === 0) items.push(txt(x + CW / 2, y + CH / 2 + 2, "スタート", 4.6, { bold: true }));
        else if (i === NSQ - 1) items.push(txt(x + CW / 2, y + CH / 2 + 2, "ゴール", 4.8, { bold: true }));
        else {
          const g = goods[i - 1], wide3 = g.yen >= 100, ix = wide3 ? x + 7 : x + 8.5, im = illust(g.k, ix, y + CH / 2 - 1.5, wide3 ? 10 : 12);
          if (im) items.push(im);
          items.push(txt(ix, y + CH - 2, g.nm, 2.8));
          items.push(txt(x + CW - 1.5, y + CH / 2 + 2.5, `${g.yen}えん`, wide3 ? 3.9 : 4.8, { anchor: "end", bold: true }));
        }
        // つぎの マスへの やじるし
        if (i < NSQ - 1) {
          const [nx, ny] = pos(i + 1);
          if (ny === y) {
            const ax = nx > x ? x + CW + 0.6 : x - 0.6, bx = nx > x ? nx - 0.6 : nx + CW + 0.6, cy = y + CH / 2, d = nx > x ? -1 : 1;
            items.push(line(ax, cy, bx, cy, { w: 0.5 }), { t: "path", d: `M${bx} ${cy} L${bx + d * 1.6} ${cy - 1.1} L${bx + d * 1.6} ${cy + 1.1} Z`, w: 0, fill: "black", lead: true });
          } else {
            const cx = x + CW / 2, ay = y + CH + 0.6, by = ny - 0.6;
            items.push(line(cx, ay, cx, by, { w: 0.5 }), { t: "path", d: `M${cx} ${by} L${cx - 1.1} ${by - 1.6} L${cx + 1.1} ${by - 1.6} Z`, w: 0, fill: "black", lead: true });
          }
        }
      }
      // とまった マス
      const stops = [];
      let at = 0;
      dice.forEach((d) => { at += d; stops.push(at); });
      stops.forEach((s) => { const [x, y] = pos(s); keys.push({ t: "poly", pts: [[x - 1.2, y - 1.2], [x + CW + 1.2, y - 1.2], [x + CW + 1.2, y + CH + 1.2], [x - 1.2, y + CH + 1.2]], w: 1.1, fill: "none", color: RED }); });
      const total = stops.reduce((a, s) => a + goods[s - 1].yen, 0);
      const pay = change ? [100, 500, 1000, 5000].find((v) => v > total) : 0;
      // サイコロの 目
      let y = Y0 + ROWS * (CH + GY) - GY + 6;
      items.push(txt(4, y + 7, "サイコロの め", 4.2, { anchor: "start", bold: true }));
      dice.forEach((d, i) => {
        const x = 36 + i * 32;
        items.push(txt(x, y + 7, `${i + 1}かいめ`, 3.6, { anchor: "start" }), ...die(x + 15, y, 11, d));
      });
      y += 18;
      const q = (no, s) => items.push(txt(4, y + 7, `(${no}) ${s}`, 4.4, { anchor: "start" }));
      q(1, "とまった マスに ○を つけましょう。");
      y += 13;
      q(2, "かった ものは ぜんぶで いくらですか。");
      items.push(rect(112, y - 1, 40, 12, { w: 0.8 }), txt(154, y + 7.5, "えん", 4.4, { anchor: "start" }));
      keys.push(txt(132, y + 8, total, 6.5, { color: RED, bold: true }));
      if (change) {
        y += 16;
        q(3, `${pay}えん だすと、おつりは いくらですか。`);
        items.push(rect(112, y - 1, 40, 12, { w: 0.8 }), txt(154, y + 7.5, "えん", 4.4, { anchor: "start" }));
        keys.push(txt(132, y + 8, pay - total, 6.5, { color: RED, bold: true }));
      }
      const H = y + 14;
      return {
        key: `sg:${pk}:${dice.join("")}:${goods.map((g) => g.yen).join(".")}`,
        softKey: `sg:${dice.join("")}`,
        text: "", noAnswerBox: true, paper: true, wide: true,
        figure: draw(176, H, items),
        answer: { display: "", figure: draw(176, H, [...items, ...keys]) },
        workspace: { type: "none" },
        meta: { dice, stops, prices: stops.map((s) => goods[s - 1].yen), total, pay, NSQ }
      };
    },
    verify(pr) {
      const { dice, stops, prices, total, pay, NSQ } = pr.meta;
      let at = 0;
      for (let i = 0; i < dice.length; i++) { at += dice[i]; if (stops[i] !== at) return "とまる マスが ちがう"; }
      if (at >= NSQ - 1) return "ゴールを こえた";
      if (prices.reduce((a, b) => a + b, 0) !== total) return "ごうけいが ちがう";
      if (pay && pay <= total) return "だす お金が たりない";
      return null;
    }
  };

  // ===================== 数字カードで 数を つくる =====================
  const CN = { basic: { k: 2, zero: false, second: false }, normal: { k: 3, zero: false, second: false }, challenge: { k: 3, zero: true, second: true } };
  const PLACE = ["いち", "じゅう", "ひゃく", "せん"];
  const tCardNum = {
    id: "t.cardNum",
    instruction: "カードを ぜんぶ 1かいずつ つかって、かずを つくります。",
    defaults: { set: "basic" },
    levels: { basic: { set: "basic" }, normal: { set: "normal" }, challenge: { set: "challenge" } },
    generate(rng, p) {
      const base = CN[p.set] || CN.basic;
      const k = Number(pick(p, "digits", base.k));
      const zero = pick(p, "zero", base.zero ? "on" : "off") === "on" && k >= 3;
      const second = pick(p, "second", base.second ? "on" : "off") === "on";
      const names = pick(p, "place", p.set === "challenge" ? "off" : "on") === "on";
      const ds = zero ? [0, ...rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, k - 1)] : rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, k);
      const cards = rng.shuffle(ds.slice());
      const desc = ds.slice().sort((a, b) => b - a), asc = ds.slice().sort((a, b) => a - b);
      if (asc[0] === 0) { const i = asc.findIndex((d) => d > 0); asc.unshift(asc.splice(i, 1)[0]); }
      const big = Number(desc.join("")), small = Number(asc.join(""));
      const sec = desc.slice(); [sec[k - 2], sec[k - 1]] = [sec[k - 1], sec[k - 2]];
      const big2 = Number(sec.join(""));
      const items = [], keys = [];
      // 上に カード、下に こたえの らんを よこに ならべる(1まいに 3〜4もん 入る ように)
      const CW2 = 13, CH2 = 17, cg = 4, cx0 = 88 - (k * CW2 + (k - 1) * cg) / 2;
      cards.forEach((d, i) => {
        const x = cx0 + i * (CW2 + cg);
        items.push({ ...frame(x, 1, CW2, CH2, 2), w: 0.8, fill: "#f4f4f4" }, txt(x + CW2 / 2, 1 + CH2 / 2 + 3.6, d, 10.5, { bold: true }));
      });
      const asks = [["いちばん おおきい かず", big], ["いちばん ちいさい かず", small]];
      if (second) asks.push(["2ばんめに おおきい かず", big2]);
      const BW = 12, BH = 12, colW = 176 / asks.length;
      const y = CH2 + 9;
      asks.forEach(([label, v], qi) => {
        const cx = colW * qi + colW / 2, bx0 = cx - k * BW / 2;
        items.push(txt(cx, y, label, asks.length === 3 ? 3.9 : 4.3, { bold: true }));
        if (names) for (let j = 0; j < k; j++) items.push(txt(bx0 + j * BW + BW / 2, y + 6, PLACE[k - 1 - j], 3, { color: "#555" }));
        const by = y + (names ? 8 : 3.5);
        for (let j = 0; j < k; j++) {
          items.push(rect(bx0 + j * BW, by, BW, BH, { w: 0.8 }));
          keys.push(txt(bx0 + j * BW + BW / 2, by + BH / 2 + 2.8, String(v)[j], 7.5, { color: RED, bold: true }));
        }
      });
      const H = y + (names ? 8 : 3.5) + BH + 2;
      return {
        key: `cn:${cards.join("")}:${second ? 1 : 0}`,
        softKey: `cn:${ds.slice().sort().join("")}`,
        text: "", noAnswerBox: true, wide: true,
        figure: draw(176, H, items),
        answer: { display: `${big}、${small}${second ? `、${big2}` : ""}`, figure: draw(176, H, [...items, ...keys]) },
        workspace: { type: "none" },
        meta: { cards, big, small, big2, second, k }
      };
    },
    verify(pr) {
      const { cards, big, small, big2, k } = pr.meta;
      if (new Set(cards).size !== k) return "おなじ カードが ある";
      // ぜんぶの ならべかたを しらべる
      const all = [];
      const perm = (rest, acc) => { if (!rest.length) { if (acc[0] !== 0) all.push(Number(acc.join(""))); return; } rest.forEach((d, i) => perm([...rest.slice(0, i), ...rest.slice(i + 1)], [...acc, d])); };
      perm(cards, []);
      all.sort((a, b) => b - a);
      if (all[0] !== big) return "いちばん 大きい 数が ちがう";
      if (all[all.length - 1] !== small) return "いちばん 小さい 数が ちがう";
      if (all[1] !== big2) return "2ばんめが ちがう";
      if (String(big).length !== k || String(small).length !== k) return "けたが ちがう";
      return null;
    }
  };

  // ===================== タングラム =====================
  // ます目(1ます)の 上の 7まい。かたちの 答えは tools で さがした もの(90°まわす・うらがえすだけで ならぶ)
  const TG_BASE = { L1: [[0, 0], [4, 0], [2, 2]], L2: [[0, 0], [2, 2], [0, 4]], S1: [[4, 0], [4, 2], [3, 1]], Q: [[3, 1], [4, 2], [3, 3], [2, 2]], S2: [[2, 2], [3, 3], [1, 3]], P: [[0, 4], [1, 3], [3, 3], [2, 4]], M: [[4, 2], [4, 4], [2, 4]] };
  const TG = [
    { name: "しかく", o: [[0, 0], [4, 0], [4, 4], [0, 4]], p: TG_BASE },
    { name: "さんかく", o: [[0, 4], [8, 4], [4, 0]], p: { L1: [[0, 4], [4, 4], [2, 2]], L2: [[4, 0], [2, 2], [4, 4]], S1: [[4, 0], [4, 2], [5, 1]], Q: [[5, 1], [6, 2], [5, 3], [4, 2]], M: [[4, 2], [4, 4], [6, 4]], S2: [[6, 2], [7, 3], [5, 3]], P: [[8, 4], [7, 3], [5, 3], [6, 4]] } },
    { name: "ふね", o: [[4, 0], [6, 2], [8, 2], [6, 4], [2, 4], [0, 2], [2, 2]], p: { L1: [[0, 2], [4, 2], [2, 4]], S1: [[2, 2], [4, 2], [3, 1]], L2: [[2, 4], [4, 2], [6, 4]], Q: [[4, 0], [5, 1], [4, 2], [3, 1]], S2: [[4, 2], [5, 3], [5, 1]], P: [[5, 1], [6, 2], [6, 4], [5, 3]], M: [[6, 4], [6, 2], [8, 2]] } },
    { name: "へいこうしへんけい", o: [[0, 4], [4, 0], [8, 0], [4, 4]], p: { L1: [[0, 4], [4, 4], [2, 2]], L2: [[4, 0], [2, 2], [4, 4]], M: [[4, 2], [4, 0], [6, 0]], Q: [[5, 1], [6, 2], [5, 3], [4, 2]], S1: [[4, 2], [4, 4], [5, 3]], P: [[5, 1], [6, 0], [8, 0], [7, 1]], S2: [[6, 2], [7, 1], [5, 1]] } },
    { name: "ろっかくけい", o: [[0, 2], [2, 0], [4, 0], [6, 2], [4, 4], [2, 4]], p: { L1: [[0, 2], [4, 2], [2, 0]], L2: [[0, 2], [2, 4], [4, 2]], S1: [[2, 0], [4, 0], [3, 1]], P: [[2, 4], [3, 3], [5, 3], [4, 4]], Q: [[4, 0], [5, 1], [4, 2], [3, 1]], M: [[5, 1], [5, 3], [3, 3]], S2: [[6, 2], [5, 3], [5, 1]] } },
    { name: "ロケット", o: [[2, 0], [4, 2], [4, 6], [2, 4], [0, 6], [0, 2]], p: { L1: [[0, 2], [4, 2], [2, 0]], S1: [[0, 2], [2, 2], [1, 3]], L2: [[0, 2], [2, 4], [0, 6]], Q: [[2, 2], [3, 3], [2, 4], [1, 3]], M: [[4, 4], [4, 2], [2, 2]], S2: [[2, 4], [3, 5], [3, 3]], P: [[3, 3], [4, 4], [4, 6], [3, 5]] } },
    { name: "だいけい", o: [[0, 0], [2, 0], [6, 4], [0, 4]], p: { S1: [[0, 0], [2, 0], [1, 1]], L1: [[0, 0], [0, 4], [2, 2]], L2: [[0, 4], [2, 2], [4, 4]], Q: [[2, 0], [3, 1], [2, 2], [1, 1]], S2: [[2, 2], [3, 3], [3, 1]], P: [[3, 1], [4, 2], [4, 4], [3, 3]], M: [[4, 2], [4, 4], [6, 4]] } }
  ];
  const TG_NAME = { しかく: "しかく", さんかく: "さんかく", ふね: "ふね", へいこうしへんけい: "へいこうしへんけい", ろっかくけい: "ろっかくけい", ロケット: "ロケット", だいけい: "だいけい" };
  // ヒント:せんを 見せる いた
  const TG_HINT = { many: ["L1", "L2", "M"], few: ["L1"], none: [] };
  const TG_LV = { basic: { hint: "many", shapes: ["しかく", "さんかく", "ふね", "だいけい"] }, normal: { hint: "few", shapes: null }, challenge: { hint: "none", shapes: null } };
  const tTangram = {
    id: "t.tangram",
    instruction: null,
    defaults: { set: "basic" },
    levels: { basic: { set: "basic" }, normal: { set: "normal" }, challenge: { set: "challenge" } },
    generate(rng, p) {
      const base = TG_LV[p.set] || TG_LV.basic, hint = pick(p, "hint", base.hint);
      const list = base.shapes && pick(p, "hint", "") === "" ? TG.filter((s) => base.shapes.includes(s.name)) : TG;
      const sh = rng.pick(list);
      // 90°まわす・うらがえす(しかくは そのまま)
      // ふね・ロケットは 上を 上に したまま(よこの うらがえしだけ)
      const upright = sh.name === "ふね" || sh.name === "ロケット";
      const rot = sh.name === "しかく" || upright ? 0 : rng.int(0, 3), flip = sh.name !== "しかく" && rng.chance(0.5);
      const tf = ([x, y]) => { let a = flip ? -x : x, b = y; for (let r = 0; r < rot; r++) [a, b] = [-b, a]; return [a, b]; };
      const allPts = [...sh.o, ...Object.values(sh.p).flat()].map(tf);
      const mx = Math.min(...allPts.map((q) => q[0])), my = Math.min(...allPts.map((q) => q[1]));
      const norm = (poly) => poly.map(tf).map(([a, b]) => [a - mx, b - my]);
      const o = norm(sh.o), pcs = Object.fromEntries(Object.entries(sh.p).map(([k, v]) => [k, norm(v)]));
      const w = Math.max(...o.map((q) => q[0])), h = Math.max(...o.map((q) => q[1]));
      const U = Math.min(13, 160 / w, 105 / h);
      // 上:きって つかう いた(かたちと おなじ 大きさ)、下:かたち
      const LX = 4, LY = 9, RX = 88 - w * U / 2, RY = LY + 4 * U + 10;
      const at = (x0, y0) => (poly) => poly.map(([a, b]) => [x0 + a * U, y0 + b * U]);
      const L = at(LX, LY), R = at(RX, RY);
      const items = [], keys = [];
      items.push(txt(LX, LY - 3, "きって つかう いた(きらずに みて かんがえても よいです)", 3.6, { bold: true, anchor: "start" }));
      Object.values(TG_BASE).forEach((poly) => items.push({ t: "poly", pts: L(poly), w: 0.5, dash: "dash", fill: "none", lead: true }));
      Object.values(pcs).forEach((poly) => items.push({ t: "poly", pts: R(poly), w: 0.35, color: "#c8c8c8", fill: "#c8c8c8", lead: true }));
      items.push({ t: "poly", pts: R(o), w: 0.9, fill: "none", lead: true });
      (TG_HINT[hint] || []).forEach((k) => items.push({ t: "poly", pts: R(pcs[k]), w: 0.6, dash: "dash", color: "#444", fill: "none", lead: true }));
      Object.values(pcs).forEach((poly) => keys.push({ t: "poly", pts: R(poly), w: 1, color: RED, fill: "none" }));
      const H = RY + h * U + 4;
      return {
        key: `tg:${sh.name}:${rot}:${flip ? 1 : 0}:${hint}`,
        softKey: `tg:${sh.name}`,
        text: `7まいの いたを ぜんぶ つかって、「${TG_NAME[sh.name]}」の かたちを つくりましょう。いたの せんを かきましょう。`,
        noAnswerBox: true, paper: true, wide: true,
        figure: draw(176, H, items),
        answer: { display: "", figure: draw(176, H, [...items, ...keys]) },
        workspace: { type: "none" },
        meta: { o, pcs }
      };
    },
    verify(pr) {
      const { o, pcs } = pr.meta;
      // ます目を 4つの 三角に わけて、どの 三角も ちょうど 1まいの いたに 入るか
      const xs = o.map((q) => q[0]), ys = o.map((q) => q[1]);
      let cells = 0;
      for (let i = Math.min(...xs) - 1; i <= Math.max(...xs); i++) for (let j = Math.min(...ys) - 1; j <= Math.max(...ys); j++) {
        for (const [a, b] of [[0.5, 0.2], [0.8, 0.5], [0.5, 0.8], [0.2, 0.5]]) {
          const c = [i + a, j + b], inO = inPoly(c, o), n = Object.values(pcs).filter((poly) => inPoly(c, poly)).length;
          if (inO && n !== 1) return "いたが かさなる/すきま";
          if (!inO && n) return "いたが はみ出す";
          if (inO) cells++;
        }
      }
      if (cells !== 64) return "大きさが ちがう";
      if (Object.keys(pcs).length !== 7) return "いたの 数";
      return null;
    }
  };

  tokushi.push(tDotConnect, tSugoroku, tCardNum, tTangram);

  // ===== 単元に 入れる =====
  const OPT = {
    dots: { key: "dots", label: "点の かず", choices: [["auto", "★に合わせる"], ["10", "10こ"], ["20", "20こ"], ["30", "30こ"]] },
    step: { key: "step", label: "かぞえかた", choices: [["auto", "1ずつ"], ["2", "2とび"], ["5", "5とび"], ["10", "10とび"]] },
    mark: { key: "mark", label: "はじめの 点の ◎", choices: [["auto", "★に合わせる(★1は あり)"], ["on", "あり"], ["off", "なし"]] },
    num: { key: "num", label: "すうじ", choices: [["auto", "あり(1→2→3…)"], ["off", "なし(ちかくの てんを つなぐ)"]] },
    price: { key: "price", label: "ねだん", choices: [["auto", "★に合わせる"], ["p1", "1〜9えん"], ["p10", "10〜90えん"], ["p100", "100〜390えん"]] },
    throws: { key: "throws", label: "サイコロを ふる かず", choices: [["auto", "★に合わせる"], ["2", "2かい"], ["3", "3かい"], ["4", "4かい"]] },
    change: { key: "change", label: "おつりの もんだい", choices: [["auto", "★に合わせる(★3は あり)"], ["on", "あり"], ["off", "なし"]] },
    digits: { key: "digits", label: "カードの まい数", choices: [["auto", "★に合わせる"], ["2", "2まい(2けた)"], ["3", "3まい(3けた)"], ["4", "4まい(4けた)"]] },
    zero: { key: "zero", label: "0の カード", choices: [["auto", "★に合わせる(★3は あり)"], ["on", "あり(3まい いじょう)"], ["off", "なし"]] },
    second: { key: "second", label: "2ばんめに おおきい かず", choices: [["auto", "★に合わせる(★3は あり)"], ["on", "あり"], ["off", "なし"]] },
    place: { key: "place", label: "くらいの なまえ(ひゃく・じゅう・いち)", choices: [["auto", "★に合わせる(★3は なし)"], ["on", "あり"], ["off", "なし"]] },
    tgHint: { key: "hint", label: "ヒントの せん", choices: [["auto", "★に合わせる"], ["many", "おおい(大きい いた 3まい)"], ["few", "すこし(1まい)"], ["none", "なし"]] }
  };
  const dotTopic = (lv) => ["t.dotConnect", lv, { label: "てんつなぎ", kinds: ["yoji"], paper: true, onePage: true, options: [OPT.num, OPT.dots, OPT.step, OPT.mark] }];
  // すうじの ない てんつなぎ(ちかくの てんを つなぐ)。点の かずは ★で ふえる
  const nearTopic = ["t.dotConnect", { basic: { set: "basic", num: "off" }, normal: { set: "normal", num: "off" }, challenge: { set: "challenge", num: "off" } },
    { label: "ちかくの てんを つなごう", kinds: ["yoji"], paper: true, onePage: true, options: [{ ...OPT.dots, choices: [["auto", "★に合わせる"], ["14", "すくない"], ["20", "ふつう"], ["28", "おおい"]] }, { ...OPT.mark, choices: [["auto", "★に合わせる(★1は あり)"], ["on", "あり"], ["off", "なし"]] }] }];
  const sgTopic = (lv) => ["t.shopSugoroku", lv, { label: "おかいもの すごろく", kinds: ["yoji"], paper: true, onePage: true, options: [OPT.price, OPT.throws, OPT.change] }];
  const cardTopic = (lv) => ["t.cardNum", lv, { label: "すうじカードで かずを つくる", kinds: ["yoji"], paper: true, options: [OPT.digits, OPT.zero, OPT.second, OPT.place] }];
  const tgTopic = (lv) => ["t.tangram", lv, { label: "タングラム(7まいの いた)", kinds: ["yoji"], paper: true, onePage: true, options: [OPT.tgHint] }];
  const L = (a, b, c) => ({ basic: { set: a }, normal: { set: b }, challenge: { set: c } });
  const stage = (key) => tokushiStages.find((s) => s.key === key);
  const addFrom = (key, name, ...topics) => { const s = stage(key), u = s && s.units.find((x) => x.name === name); if (u) u.from.push(...topics); };
  // てんつなぎ:10まで(小学部2段階)・20/30(小学部3段階)
  addFrom(22, "かずの じゅんばん", dotTopic(L("basic", "basic", "basic")));
  addFrom(21, "かたちの じゅんばん・めいろ", nearTopic);
  addFrom(22, "かたちの じゅんばん・めいろ", nearTopic);
  addFrom(23, "20までの かず", dotTopic(L("normal", "normal", "normal")));
  addFrom(23, "100までの かず", dotTopic(L("challenge", "challenge", "challenge")));
  // おかいもの すごろく
  addFrom(23, "お金", sgTopic(L("basic", "basic", "basic")));
  addFrom(24, "お金と かいもの", sgTopic(L("basic", "normal", "normal")));
  addFrom(25, "かいもの", sgTopic(L("normal", "challenge", "challenge")));
  // 数字カード
  addFrom(23, "100までの かず", cardTopic(L("basic", "basic", "basic")));
  addFrom(24, "3けたの数", cardTopic(L("normal", "normal", "challenge")));
  addFrom(25, "4けたの数・大きい数", ["t.cardNum", { basic: { set: "normal", digits: "4" }, normal: { set: "challenge", digits: "4" }, challenge: { set: "challenge", digits: "4" } }, cardTopic(null)[2]]);
  // タングラム
  addFrom(23, "かたちあそび・かたちづくり", tgTopic(L("basic", "basic", "normal")));
  addFrom(24, "三角形と四角形", tgTopic(L("basic", "normal", "challenge")));
  if (typeof puzzleStage !== "undefined") {
    const u = puzzleStage.units.find((x) => x.name === "みる・うつす・じゅんばん");
    if (u) u.from.push(dotTopic(L("basic", "normal", "challenge")), nearTopic, tgTopic(L("basic", "normal", "challenge")));
  }
})();
