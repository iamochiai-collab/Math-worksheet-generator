  // ===== 生成器 =====
  // たての えグラフ + 問いの 行
  function tateProblem(rng, p, id, title, asksOf) {
    for (let t = 0; t < 300; t++) {
      const kinds = rng.shuffle(KINDS6).slice(0, p.n);
      const c = makeCounts(rng, p.n, p.min, p.max, { same: !!p.same });
      if (!c) continue;
      const list = asksOf(kinds, c);
      const asks = list && makeAsks(rng, kinds, c, list);
      if (!asks) continue;
      const rows = Math.max(...c) + 1;
      const g = picGraph(4, 1, kinds, c, rows, { mode: "icon", icon, names: kinds.map((k) => ICONS[k].name) });
      const parts = asks.map((m) => askOf(m, kinds, c));
      const q = qLines(3, g.h + 10, parts.map(([l], i) => [`(${i + 1}) ${l[0]}`, ...l.slice(1)]));
      return {
        key: `${id}:${kinds.join(",")}:${c.join(",")}:${asks.map((m) => JSON.stringify(m)).join("|")}`,
        softKey: kinds[0],
        text: title,
        figure: { type: "draw", w: Math.max(g.w + 6, q.w + 5), h: g.h + 10 + q.h, items: [...g.items, ...q.items] },
        answer: { display: lineAns(parts.map((x) => x[1])).join("　"), value: { counts: c }, boxFills: pgFills(parts) },
        workspace: { type: "none" },
        meta: { kinds, c, asks }
      };
    }
    throw new Error(`${id}: 問題が作れない`);
  }
  function tateVerify(pr, p) {
    const { kinds, c } = pr.meta;
    if (kinds.length !== p.n) return "しゅるいの数が違う";
    const re = countGraph(pr.figure.items, 4, p.n, "icon");
    if (!re || re.join() !== c.join()) return `えの 数が あわない ${re}`;
    if (re.some((x) => x < p.min || x > p.max)) return "数が はんいの そと";
    return verifyAsks(pr, re);
  }

  const pgCount = {
    id: "g1.pgCount",
    grade: 1,
    instruction: null,
    defaults: { n: 3, min: 1, max: 5 },
    levels: {
      basic: { n: 3, min: 1, max: 5 },
      normal: { n: 4, min: 1, max: 7 },
      challenge: { n: 5, min: 2, max: 9 }
    },
    generate(rng, p) {
      return tateProblem(rng, p, "pgc", "えグラフを　みて、かずを　かきましょう。", (kinds) => kinds.map((_, i) => ({ kind: "count", i })));
    },
    verify(pr, p) {
      if (pr.meta.asks.some((m, i) => m.kind !== "count" || m.i !== i)) return "ぜんぶの しゅるいを きいていない";
      return tateVerify(pr, p);
    }
  };

  const pgCompare = {
    id: "g1.pgCompare",
    grade: 1,
    instruction: null,
    defaults: { n: 3, min: 1, max: 7, asks: ["more", "sum2"] },
    levels: {
      basic: { n: 3, min: 1, max: 7, asks: ["more", "sum2"] },
      normal: { n: 4, min: 1, max: 8, asks: ["more", "fewer", "maxmin"] },
      challenge: { n: 5, min: 2, max: 9, same: true, asks: ["same", "over", "maxmin"] }
    },
    generate(rng, p) {
      return tateProblem(rng, p, "pgk", "えの　かずを　えグラフに　あらわしました。", () => p.asks);
    },
    verify: tateVerify
  };

  const pgSide = {
    id: "g1.pgSide",
    grade: 1,
    instruction: null,
    defaults: { n: 3, min: 1, max: 7, asks: ["count", "most"] },
    levels: {
      basic: { n: 3, min: 1, max: 7, asks: ["count", "most"] },
      normal: { n: 4, min: 1, max: 8, asks: ["count", "least", "more"] },
      challenge: { n: 5, min: 2, max: 9, asks: ["most", "more", "sum2"] }
    },
    generate(rng, p) {
      for (let t = 0; t < 300; t++) {
        const kinds = rng.shuffle(KINDS6).slice(0, p.n);
        const c = makeCounts(rng, p.n, p.min, p.max);
        if (!c) continue;
        const asks = makeAsks(rng, kinds, c, p.asks);
        if (!asks) continue;
        const cols = Math.max(...c) + 1;
        const g = sideGraph(3, 2, kinds, c, cols);
        const parts = asks.map((m) => askOf(m, kinds, c));
        const q = qLines(3, g.h + 13, parts.map(([l], i) => [`(${i + 1}) ${l[0]}`, ...l.slice(1)]));
        return {
          key: `pgs:${kinds.join(",")}:${c.join(",")}:${asks.map((m) => JSON.stringify(m)).join("|")}`,
          softKey: kinds[0],
          text: "えの　かずを　よこむきの　えグラフに　あらわしました。",
          figure: { type: "draw", w: Math.max(g.w + 6, q.w + 5), h: g.h + 13 + q.h, items: [...g.items, ...q.items] },
          answer: { display: lineAns(parts.map((x) => x[1])).join("　"), value: { counts: c }, boxFills: pgFills(parts) },
          workspace: { type: "none" },
          meta: { kinds, c, asks, gx: g.gx, gy: g.y }
        };
      }
      throw new Error("g1.pgSide: 問題が作れない");
    },
    verify(pr, p) {
      const { kinds, c, gx, gy } = pr.meta;
      if (kinds.length !== p.n) return "しゅるいの数が違う";
      const re = countSide(pr.figure.items, gx, gy, p.n);
      if (re.join() !== c.join()) return `えの 数が あわない ${re}`;
      if (re.some((x) => x < p.min || x > p.max)) return "数が はんいの そと";
      return verifyAsks(pr, re);
    }
  };

  return [pgCount, pgCompare, pgSide];
})();
