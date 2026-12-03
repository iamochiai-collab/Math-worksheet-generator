// 5年「帯グラフと円グラフ」を ふやした 生成器。
// テンプレートの THEMES(graph.themes)・makePercents・OTHER・divText を つかう。
var g5BandGraph = (() => {
  const numberQs = (qs) => qs.map((q, i) => `(${i + 1}) ${q}`);
  const ansJoin = (a) => a.map((x, i) => `(${i + 1}) ${x}`).join("　");
  const linesWs = (n) => ({ type: "lines", labels: Array.from({ length: n }, (_, i) => `(${i + 1})`) });
  const FRAC = { 50: 2, 25: 4, 20: 5, 10: 10 };
  const NS = [50, 80, 120, 150, 200, 250, 300, 400, 500, 600];

  // 割合の グラフで いろいろ 求める
  // 問い: top(いちばん多い)/sum2(あわせて何%)/times(何倍)/count(何人)/sum2Count(あわせて何人)/frac(およそ何分の1)/whole(全体の数)/diffCount(ちがいは何人)
  const bandCalc = {
    id: "g5.bandCalc",
    grade: 5,
    instruction: null,
    defaults: { step: 5, min: 10, asks: ["top", "sum2", "times"] },
    levels: {
      basic: { step: 5, min: 10, asks: ["top", "sum2", "times"] },
      normal: { step: 5, min: 10, asks: ["count", "sum2Count", "frac"] },
      challenge: { step: 1, min: 6, asks: ["whole", "count", "diffCount"] }
    },
    generate(rng, p) {
      for (let t = 0; t < 600; t++) {
        const graph = rng.pick(["band", "pie"]), th = rng.pick(THEMES);
        const k = rng.int(3, Math.min(5, th.items.length));
        const made = makePercents(rng, { k, step: p.step, min: p.min });
        if (!made) continue;
        const names = rng.shuffle(th.items).slice(0, k);
        const segs = names.map((n, i) => ({ label: n, pct: made.vals[i] })).concat([{ label: OTHER, pct: made.other }]);
        const u = th.unit, needN = p.asks.some((a) => ["count", "sum2Count", "diffCount", "whole"].includes(a)), hasWhole = p.asks.includes("whole");
        const Ns = NS.filter((N) => segs.every((s) => N * s.pct % 100 === 0));
        if (needN && !Ns.length) continue;
        const N = needN ? rng.pick(Ns) : null;
        const qs = [], ans = [], asks = [];
        const pairs = [];
        for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) pairs.push([i, j]);
        let ok = true;
        for (const a of p.asks) {
          if (a === "top") {
            qs.push("いちばん{多|おお}いのは{何|なん}ですか。また、それは{全体|ぜんたい}の{何|なん}%ですか。"); ans.push(`${segs[0].label}、${segs[0].pct}%`); asks.push({ a });
          } else if (a === "sum2") {
            const [i, j] = rng.pick(pairs);
            qs.push(`${segs[i].label}と${segs[j].label}をあわせると、{全体|ぜんたい}の{何|なん}%ですか。`); ans.push(`${segs[i].pct + segs[j].pct}%`); asks.push({ a, i, j });
          } else if (a === "times") {
            const c = pairs.filter(([i, j]) => segs[i].pct % segs[j].pct === 0 && segs[i].pct > segs[j].pct);
            if (!c.length) { ok = false; break; }
            const [i, j] = rng.pick(c);
            qs.push(`${segs[i].label}は、${segs[j].label}の{何倍|なんばい}ですか。`); ans.push(`${segs[i].pct / segs[j].pct}{倍|ばい}`); asks.push({ a, i, j });
          } else if (a === "count") {
            const wi = asks.find((q) => q.a === "whole")?.i, i = rng.pick([...Array(k).keys()].filter((x) => x !== wi)), c = N * segs[i].pct / 100;
            qs.push(`${segs[i].label}は{何|なん}${u}ですか。`); ans.push(`${N}×${divText(String(segs[i].pct), "100", 2)}＝${c}　${c}${u}`); asks.push({ a, i, c });
          } else if (a === "sum2Count") {
            const [i, j] = rng.pick(pairs), c = N * (segs[i].pct + segs[j].pct) / 100;
            qs.push(`${segs[i].label}と${segs[j].label}をあわせると{何|なん}${u}ですか。`); ans.push(`${c}${u}`); asks.push({ a, i, j, c });
          } else if (a === "diffCount") {
            const [i, j] = rng.pick(pairs), c = N * (segs[i].pct - segs[j].pct) / 100;
            qs.push(`${segs[i].label}は${segs[j].label}より{何|なん}${u}{多|おお}いですか。`); ans.push(`${c}${u}`); asks.push({ a, i, j, c });
          } else if (a === "frac") {
            const c = segs.map((s, i) => [s, i]).filter(([s, i]) => i < k && FRAC[s.pct]);
            if (!c.length) { ok = false; break; }
            const [s, i] = rng.pick(c);
            qs.push(`${s.label}は、{全体|ぜんたい}の{何分|なんぶん}の1ですか。`); ans.push(`${FRAC[s.pct]}{分|ぶん}の1`); asks.push({ a, i });
          } else if (a === "whole") {
            // 全体は 問題文に 書かない(ここで 求めた 全体を あとの 問いで つかう)
            const i = rng.int(0, k - 1), W = N, c = W * segs[i].pct / 100;
            qs.push(`${segs[i].label}は${c}${u}でした。{調|しら}べた{数|かず}は{全部|ぜんぶ}で{何|なん}${u}ですか。`); ans.push(`${c}÷${divText(String(segs[i].pct), "100", 2)}＝${W}　${W}${u}`); asks.push({ a, i, c, W });
          }
        }
        if (!ok) continue;
        const kind = graph === "band" ? "{帯|おび}グラフ" : "{円|えん}グラフ";
        const lead = `{下|した}の${kind}は、${th.title}を{調|しら}べて、その{割合|わりあい}を{表|あらわ}したものです。${N && !hasWhole ? `{調|しら}べた{数|かず}は{全部|ぜんぶ}で${N}${u}です。` : ""}`;
        return {
          key: `bdc:${graph}:${THEMES.indexOf(th)}:${segs.map((s) => s.label + s.pct).join(",")}:${N}:${JSON.stringify(asks)}`,
          softKey: `t${THEMES.indexOf(th)}`,
          text: `${lead}[[br]]${numberQs(qs).join("[[br]]")}`,
          figure: { type: graph, segments: segs },
          answer: { display: ansJoin(ans), value: { pcts: segs.map((s) => s.pct) } },
          workspace: linesWs(qs.length),
          meta: { graph, segs, N, asks, th: THEMES.indexOf(th) }
        };
      }
      throw new Error("割合の グラフの 問題が 作れない");
    },
    verify(pr, p) {
      const m = pr.meta, segs = pr.figure.segments;
      if (segs.reduce((a, s) => a + s.pct, 0) !== 100) return "合計が 100%で ない";
      if (segs.some((s) => s.pct % p.step)) return "きざみが ちがう";
      const named = segs.slice(0, -1).map((s) => s.pct);
      if (named.some((x, i) => i && x >= named[i - 1])) return "大きい じゅんで ない";
      for (const q of m.asks) {
        const P = (i) => segs[i].pct;
        if (q.a === "count" && q.c * 100 !== m.N * P(q.i)) return "人数が ちがう";
        if (q.a === "sum2Count" && q.c * 100 !== m.N * (P(q.i) + P(q.j))) return "あわせた 人数が ちがう";
        if (q.a === "diffCount" && (q.c * 100 !== m.N * (P(q.i) - P(q.j)) || q.c <= 0)) return "ちがいが ちがう";
        if (q.a === "times" && P(q.i) % P(q.j)) return "倍が 整数で ない";
        if (q.a === "frac" && !FRAC[P(q.i)]) return "分数に ならない";
        if (q.a === "whole" && (q.c * 100 !== q.W * P(q.i) || q.W !== m.N)) return "全体が ちがう";
        if (["count", "sum2Count", "diffCount"].includes(q.a) && !Number.isInteger(q.c)) return "人数が 整数で ない";
      }
      return null;
    }
  };

  return [bandCalc];
})();
