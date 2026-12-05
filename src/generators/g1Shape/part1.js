// 1年「かたちあそび」「どちらがひろい」を ふやした 生成器。
// テンプレートの makeObject・drawObject・illust・ILLUST・SOLID_PICS・CATS・KINDS7・LABELS9・growCells・bbox2・hatch を つかう。
var g1Shape = (() => {
  const RED = "#d7263d";
  // もの 1つを かく(絵が あれば 絵、なければ 線の 立体)。cx,cy は まん中、sz は 大きさ
  function thing(rng, kind, cx, cy, sz, used) {
    const pics = SOLID_PICS[kind].filter((k) => ILLUST[k]);
    if (pics.length) {
      const cand = pics.filter((k) => !used.has(k)), pic = rng.pick(cand.length ? cand : pics);
      used.add(pic);
      return [illust(pic, cx, cy, sz)].filter(Boolean);
    }
    const o = makeObject(rng, kind), b = drawObject(o, 0, 0), k = sz / Math.max(b.x1 - b.x0, b.y1 - b.y0);
    const d = drawObject(o, cx - (b.x1 - b.x0) / 2 - b.x0, cy + (b.y1 - b.y0) / 2 - b.y1);
    return k >= 1 ? d.items : d.items;
  }

  // かたちを かぞえる:いろいろな ものの 中から、おなじ かたちの かずを かぞえる
  const solidCount = {
    id: "g1.solidCount",
    grade: 1,
    instruction: null,
    defaults: { n: 8, kinds: 3 },
    levels: { basic: { n: 7, kinds: 3 }, normal: { n: 9, kinds: 4 }, challenge: { n: 12, kinds: 4 } },
    generate(rng, p) {
      for (let t = 0; t < 200; t++) {
        const ks = rng.shuffle(KINDS7.slice()).slice(0, p.kinds);
        const list = rng.shuffle([...ks, ...Array.from({ length: p.n - ks.length }, () => rng.pick(ks))]);
        const counts = ks.map((k) => list.filter((x) => x === k).length);
        if (new Set(counts).size < Math.min(3, ks.length)) continue;
        const per = Math.ceil(list.length / 2), slot = Math.min(26, 156 / per), sz = slot - 4, items = [], used = new Set();
        list.forEach((k, i) => {
          const r = Math.floor(i / per), c = i % per;
          items.push(...thing(rng, k, 4 + slot * c + slot / 2 + (r ? slot / 3 : 0), 3 + r * (sz + 6) + sz / 2, sz, used));
        });
        return {
          key: `sc:${list.join("")}`,
          softKey: ks.join(""),
          text: "おなじ　かたちの　ものは　いくつ　ありますか。",
          figure: { type: "draw", w: 8 + slot * per + slot / 3, h: 3 + 2 * (sz + 6), items },
          answer: { display: ks.map((k, i) => `${CATS[k]} ${counts[i]}こ`).join("　"), value: counts },
          workspace: { type: "lines", labels: ks.map((k) => CATS[k]), wideLabel: true },
          meta: { list, ks }
        };
      }
      throw new Error("かたちを かぞえる 問題が つくれない");
    },
    verify(pr, p) {
      const { list, ks } = pr.meta;
      if (list.length !== p.n || ks.length !== p.kinds) return "数が ちがう";
      const want = ks.map((k) => list.filter((x) => x === k).length);
      if (want.join() !== pr.answer.value.join()) return "かずが ちがう";
      if (ks.some((k) => !list.includes(k))) return "ない かたちが ある";
      return null;
    }
  };

  // かたちあて:ヒントを よんで どの かたちか あてる
  const HINTS = {
    box: ["たいらな　ところだけで　できて　いる。ころがらない。", "ながい　ところと　みじかい　ところが　ある。つみやすい。"],
    dice: ["たいらな　ところだけで　できて　いる。どこも　おなじ　ましかく。", "どの　むきに　おいても　おなじ　かたちに　みえる。ころがらない。"],
    can: ["まるくて　たいらな　ところが　2つ　ある。", "よこに　すると　ころがる。たてに　すると　つめる。"],
    ball: ["どこも　まるい。たいらな　ところが　ない。", "どの　むきにも　よく　ころがる。つめない。"]
  };
  const solidGuess = {
    id: "g1.solidGuess",
    grade: 1,
    instruction: null,
    defaults: { asks: 2, both: false },
    levels: { basic: { asks: 2, both: false }, normal: { asks: 3, both: false }, challenge: { asks: 3, both: true } },
    generate(rng, p) {
      const order = rng.shuffle(KINDS7.slice()), used = new Set(), items = [];
      order.forEach((k, i) => {
        items.push(...thing(rng, k, 4 + 38 * i + 17, 18, 26, used));
        items.push({ t: "text", x: 4 + 38 * i + 17, y: 39, s: LABELS9[i], size: 5 });
      });
      const asks = rng.shuffle(KINDS7.slice()).slice(0, p.asks);
      const hint = (k) => p.both ? HINTS[k].join("") : rng.pick(HINTS[k]);
      const qs = asks.map((k, i) => `(${i + 1}) ${hint(k)}`);
      return {
        key: `sg:${order.join("")}:${asks.join("")}:${qs.join("|")}`,
        softKey: asks.join(""),
        text: `ヒントを　よんで、どの　かたちか　あ〜えで　こたえましょう。[[br]]${qs.join("[[br]]")}`,
        figure: { type: "draw", w: 4 + 38 * 4, h: 42, items },
        answer: { display: asks.map((k, i) => `(${i + 1}) ${LABELS9[order.indexOf(k)]}`).join("　"), value: asks.map((k) => LABELS9[order.indexOf(k)]) },
        workspace: { type: "lines", labels: asks.map((_, i) => `(${i + 1})`) },
        meta: { order, asks, qs }
      };
    },
    verify(pr) {
      const { order, asks, qs } = pr.meta;
      for (let i = 0; i < asks.length; i++) {
        if (!HINTS[asks[i]].some((h) => qs[i].includes(h))) return "ヒントが あわない";
        if (pr.answer.value[i] !== LABELS9[order.indexOf(asks[i])]) return "答えが ちがう";
      }
      if (new Set(asks).size !== asks.length) return "おなじ かたちを 2かい きいた";
      return null;
    }
  };

  // かさねて くらべる:かどを そろえて かさねた かたち
  const FILLS3 = ["gray", "hatch", "white"];
  const areaOverlap = {
    id: "g1.areaOverlap",
    grade: 1,
    instruction: null,
    defaults: { n: 2 },
    levels: { basic: { n: 2 }, normal: { n: 3 }, challenge: { n: 3, ask: "least" } },
    generate(rng, p) {
      for (let t = 0; t < 200; t++) {
        // はばも たかさも ちがう(1つが もう 1つを すっぽり つつむ)
        const ws = rng.shuffle([24, 34, 44, 54, 64]).slice(0, p.n).sort((a, b) => b - a);
        const hs = rng.shuffle([16, 24, 32, 40, 48]).slice(0, p.n).sort((a, b) => b - a);
        const shapes = ws.map((w, i) => ({ w, h: hs[i] }));
        const lab = rng.shuffle(LABELS9.slice(0, p.n)), x0 = 6, y0 = 54;
        const items = [];
        shapes.forEach((s, i) => {
          const pts = [[x0, y0 - s.h], [x0 + s.w, y0 - s.h], [x0 + s.w, y0], [x0, y0]];
          if (i === 0) items.push({ t: "poly", pts, w: 0.6, fill: "light", lead: true });
          else if (i === 1) { items.push({ t: "poly", pts, w: 0.6, fill: "white", lead: true }); for (let x = 0; x < s.w; x += 4) items.push({ t: "line", x1: x0 + x, y1: y0 - s.h, x2: x0 + x, y2: y0, w: 0.15, lead: true }); }
          else items.push({ t: "poly", pts, w: 0.6, fill: "gray", lead: true });
          items.push({ t: "text", x: x0 + s.w - 4, y: y0 - s.h + 5, s: lab[i], size: 4.6, bold: true });
        });
        const ask = p.ask || (p.n === 2 ? "most" : rng.pick(["most", "least"]));
        const ansLab = ask === "most" ? lab[0] : lab[p.n - 1];
        return {
          key: `ao:${shapes.map((s) => s.w + "x" + s.h).join(",")}:${lab.join("")}:${ask}`,
          text: `かどを　そろえて　かさねました。いちばん　${ask === "most" ? "ひろい" : "せまい"}　のは　どれですか。`,
          figure: { type: "draw", w: x0 + 70, h: y0 + 3, items },
          answer: { display: ansLab, value: ansLab },
          workspace: { type: "lines", labels: ["こたえ"] },
          meta: { shapes, lab, ask }
        };
      }
      throw new Error("かさねる 問題が つくれない");
    },
    verify(pr, p) {
      const { shapes, lab, ask } = pr.meta;
      if (shapes.length !== p.n) return "かずが ちがう";
      for (let i = 1; i < shapes.length; i++) if (!(shapes[i].w < shapes[i - 1].w && shapes[i].h < shapes[i - 1].h)) return "すっぽり つつんで いない";
      const want = ask === "most" ? lab[0] : lab[lab.length - 1];
      if (pr.answer.value !== want) return "答えが ちがう";
      return null;
    }
  };

  // ますの かずで くらべる(3つ)
  const areaGrid3 = {
    id: "g1.areaGrid3",
    grade: 1,
    instruction: null,
    defaults: { min: 4, max: 9 },
    levels: { basic: { min: 3, max: 8, asks: ["most", "count"] }, normal: { min: 4, max: 10, asks: ["most", "count", "diff"] }, challenge: { min: 5, max: 12, asks: ["least", "count", "diff"] } },
    generate(rng, p) {
      const C = 9;
      for (let t = 0; t < 3000; t++) {
        const ns = [0, 1, 2].map(() => rng.int(p.min, p.max));
        if (new Set(ns).size < 3) continue;
        const shapes = ns.map((n) => growCells(rng, 4, 4, n, [rng.int(0, 1), rng.int(0, 1)]));
        if (shapes.some((s) => !s)) continue;
        const items = [];
        shapes.forEach((cells, i) => {
          const b = bbox2(cells), ox = 4 + i * 54, oy = 10;
          items.push({ t: "text", x: ox + 2, y: 6, s: LABELS9[i], size: 5, bold: true, anchor: "start" });
          for (const [c, r] of cells) {
            const x = ox + (c - b.c0) * C, y = oy + (r - b.r0) * C;
            items.push({ t: "poly", pts: [[x, y], [x + C, y], [x + C, y + C], [x, y + C]], w: 0.4, fill: "light", lead: true });
          }
        });
        const asks = p.asks.map((a) => a === "count" ? { a, i: rng.int(0, 2) } : { a });
        const qs = [], ans = [];
        const iMax = ns.indexOf(Math.max(...ns)), iMin = ns.indexOf(Math.min(...ns));
        for (const q of asks) {
          if (q.a === "most") { qs.push("いちばん　ひろいのは　どれですか。"); ans.push(LABELS9[iMax]); }
          else if (q.a === "least") { qs.push("いちばん　せまいのは　どれですか。"); ans.push(LABELS9[iMin]); }
          else if (q.a === "count") { qs.push(`${LABELS9[q.i]}は　ますが　いくつ　ありますか。`); ans.push(`${ns[q.i]}こ`); }
          else { qs.push("いちばん　ひろいのと　いちばん　せまいのの　ちがいは　ますが　いくつですか。"); ans.push(`${ns[iMax] - ns[iMin]}こ`); }
        }
        return {
          key: `ag:${shapes.map((s) => s.map((x) => x.join(".")).join("_")).join("|")}:${JSON.stringify(asks)}`,
          text: `ますの　かずで　ひろさを　くらべましょう。[[br]]${qs.map((q, i) => `(${i + 1}) ${q}`).join("[[br]]")}`,
          figure: { type: "draw", w: 4 + 3 * 54, h: 10 + 4 * C + 3, items },
          answer: { display: ans.map((a, i) => `(${i + 1}) ${a}`).join("　"), value: ans },
          workspace: { type: "lines", labels: qs.map((_, i) => `(${i + 1})`) },
          meta: { ns, asks }
        };
      }
      throw new Error("ますで くらべる 問題が つくれない");
    },
    verify(pr) {
      const { ns } = pr.meta;
      const cnt = [0, 0, 0];
      const polys = pr.figure.items.filter((it) => it.t === "poly");
      for (const it of polys) cnt[Math.floor((it.pts[0][0] - 4) / 54)]++;
      if (cnt.join() !== ns.join()) return "ますの かずが ちがう";
      if (new Set(ns).size !== 3) return "おなじ ひろさが ある";
      return null;
    }
  };

  return [solidCount, solidGuess, areaOverlap, areaGrid3];
})();
