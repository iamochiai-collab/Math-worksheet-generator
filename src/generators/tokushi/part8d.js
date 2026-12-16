// 特別支援:週の アイデア(2026/12/04 先生 OK)。
//  - t.dotCopy    点図形(てんずけい):みほんと おなじ 形を、点を むすんで かく(4×4・5×5 の 点)
//  - t.posCopy    おなじ ところに ○を かこう(いちの はあく:みほんの ● と おなじ マスに)
//  - t.counterMatch / t.counterPick / t.counterWrite  ものの かぞえかた(ほん・ひき・まい・だい・わ・さつ・こ)
//  - t.calcCard   きって つかう けいさんカード(まん中で おって はる → きる。うらに こたえ)
//  - t.dentaku    でんたくを つかおう(おす じゅんばん と こたえ)
(() => {
  const RED = "#d7263d", FAINT = "#b9b9b9";
  const line = (x1, y1, x2, y2, o = {}) => ({ t: "line", x1, y1, x2, y2, w: 0.9, cap: "round", lead: true, ...o });
  const rect = (x, y, w, h, o = {}) => ({ t: "poly", pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], w: 0.5, fill: "none", lead: true, ...o });
  const txt = (x, y, s, size, o = {}) => ({ t: "text", x, y, s: String(s), size, halo: false, ...o });
  const dotI = (x, y, r = 1.3, o = {}) => ({ t: "circle", cx: x, cy: y, r, w: 0, fill: "black", lead: true, ...o });
  const ring = (cx, cy, r, w = 1) => ({ t: "circle", cx, cy, r, w, color: RED, lead: true });
  const draw = (W, H, items) => ({ type: "draw", w: W, h: H, items, scaleK: 1 });
  const pick = (p, key, def) => p[key] && p[key] !== "auto" ? p[key] : def;

  // ===================== 点図形 =====================
  const DOT = { basic: { n: 4, diag: false, k: [3, 5] }, normal: { n: 4, diag: true, k: [5, 7] }, challenge: { n: 5, diag: true, k: [7, 10] } };
  const DIRS4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], DIRS8 = [...DIRS4, [1, 1], [1, -1], [-1, 1], [-1, -1]];
  const ekey = (a, b) => [a.join(","), b.join(",")].sort().join("|");
  // ひとふでの 線(おなじ 辺は 2回 とおらない。ななめが ×に まじわるのは よい)
  function dotPath(rng, n, diag, k) {
    for (let t = 0; t < 300; t++) {
      const pts = [[rng.int(0, n - 1), rng.int(0, n - 1)]], used = new Set();
      let dirPrev = null, turns = 0;
      while (pts.length - 1 < k) {
        const [x, y] = pts[pts.length - 1];
        const opts = rng.shuffle((diag ? DIRS8 : DIRS4).slice()).filter(([dx, dy]) => {
          const q = [x + dx, y + dy];
          return q[0] >= 0 && q[1] >= 0 && q[0] < n && q[1] < n && !used.has(ekey([x, y], q)) && !(dirPrev && dx === -dirPrev[0] && dy === -dirPrev[1]);
        });
        if (!opts.length) break;
        // おなじ 向きに すすむ のは すこし へらす(まがり角の ある 形に)
        const d = opts.find((o) => !dirPrev || o[0] !== dirPrev[0] || o[1] !== dirPrev[1]) && rng.chance(0.65) ? opts.find((o) => !dirPrev || o[0] !== dirPrev[0] || o[1] !== dirPrev[1]) : opts[0];
        if (dirPrev && (d[0] !== dirPrev[0] || d[1] !== dirPrev[1])) turns++;
        const q = [x + d[0], y + d[1]];
        used.add(ekey([x, y], q));
        pts.push(q);
        dirPrev = d;
      }
      if (pts.length - 1 !== k || turns < Math.min(2, k - 1)) continue;
      const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
      if (Math.max(...xs) - Math.min(...xs) < 2 || Math.max(...ys) - Math.min(...ys) < 1) continue;
      return pts;
    }
    return null;
  }
  const tDotCopy = {
    id: "t.dotCopy",
    instruction: "ひだりの みほんと おなじ かたちに なるように、みぎの てんを せんで むすびましょう。",
    defaults: { set: "basic" },
    levels: { basic: { set: "basic" }, normal: { set: "normal" }, challenge: { set: "challenge" } },
    generate(rng, p) {
      const base = DOT[p.set] || DOT.basic;
      const n = Number(pick(p, "size", base.n)), diag = pick(p, "diag", base.diag ? "on" : "off") === "on";
      const kk = n === 3 ? [2, 4] : n === 5 && !diag ? [6, 9] : base.k;
      const k = rng.int(kk[0], kk[1]);
      const pts = dotPath(rng, n, diag, k);
      if (!pts) throw new Error("点図形が つくれない");
      const S = n >= 5 ? 11 : n === 4 ? 13 : 16, G = S * (n - 1), pad = 6, BW = G + pad * 2;
      const L0 = 86 - 14 - BW, R0 = 86 + 14, top = 2;
      const items = [], keys = [];
      items.push(rect(L0, top, BW, BW, { w: 0.6 }), rect(R0, top, BW, BW, { w: 0.6 }));
      items.push(txt(L0 + BW / 2, top + BW + 5, "みほん", 4, { bold: true }));
      items.push({ t: "path", d: `M${L0 + BW + 7} ${top + BW / 2 - 5} L${R0 - 7} ${top + BW / 2} L${L0 + BW + 7} ${top + BW / 2 + 5} Z`, w: 0, fill: "#bbb", lead: true });
      const P = (x0, [i, j]) => [x0 + pad + i * S, top + pad + j * S];
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const [a, b] = P(L0, [i, j]), [c, d] = P(R0, [i, j]);
        items.push(dotI(a, b, 1.1), dotI(c, d, 1.4));
      }
      for (let i = 1; i < pts.length; i++) {
        const [a, b] = P(L0, pts[i - 1]), [c, d] = P(L0, pts[i]);
        items.push(line(a, b, c, d, { w: 1.2 }));
        const [e, f] = P(R0, pts[i - 1]), [g, h] = P(R0, pts[i]);
        keys.push({ t: "line", x1: e, y1: f, x2: g, y2: h, w: 1.2, cap: "round", color: RED });
      }
      // ★1 は はじめの 点に しるし(みほん・かく ほう りょうほう)
      if (p.set === "basic" || pick(p, "start", "") === "on") {
        const [a, b] = P(L0, pts[0]), [c, d] = P(R0, pts[0]);
        items.push({ t: "circle", cx: a, cy: b, r: 2.6, w: 0.6, fill: "none", lead: true }, { t: "circle", cx: c, cy: d, r: 2.6, w: 0.6, fill: "none", lead: true });
      }
      const H = top + BW + 7;
      return {
        key: `dc:${n}:${pts.map((q) => q.join("")).join(".")}`,
        softKey: `dc:${n}:${pts.slice(0, 3).map((q) => q.join("")).join(".")}`,
        text: "", noAnswerBox: true, paper: true, wide: true,
        figure: draw(176, H, items),
        answer: { display: "", figure: draw(176, H, [...items, ...keys]) },
        workspace: { type: "none" },
        meta: { n, diag, pts }
      };
    },
    verify(pr) {
      const { n, diag, pts } = pr.meta, used = new Set();
      for (let i = 1; i < pts.length; i++) {
        const dx = pts[i][0] - pts[i - 1][0], dy = pts[i][1] - pts[i - 1][1];
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== 1 || !diag && dx && dy) return "となりの 点で ない";
        if (pts[i].some((v) => v < 0 || v >= n)) return "わくの そと";
        const e = ekey(pts[i - 1], pts[i]);
        if (used.has(e)) return "おなじ 線を 2回";
        used.add(e);
      }
      return null;
    }
  };

  // ===================== おなじ ところに ○ =====================
  const POS = { basic: { n: 3, m: [2, 2] }, normal: { n: 4, m: [3, 4] }, challenge: { n: 5, m: [4, 6] } };
  const tPosCopy = {
    id: "t.posCopy",
    instruction: "ひだりの みほんと おなじ ところに ○を かきましょう。",
    defaults: { set: "basic" },
    levels: { basic: { set: "basic" }, normal: { set: "normal" }, challenge: { set: "challenge" } },
    generate(rng, p) {
      const base = POS[p.set] || POS.basic, n = Number(pick(p, "size", base.n));
      const m = n === base.n ? rng.int(base.m[0], base.m[1]) : rng.int(Math.max(2, n - 1), n + 1);
      const cells = rng.shuffle([...Array(n * n).keys()]).slice(0, m).sort((a, b) => a - b);
      const S = n >= 5 ? 11 : n === 4 ? 13 : 16, BW = S * n, L0 = 86 - 14 - BW, R0 = 86 + 14, top = 2;
      const items = [], keys = [];
      [L0, R0].forEach((x0) => {
        for (let i = 0; i <= n; i++) items.push(line(x0 + i * S, top, x0 + i * S, top + BW, { w: i % n ? 0.5 : 0.9, cap: "butt" }), line(x0, top + i * S, x0 + BW, top + i * S, { w: i % n ? 0.5 : 0.9, cap: "butt" }));
      });
      items.push(txt(L0 + BW / 2, top + BW + 5, "みほん", 4, { bold: true }));
      items.push({ t: "path", d: `M${L0 + BW + 7} ${top + BW / 2 - 5} L${R0 - 7} ${top + BW / 2} L${L0 + BW + 7} ${top + BW / 2 + 5} Z`, w: 0, fill: "#bbb", lead: true });
      cells.forEach((c) => {
        const i = c % n, j = Math.floor(c / n);
        items.push(dotI(L0 + i * S + S / 2, top + j * S + S / 2, S * 0.3));
        keys.push(ring(R0 + i * S + S / 2, top + j * S + S / 2, S * 0.32, 1.1));
      });
      const H = top + BW + 7;
      return {
        key: `pc:${n}:${cells.join(".")}`,
        text: "", noAnswerBox: true, wide: true,
        figure: draw(176, H, items),
        answer: { display: "", figure: draw(176, H, [...items, ...keys]) },
        workspace: { type: "none" },
        meta: { n, cells }
      };
    },
    verify(pr) {
      const { n, cells } = pr.meta;
      if (new Set(cells).size !== cells.length || cells.some((c) => c < 0 || c >= n * n)) return "マスが おかしい";
      if (pr.answer.figure.items.filter((it) => it.t === "circle" && it.color === RED).length !== cells.length) return "○の 数が ちがう";
      return null;
    }
  };

  // ===================== ものの かぞえかた =====================
  // 1・3・6・8・10 で 音が かわる(ほん→ぽん/ぼん、ひき→ぴき/びき)
  const CTR = {
    ほん: { things: [["pencil", "えんぴつ"], ["flower", "はな"], ["banana", "バナナ"], ["petbottle", "ペットボトル"]], say: (n) => ({ 1: "ぽん", 3: "ぼん", 6: "ぽん", 8: "ぽん", 10: "ぽん" })[n] || "ほん" },
    ひき: { things: [["fish", "さかな"], ["cat", "ねこ"], ["dog", "いぬ"], ["pig", "ぶた"], ["ant", "あり"], ["ladybug", "てんとうむし"]], say: (n) => ({ 1: "ぴき", 3: "びき", 6: "ぴき", 8: "ぴき", 10: "ぴき" })[n] || "ひき" },
    わ: { things: [["bird", "とり"], ["chick", "ひよこ"]], say: () => "わ" },
    だい: { things: [["car", "くるま"], ["bus", "バス"], ["truck", "トラック"]], say: () => "だい" },
    まい: { things: [["cookie", "クッキー"], ["plate_top", "おさら"]], say: () => "まい" },
    さつ: { things: [["notebook", "ノート"], ["textbook", "ほん"]], say: () => "さつ" },
    こ: { things: [["apple", "りんご"], ["mikan", "みかん"], ["egg", "たまご"], ["onigiri", "おにぎり"], ["strawberry", "いちご"]], say: () => "こ" }
  };
  const CSET = { basic: ["ほん", "ひき", "まい", "だい", "こ"], normal: ["ほん", "ひき", "まい", "だい", "こ", "わ", "さつ"], challenge: ["ほん", "ひき", "まい", "だい", "こ", "わ", "さつ"] };
  const ctrList = (p) => {
    const v = pick(p, "ctr", "");
    const l = v ? v.split(",").filter((c) => CTR[c]) : [];
    return l.length >= 2 ? l : CSET[p.set] || CSET.basic;
  };
  const say = (c, n) => `${n}${CTR[c].say(n)}`;
  const thingName = (k) => Object.values(CTR).flatMap((c) => c.things).find((t) => t[0] === k)[1];
  // n こを わくに ならべる(5こで おりかえし)
  function pics(kind, n, x0, y0, w, h) {
    const cols = Math.min(5, n), rows = Math.ceil(n / 5), s = Math.min((w - 2) / cols, (h - 2) / rows) * 0.9;
    const out = [];
    for (let i = 0; i < n; i++) {
      const r = Math.floor(i / 5), c = i % 5, inRow = r === rows - 1 ? n - r * 5 : 5;
      const cx = x0 + w / 2 + (c - (inRow - 1) / 2) * (s / 0.9), cy = y0 + h / 2 + (r - (rows - 1) / 2) * (s / 0.9);
      const im = illust(kind, cx, cy, s);
      if (im) out.push(im);
    }
    return out;
  }
  const OPT_CTR = { key: "ctr", label: "かぞえかた", checks: [["ほん", "ほん"], ["ひき", "ひき"], ["まい", "まい"], ["だい", "だい"], ["こ", "こ"], ["わ", "わ"], ["さつ", "さつ"]], note: "2つ いじょう えらぶと その なかから 出します" };

  // せんで むすぶ(1こずつの 絵 ↔ かぞえかた)
  const tCounterMatch = {
    id: "t.counterMatch",
    instruction: null,
    defaults: { set: "basic" },
    levels: { basic: { set: "basic", k: 3 }, normal: { set: "normal", k: 4 }, challenge: { set: "challenge", k: 5 } },
    generate(rng, p) {
      const k = Math.min(p.k || 3, ctrList(p).length);
      const ctrs = rng.shuffle(ctrList(p).slice()).slice(0, k);
      const left = ctrs.map((c) => rng.pick(CTR[c].things)[0]);
      let right;
      do right = rng.shuffle(ctrs.slice()); while (right.every((c, i) => c === ctrs[i]));
      const RH = 30, items = [], keys = [], lDot = [], rDot = [];
      left.forEach((kind, i) => {
        const y = 2 + i * RH;
        items.push(rect(8, y, 40, 26, { w: 0.5 }), illust(kind, 28, y + 11, 17), txt(28, y + 24.5, thingName(kind), 3.6), dotI(56, y + 13, 1.7));
        lDot.push([56, y + 13]);
      });
      right.forEach((c, i) => {
        const y = 2 + i * RH;
        items.push(rect(126, y + 4, 38, 18, { w: 0.5 }), txt(145, y + 16.5, c, 8, { bold: true }), dotI(118, y + 13, 1.7));
        rDot.push([118, y + 13]);
      });
      ctrs.forEach((c, i) => keys.push({ t: "line", x1: lDot[i][0], y1: lDot[i][1], x2: rDot[right.indexOf(c)][0], y2: rDot[right.indexOf(c)][1], w: 1, color: RED, lead: true, cap: "round", from: i, to: right.indexOf(c) }));
      const H = k * RH + 2;
      return {
        key: `cm:${left.join(",")}:${right.join(",")}`,
        softKey: `cm:${ctrs.join(",")}`,
        text: "かぞえかたを せんで むすびましょう。",
        figure: draw(176, H, items.filter(Boolean)),
        answer: { display: "", figure: draw(176, H, [...items.filter(Boolean), ...keys]) },
        workspace: { type: "none" },
        meta: { ctrs, right, left }
      };
    },
    verify(pr) {
      const { ctrs, right, left } = pr.meta;
      const lines = pr.answer.figure.items.filter((it) => it.t === "line" && it.color === RED);
      if (lines.length !== ctrs.length) return "線の数が違う";
      for (const ln of lines) if (ctrs[ln.from] !== right[ln.to]) return "ちがう ものを むすんでいる";
      if (left.some((kind, i) => !CTR[ctrs[i]].things.some((t) => t[0] === kind))) return "絵と かぞえかたが あわない";
      return null;
    }
  };

  // ただしい ほうに ○(かずも いっしょに。3びき / 3ぼん …)
  const CNT = { basic: [1, 5], normal: [1, 8], challenge: [1, 10] };
  const tCounterPick = {
    id: "t.counterPick",
    instruction: null,
    defaults: { set: "basic" },
    levels: { basic: { set: "basic", rows: 3, ch: 2 }, normal: { set: "normal", rows: 4, ch: 3 }, challenge: { set: "challenge", rows: 4, ch: 3 } },
    generate(rng, p) {
      const list = ctrList(p), rows = p.rows || 3, ch = Math.min(p.ch || 2, list.length);
      const used = rng.shuffle(list.slice()), RH = 32, items = [], keys = [], data = [];
      for (let r = 0; r < rows; r++) {
        const c = used[r % used.length], kind = rng.pick(CTR[c].things)[0];
        const [lo, hi] = CNT[p.set] || CNT.basic, n = rng.int(lo, hi);
        const others = rng.shuffle(list.filter((x) => x !== c && CTR[x].say(n) !== CTR[c].say(n))).slice(0, ch - 1);
        const opts = rng.shuffle([c, ...others]);
        const y = 2 + r * RH;
        items.push(rect(4, y, 88, 28, { w: 0.5 }), ...pics(kind, n, 5, y + 1, 86, 26));
        const OW = 24;
        opts.forEach((o, i) => {
          const cx = 100 + OW / 2 + i * (OW + 2);
          items.push(txt(cx, y + 17, say(o, n), 6.2, { bold: true }));
          if (o === c) keys.push(ring(cx, y + 15, 11, 1.1));
        });
        data.push({ c, kind, n, opts });
      }
      const H = rows * RH + 2;
      return {
        key: `cp:${data.map((d) => `${d.kind}${d.n}${d.opts.join("")}`).join(".")}`,
        softKey: `cp:${data.map((d) => d.kind + d.n).join(".")}`,
        text: "ただしい かぞえかたに ○を つけましょう。",
        figure: draw(176, H, items),
        answer: { display: "", figure: draw(176, H, [...items, ...keys]) },
        workspace: { type: "none" },
        meta: { data }
      };
    },
    verify(pr) {
      for (const d of pr.meta.data) {
        if (!CTR[d.c].things.some((t) => t[0] === d.kind)) return "絵と かぞえかたが あわない";
        if (new Set(d.opts.map((o) => say(o, d.n))).size !== d.opts.length) return "おなじ ことばの えらびが ある";
      }
      if (pr.answer.figure.items.filter((it) => it.t === "circle" && it.color === RED).length !== pr.meta.data.length) return "○の 数";
      return null;
    }
  };

  // かずと かぞえかたを かく(□に「3びき」)
  const tCounterWrite = {
    id: "t.counterWrite",
    instruction: null,
    defaults: { set: "basic" },
    levels: { basic: { set: "basic", rows: 3, hint: true }, normal: { set: "normal", rows: 4, hint: true }, challenge: { set: "challenge", rows: 4, hint: false } },
    generate(rng, p) {
      const list = ctrList(p), rows = p.rows || 3, hint = p.hint === true || p.hint === "on";
      const used = rng.shuffle(list.slice()), RH = 32, items = [], keys = [], data = [];
      for (let r = 0; r < rows; r++) {
        const c = used[r % used.length], kind = rng.pick(CTR[c].things)[0];
        const [lo, hi] = CNT[p.set] || CNT.basic, n = rng.int(lo, hi);
        const y = 2 + r * RH;
        items.push(rect(4, y, 88, 28, { w: 0.5 }), ...pics(kind, n, 5, y + 1, 86, 26));
        items.push(txt(98, y + 17, `${thingName(kind)}は`, 4.2, { anchor: "start" }));
        items.push(rect(131, y + 4, 38, 18, { w: 0.8 }));
        if (hint) items.push(txt(150, y + 27.5, `(${c})`, 3.4, { color: "#666" }));
        keys.push(txt(150, y + 17, say(c, n), 7, { color: RED, bold: true }));
        data.push({ c, kind, n });
      }
      const H = rows * RH + 2;
      return {
        key: `cw:${data.map((d) => d.kind + d.n).join(".")}:${hint ? 1 : 0}`,
        text: "なんこ・なんぼん・なんびき? かずと かぞえかたを かきましょう。",
        noAnswerBox: true,
        figure: draw(176, H, items),
        answer: { display: "", figure: draw(176, H, [...items, ...keys]) },
        workspace: { type: "none" },
        meta: { data }
      };
    },
    verify(pr) {
      for (const d of pr.meta.data) if (!CTR[d.c].things.some((t) => t[0] === d.kind)) return "絵と かぞえかたが あわない";
      return null;
    }
  };

  // ===================== きって つかう けいさんカード =====================
  // 1まいに 12まい(左半分が おもて=しき、右半分が うら=こたえ)。まん中で たてに おって はり、てんせんで きる。
  // 右の こたえは 左右 はんてんの いちに おく(おると ちょうど うらに くる)。
  const CARD_OPS = {
    add10: { name: "たしざん(10まで)", make: (rng) => { const a = rng.int(0, 9), b = rng.int(1, 10 - a); return [a, "＋", b, a + b]; }, n: 55 },
    sub10: { name: "ひきざん(10まで)", make: (rng) => { const a = rng.int(1, 10), b = rng.int(0, a); return [a, "－", b, a - b]; }, n: 65 },
    addC: { name: "くりあがりの ある たしざん", make: (rng) => { const a = rng.int(2, 9), b = rng.int(11 - a, 9); return [a, "＋", b, a + b]; }, n: 36 },
    subC: { name: "くりさがりの ある ひきざん", make: (rng) => { const b = rng.int(2, 9), a = rng.int(11, 9 + b); return [a, "－", b, a - b]; }, n: 36 },
    kuku: { name: "かけざん(九九)", make: (rng, p) => { const dan = p.dan && p.dan !== "auto" ? Number(p.dan) : rng.int(1, 9), b = rng.int(1, 9); return [dan, "×", b, dan * b]; }, n: 81 }
  };
  const CARD_LV = { basic: "add10", normal: "sub10", challenge: "addC" };
  // こたえの ブロック(5こで 1れつ。10より 大きい ときは 10の かたまり+ばら)
  function blocks(n, cx, cy, s) {
    const out = [], tens = Math.floor(n / 10), ones = n % 10, cols = Math.min(5, Math.max(1, n > 10 ? 5 : n));
    let col = 0;
    const put = (x, y, fill) => out.push({ t: "poly", pts: [[x, y], [x + s * 0.88, y], [x + s * 0.88, y + s * 0.88], [x, y + s * 0.88]], w: 0.3, fill, lead: true });
    const units = [];
    for (let i = 0; i < tens * 10; i++) units.push("#ddd");
    for (let i = 0; i < ones; i++) units.push("white");
    const rows = Math.ceil(units.length / 5);
    const x0 = cx - (cols * s) / 2, y0 = cy - (rows * s) / 2;
    units.forEach((f, i) => { put(x0 + (i % 5) * s, y0 + Math.floor(i / 5) * s, f); col++; });
    return out;
  }
  const tCalcCard = {
    id: "t.calcCard",
    instruction: "まん中の せんで たてに おって はり、てんせんで きりましょう。うらに こたえが あります。",
    defaults: { set: "basic" },
    levels: { basic: { set: "basic" }, normal: { set: "normal" }, challenge: { set: "challenge" } },
    generate(rng, p) {
      const opKey = pick(p, "op", CARD_LV[p.set] || "add10"), op = CARD_OPS[opKey] || CARD_OPS.add10;
      const showBlocks = pick(p, "blocks", "off") === "on" && opKey !== "kuku";
      const R = 6, CW = 42, CH = 34, X0 = 2, Y0 = 6, MID = X0 + 2 * CW + 2;
      const seen = new Set(), cards = [];
      for (let t = 0; cards.length < R * 2 && t < 500; t++) {
        const c = op.make(rng, p), k = c.join("");
        if (seen.has(k) && seen.size < op.n) continue;
        seen.add(k); cards.push(c);
      }
      const items = [], W = 2 * MID - X0;
      items.push(txt(X0 + CW, 3.5, "おもて(しき)", 3.6, { bold: true }), txt(W - X0 - CW, 3.5, "うら(こたえ)", 3.6, { bold: true }));
      // きる せん(てんせん)・おる せん(まん中)
      for (let r = 0; r <= R; r++) {
        items.push(line(X0, Y0 + r * CH, X0 + 2 * CW, Y0 + r * CH, { w: 0.4, dash: "dash", cap: "butt" }));
        items.push(line(W - X0 - 2 * CW, Y0 + r * CH, W - X0, Y0 + r * CH, { w: 0.4, dash: "dash", cap: "butt" }));
      }
      [X0, X0 + CW, X0 + 2 * CW].forEach((x) => items.push(line(x, Y0, x, Y0 + R * CH, { w: 0.4, dash: "dash", cap: "butt" })));
      [W - X0, W - X0 - CW, W - X0 - 2 * CW].forEach((x) => items.push(line(x, Y0, x, Y0 + R * CH, { w: 0.4, dash: "dash", cap: "butt" })));
      items.push(line(MID, Y0 - 4, MID, Y0 + R * CH + 4, { w: 0.7, cap: "butt" }), txt(MID, Y0 + R * CH + 8, "▲ ここで おる", 3.4));
      cards.forEach((c, i) => {
        const r = Math.floor(i / 2), col = i % 2;
        const fx = X0 + col * CW + CW / 2, bx = W - X0 - col * CW - CW / 2, cy = Y0 + r * CH + CH / 2;
        items.push(txt(fx, cy + 3, `${c[0]} ${c[1]} ${c[2]}`, 8.5, { bold: true }));
        if (showBlocks && c[3] > 0) {
          items.push(txt(bx, cy - 4, c[3], 9, { bold: true }), ...blocks(c[3], bx, cy + 9, c[3] > 10 ? 2.6 : 3.2));
        } else items.push(txt(bx, cy + 3.5, c[3], 11, { bold: true }));
        items.push(txt(bx + CW / 2 - 3, Y0 + r * CH + 5, `${c[0]}${c[1]}${c[2]}`, 2.4, { anchor: "end", color: "#888" }));
      });
      const H = Y0 + R * CH + 10;
      const fig = draw(W, H, items);
      return {
        key: `cc:${opKey}:${cards.map((c) => c.join("")).join(".")}`,
        softKey: `cc:${opKey}:${cards.slice(0, 2).map((c) => c.join("")).join(".")}`,
        text: "", noAnswerBox: true, paper: true, wide: true,
        figure: fig,
        answer: { display: "", figure: fig },
        workspace: { type: "none" },
        meta: { opKey, cards }
      };
    },
    verify(pr) {
      for (const [a, o, b, ans] of pr.meta.cards) {
        const v = o === "＋" ? a + b : o === "－" ? a - b : a * b;
        if (v !== ans || ans < 0) return "こたえが ちがう";
      }
      if (pr.meta.cards.length !== 12) return "カードの 数";
      return null;
    }
  };

  // ===================== でんたくを つかおう =====================
  const KEYS = [["7", "8", "9", "÷"], ["4", "5", "6", "×"], ["1", "2", "3", "－"], ["0", "C", "＝", "＋"]];
  function calculator(x, y, w, disp, red) {
    const kw = (w - 6) / 4, items = [];
    items.push({ ...frame(x, y, w, w * 1.32, 3), w: 0.7 });
    items.push(rect(x + 3, y + 3, w - 6, w * 0.24, { w: 0.5, fill: "#f2f2f2" }));
    items.push(txt(x + w - 5, y + 3 + w * 0.18, disp, w * 0.15, { anchor: "end", bold: true, ...red ? { color: RED } : {} }));
    KEYS.forEach((row, r) => row.forEach((k, c) => {
      const kx = x + 3 + c * kw, ky = y + 6 + w * 0.24 + r * kw * 0.92;
      items.push({ ...frame(kx + 0.6, ky + 0.6, kw - 1.2, kw * 0.92 - 1.2, 1.2), w: 0.4 });
      items.push(txt(kx + kw / 2, ky + kw * 0.62, k, kw * 0.45, { bold: /\D/.test(k) }));
    }));
    return items;
  }
  const SHOP = [["ノート", 120, 180], ["えんぴつ", 60, 95], ["ジュース", 110, 160], ["パン", 130, 260], ["おにぎり", 110, 180], ["けしゴム", 80, 120], ["おかし", 98, 250], ["バナナ", 88, 198]];
  const DT = { basic: { ops: ["＋"], d: [2, 1] }, normal: { ops: ["＋", "－"], d: [3, 3] }, challenge: { ops: ["shop"], d: [3, 3] } };
  const tDentaku = {
    id: "t.dentaku",
    instruction: "でんたくで けいさんします。おす じゅんばんに キーを かいて、こたえを かきましょう。",
    defaults: { set: "basic" },
    levels: { basic: { set: "basic" }, normal: { set: "normal" }, challenge: { set: "challenge" } },
    generate(rng, p) {
      const base = DT[p.set] || DT.basic, opt = pick(p, "op", "");
      const kind = opt === "add" ? "＋" : opt === "sub" ? "－" : opt === "mul" ? "×" : opt === "div" ? "÷" : opt === "shop" ? "shop" : rng.pick(base.ops);
      const big = (d) => rng.int(d === 1 ? 2 : 10 ** (d - 1), 10 ** d - 1);
      let a, b, sym, text;
      if (kind === "shop") {
        const [x, y] = rng.shuffle(SHOP.slice()).slice(0, 2);
        const pa = rng.int(x[1], x[2]), pb = rng.int(y[1], y[2]);
        if (rng.chance(0.5)) { a = pa; b = pb; sym = "＋"; text = `${x[0]} ${pa}えんと ${y[0]} ${pb}えんを かいます。あわせて いくら?`; }
        else { const n = rng.int(2, 4); a = pa; b = n; sym = "×"; text = `1こ ${pa}えんの ${x[0]}を ${n}こ かいます。ぜんぶで いくら?`; }
      } else if (kind === "－") { a = big(base.d[0]); b = rng.int(1, a - 1); sym = "－"; text = `${a} － ${b}`; }
      else if (kind === "×") { a = big(Math.min(3, base.d[0])); b = rng.int(2, 9); sym = "×"; text = `${a} × ${b}`; }
      else if (kind === "÷") { b = rng.int(2, 9); const q = rng.int(11, 99); a = q * b; sym = "÷"; text = `${a} ÷ ${b}`; }
      else { a = big(base.d[0]); b = big(base.d[1]); sym = "＋"; text = `${a} ＋ ${b}`; }
      const ans = sym === "＋" ? a + b : sym === "－" ? a - b : sym === "×" ? a * b : a / b;
      const seq = [...String(a), sym, ...String(b), "＝"];
      const items = [], keys = [];
      const CWd = 34;
      const calcN = calculator(2, 2, CWd, "0");
      items.push(...calcN);
      const X = 44, BX = 8.6;
      items.push(txt(X, 9, kind === "shop" ? text : `しき  ${text}`, kind === "shop" ? 4.1 : 5.6, { anchor: "start", bold: kind !== "shop" }));
      items.push(txt(X, 20, "おす じゅんばん", 3.6, { anchor: "start" }));
      seq.forEach((k, i) => {
        const bx = X + i * (BX + 1.2);
        items.push(rect(bx, 23, BX, BX, { w: 0.6 }));
        keys.push(txt(bx + BX / 2, 23 + BX * 0.74, k, 5.2, { color: RED, bold: true }));
      });
      items.push(txt(X, 43, "こたえ", 4.4, { anchor: "start", bold: true }), rect(X + 16, 35, 40, 11, { w: 0.8 }));
      if (kind === "shop") items.push(txt(X + 58, 43, "えん", 4.4, { anchor: "start" }));
      keys.push(txt(X + 36, 43.2, ans, 6.5, { color: RED, bold: true }));
      const H = 2 + CWd * 1.32 + 2;
      const keyFig = [...calculator(2, 2, CWd, String(ans), true), ...items.slice(calcN.length), ...keys];
      return {
        key: `dt:${a}${sym}${b}:${kind === "shop" ? text : ""}`,
        text: "", noAnswerBox: true, wide: true,
        figure: draw(176, H, items),
        answer: { display: "", figure: draw(176, H, keyFig) },
        workspace: { type: "none" },
        meta: { a, b, sym, ans, seq }
      };
    },
    verify(pr) {
      const { a, b, sym, ans, seq } = pr.meta;
      const v = sym === "＋" ? a + b : sym === "－" ? a - b : sym === "×" ? a * b : a / b;
      if (v !== ans || !Number.isInteger(ans) || ans < 0) return "こたえが ちがう";
      if (seq.join("") !== `${a}${sym}${b}＝`) return "おす じゅんばんが ちがう";
      if (seq.length > 10) return "キーが おおすぎる";
      return null;
    }
  };

  tokushi.push(tDotCopy, tPosCopy, tCounterMatch, tCounterPick, tCounterWrite, tCalcCard, tDentaku);

  // ===== 単元に 入れる =====
  const OPT = {
    dotSize: { key: "size", label: "点の かず", choices: [["auto", "★に合わせる"], ["3", "3×3"], ["4", "4×4"], ["5", "5×5"]] },
    dotDiag: { key: "diag", label: "ななめの 線", choices: [["auto", "★に合わせる(★1は なし)"], ["off", "なし"], ["on", "あり"]] },
    posSize: { key: "size", label: "マスの かず", choices: [["auto", "★に合わせる"], ["3", "3×3"], ["4", "4×4"], ["5", "5×5"]] },
    hint: { key: "hint", label: "かぞえかたの ヒント", choices: [["auto", "★に合わせる(★3は なし)"], ["on", "あり"], ["off", "なし"]] },
    cardOp: (def) => ({ key: "op", label: "けいさん", choices: [["auto", `★に合わせる`], ...Object.entries(CARD_OPS).map(([k, v]) => [k, v.name])], ...def ? { def } : {} }),
    cardDan: { key: "dan", label: "九九の だん", choices: [["auto", "ぜんぶ"], ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => [String(d), `${d}の だん`])] },
    cardBlocks: { key: "blocks", label: "こたえの ブロック", choices: [["auto", "なし"], ["on", "あり(ブロックの え)"]] },
    dentaku: { key: "op", label: "けいさん", choices: [["auto", "★に合わせる"], ["add", "たしざん"], ["sub", "ひきざん"], ["mul", "かけざん"], ["div", "わりざん"], ["shop", "かいもの(ぶんしょう)"]] }
  };
  const dotTopic = ["t.dotCopy", null, { label: "てんずけい(みほんと おなじ かたち)", kinds: ["yoji"], paper: true, options: [OPT.dotSize, OPT.dotDiag] }];
  const posTopic = ["t.posCopy", null, { label: "おなじ ところに ○を かこう", kinds: ["yoji"], options: [OPT.posSize] }];
  const ctrTopics = [
    ["t.counterMatch", null, { label: "かぞえかたを せんで むすぼう", kinds: ["yoji"], options: [OPT_CTR] }],
    ["t.counterPick", null, { label: "ただしい かぞえかたに ○", kinds: ["yoji"], options: [OPT_CTR] }],
    ["t.counterWrite", null, { label: "かずと かぞえかたを かこう", kinds: ["yoji"], paper: true, options: [OPT_CTR, OPT.hint] }]
  ];
  const card = (lv, extra = []) => ["t.calcCard", lv, { label: "けいさんカード(きって つかう)", kinds: ["yoji"], onePage: true, paper: true, options: [OPT.cardOp(), ...extra] }];
  const dentakuTopic = ["t.dentaku", null, { label: "でんたくを つかおう", kinds: ["yoji"], paper: true, options: [OPT.dentaku] }];
  const stage = (key) => tokushiStages.find((s) => s.key === key);
  const unit = (key, name) => stage(key) && stage(key).units.find((u) => u.name === name);
  const addAfter = (key, after, u) => {
    const s = stage(key);
    if (!s) return;
    const i = s.units.findIndex((x) => x.name === after);
    s.units.splice(i < 0 ? s.units.length : i + 1, 0, u);
  };
  const addFrom = (key, name, ...topics) => { const u = unit(key, name); if (u) u.from.push(...topics); };
  // 点図形・いち:小学部1段階は ○の いち(3×3)だけ、2・3段階は 点図形も
  addFrom(21, "おなじ かたちを かこう(もしゃ)", ["t.posCopy", { basic: { set: "basic" }, normal: { set: "basic" }, challenge: { set: "normal" } }, posTopic[2]]);
  addFrom(22, "おなじ かたちを かこう(もしゃ)", dotTopic, posTopic);
  addAfter(23, "かたちあそび・かたちづくり", { name: "てんずけい・おなじ ところ", domain: "B 図形", from: [["t.dotCopy", { basic: { set: "normal" }, normal: { set: "challenge" }, challenge: { set: "challenge" } }, dotTopic[2]], ["t.posCopy", { basic: { set: "normal" }, normal: { set: "challenge" }, challenge: { set: "challenge" } }, posTopic[2]]] });
  // いくつと いくつ(さくらんぼの ず):ようじの y-15 を 小学部2段階にも(さいごに 足す)
  addFrom(22, "いくつと いくつ", ["y-15"]);
  // かぞえかた
  addAfter(22, "いくつと いくつ", { name: "ものの かぞえかた", domain: "A 数と計算", from: [ctrTopics[0], ctrTopics[1]] });
  addAfter(23, "100までの かず", { name: "ものの かぞえかた", domain: "A 数と計算", from: ctrTopics });
  // けいさんカード
  addFrom(23, "たしざん(10まで)", card({ basic: { set: "basic" }, normal: { set: "basic" }, challenge: { set: "basic" } }, [OPT.cardBlocks]));
  addFrom(23, "ひきざん(10まで)", card({ basic: { set: "normal" }, normal: { set: "normal" }, challenge: { set: "normal" } }, [OPT.cardBlocks]));
  addFrom(23, "くりあがりの ある たしざん", card({ basic: { set: "challenge" }, normal: { set: "challenge" }, challenge: { set: "challenge" } }, [OPT.cardBlocks]));
  addFrom(23, "くりさがりの ある ひきざん", ["t.calcCard", { basic: { op: "subC" }, normal: { op: "subC" }, challenge: { op: "subC" } }, card(null, [OPT.cardBlocks])[2]]);
  addFrom(24, "かけ算(九九)", ["t.calcCard", { basic: { op: "kuku" }, normal: { op: "kuku" }, challenge: { op: "kuku" } }, card(null, [OPT.cardDan])[2]]);
  // でんたく:中学部2段階「かいもの」と 高等部1段階の さいしょ
  addFrom(25, "かいもの", dentakuTopic);
  addFrom(24, "お金と かいもの", ["t.dentaku", { basic: { set: "basic" }, normal: { set: "basic" }, challenge: { set: "normal" } }, dentakuTopic[2]]);
  // 計算・パズル
  if (typeof puzzleStage !== "undefined") {
    const u = puzzleStage.units.find((x) => x.name === "みる・うつす・じゅんばん");
    if (u) u.from.push(dotTopic, posTopic);
  }
})();
