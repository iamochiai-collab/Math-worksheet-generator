  // ===== 生成器 =====
  // 度数分布表を 見て ヒストグラムを かく
  const dsHistDraw = {
    id: "g6.dsHistDraw",
    grade: 6,
    instruction: null,
    defaults: { Ns: [20], asks: [] },
    levels: {
      basic: { Ns: [20], asks: [], k5: true },
      normal: { Ns: [20, 25], asks: ["top"] },
      challenge: { Ns: [25, 30], asks: ["top", "med"] }
    },
    generate(rng, p) {
      for (let t = 0; t < 400; t++) {
        const th = rng.pick(HTHEMES().filter((x) => !p.k5 || x.hist.k <= 5));
        const N = rng.pick(p.Ns), d = makeHist(rng, th, N);
        if (!d) continue;
        const { counts } = d, { w, from } = th.hist, u = th.unit;
        const line = counts.flatMap((c, i) => Array(c).fill(i));
        const qs = ["{度数分布表|どすうぶんぷひょう}を{見|み}て、ヒストグラムに{表|あらわ}しましょう。"], ans = ["{下|した}のグラフ"];
        const meta = { theme: th.id, counts, N };
        for (const a of p.asks) {
          if (a === "top") {
            const i = counts.indexOf(Math.max(...counts));
            qs.push("{度数|どすう}がいちばん{多|おお}い{階級|かいきゅう}は、どの{階級|かいきゅう}ですか。");
            ans.push(classAns(from + i * w, from + (i + 1) * w, u));
            meta.top = i;
          } else if (a === "med") {
            const x = line[Math.floor((N + 1) / 2) - 1], y = line[Math.floor(N / 2)];
            if (x !== y) { meta.bad = true; break; }
            qs.push(`${MEDIAN}は、どの{階級|かいきゅう}に{入|はい}っていますか。`);
            ans.push(classAns(from + x * w, from + (x + 1) * w, u));
            meta.med = x;
          }
        }
        if (meta.bad) continue;
        const top = Math.max(...counts) + 2;
        const tb = freqTable(th, counts);
        return {
          key: `dsh:${th.id}:${counts.join(",")}`,
          softKey: th.id,
          text: `{下|した}の{表|ひょう}は、あるクラスの${th.title}を{度数分布表|どすうぶんぷひょう}に{整理|せいり}したものです。[[br]]${numberQs(qs).join("[[br]]")}`,
          figure: { type: "multi", items: [tb, histChart(th, null, top)] },
          answer: { display: ansJoin(ans), value: { counts }, figure: { type: "multi", items: [tb, histChart(th, counts, top)] } },
          workspace: qs.length > 1 ? { type: "lines", labels: qs.slice(1).map((_, i) => `(${i + 2})`) } : { type: "none" },
          meta
        };
      }
      throw new Error("ヒストグラムを かく 問題が 作れない");
    },
    verify(pr, p) {
      const m = pr.meta, th = thOf(m.theme), k = th.hist.k;
      const tb = pr.figure.items[0], c0 = tableCounts(tb);
      if (c0.join() !== m.counts.join()) return "表の 度数が ちがう";
      if (!p.Ns.includes(c0.reduce((a, b) => a + b, 0))) return "人数が はんいの そと";
      if (pr.figure.items[1].items.some((it) => it.bar !== undefined)) return "かきこみ用の 図に 柱が ある";
      const c1 = readBarsH(pr.answer.figure.items[1], k);
      if (c1.join() !== c0.join()) return `答えの ヒストグラムが 表と あわない ${c1}`;
      const max = Math.max(...c0);
      if (m.top !== undefined && (c0[m.top] !== max || c0.filter((x) => x === max).length !== 1)) return "いちばん多い 階級が ちがう";
      if (m.med !== undefined) {
        const N = m.N, line = c0.flatMap((c, i) => Array(c).fill(i));
        if (line[Math.floor((N + 1) / 2) - 1] !== m.med || line[Math.floor(N / 2)] !== m.med) return "中央値の 階級が ちがう";
      }
      return null;
    }
  };

  // 度数分布表を 読む
  const dsFreqRead = {
    id: "g6.dsFreqRead",
    grade: 6,
    instruction: null,
    defaults: { Ns: [20], asks: ["classOf", "top", "over"] },
    levels: {
      basic: { Ns: [20], asks: ["classOf", "top", "over"] },
      normal: { Ns: [20, 25], asks: ["classOf", "under", "pct", "top"] },
      challenge: { Ns: [25, 30, 40], asks: ["pct", "med", "rank", "between"] }
    },
    generate(rng, p) {
      for (let t = 0; t < 600; t++) {
        const th = rng.pick(HTHEMES()), N = rng.pick(p.Ns), d = makeHist(rng, th, N);
        if (!d) continue;
        const { counts } = d, { w, from, k } = th.hist, u = th.unit;
        const name = (i) => classAns(from + i * w, from + (i + 1) * w, u);
        const sum = (a, b) => counts.slice(a, b).reduce((x, y) => x + y, 0);
        const line = counts.flatMap((c, i) => Array(c).fill(i));
        const qs = [], ans = [], asks = [];
        let ok = true;
        for (const a of p.asks) {
          if (a === "classOf") {
            const i = rng.int(1, k - 1), v = from + i * w;
            qs.push(`${v}${u}の{人|ひと}は、どの{階級|かいきゅう}に{入|はい}りますか。`); ans.push(name(i)); asks.push({ a, v, i });
          } else if (a === "top") {
            const i = counts.indexOf(Math.max(...counts));
            qs.push("{度数|どすう}がいちばん{多|おお}い{階級|かいきゅう}は、どの{階級|かいきゅう}ですか。"); ans.push(name(i)); asks.push({ a, i });
          } else if (a === "over" || a === "under") {
            const i = rng.int(1, k - 1), v = from + i * w, n = a === "over" ? sum(i, k) : sum(0, i);
            qs.push(`${v}${u}{${a === "over" ? "以上|いじょう" : "未満|みまん"}}の{人|ひと}は{何人|なんにん}ですか。`); ans.push(`${n}{人|にん}`); asks.push({ a, i, n });
          } else if (a === "pct") {
            const opts = [];
            for (let i = 1; i < k; i++) { const n = sum(i, k); if (n * 100 % N === 0) opts.push(i); }
            if (!opts.length) { ok = false; break; }
            const i = rng.pick(opts), n = sum(i, k);
            qs.push(`${from + i * w}${u}{以上|いじょう}の{人|ひと}は、{全体|ぜんたい}の{何|なん}%ですか。`); ans.push(`${n * 100 / N}%`); asks.push({ a, i, n });
          } else if (a === "med") {
            const x = line[Math.floor((N + 1) / 2) - 1], y = line[Math.floor(N / 2)];
            if (x !== y) { ok = false; break; }
            qs.push(`${MEDIAN}は、どの{階級|かいきゅう}に{入|はい}っていますか。`); ans.push(name(x)); asks.push({ a, i: x });
          } else if (a === "rank") {
            const r = rng.int(3, Math.max(3, Math.floor(N / 3))), i = line[N - r];
            qs.push(`{記録|きろく}の{大|おお}きいほうから{数|かぞ}えて${r}{番目|ばんめ}の{人|ひと}は、どの{階級|かいきゅう}に{入|はい}っていますか。`); ans.push(name(i)); asks.push({ a, r, i });
          } else if (a === "between") {
            const i = rng.int(1, k - 3), j = i + 2, n = sum(i, j);
            qs.push(`${from + i * w}${u}{以上|いじょう}${from + j * w}${u}{未満|みまん}の{人|ひと}は{何人|なんにん}ですか。`); ans.push(`${n}{人|にん}`); asks.push({ a, i, j, n });
          }
        }
        if (!ok) continue;
        return {
          key: `dsf:${th.id}:${counts.join(",")}:${JSON.stringify(asks)}`,
          softKey: th.id,
          text: `{下|した}の{表|ひょう}は、あるクラスの${th.title}を{度数分布表|どすうぶんぷひょう}に{整理|せいり}したものです。[[br]]${numberQs(qs).join("[[br]]")}`,
          figure: freqTable(th, counts),
          answer: { display: ansJoin(ans), value: { counts } },
          workspace: linesWs(qs.length),
          meta: { theme: th.id, counts, N, asks }
        };
      }
      throw new Error("度数分布表を 読む 問題が 作れない");
    },
    verify(pr, p) {
      const m = pr.meta, th = thOf(m.theme), { w, from, k } = th.hist;
      const c = tableCounts(pr.figure), N = c.reduce((a, b) => a + b, 0);
      if (c.join() !== m.counts.join() || N !== m.N || !p.Ns.includes(N)) return "表の 度数が ちがう";
      const sum = (a, b) => c.slice(a, b).reduce((x, y) => x + y, 0), line = c.flatMap((x, i) => Array(x).fill(i));
      for (const q of m.asks) {
        if (q.a === "classOf" && Math.floor((q.v - from) / w) !== q.i) return "○の人の 階級が ちがう";
        if (q.a === "top" && (c[q.i] !== Math.max(...c) || c.filter((x) => x === c[q.i]).length !== 1)) return "いちばん多い 階級が ちがう";
        if (q.a === "over" && sum(q.i, k) !== q.n) return "以上の 人数が ちがう";
        if (q.a === "under" && sum(0, q.i) !== q.n) return "未満の 人数が ちがう";
        if (q.a === "pct" && (sum(q.i, k) !== q.n || q.n * 100 % N !== 0)) return "わりあいが ちがう";
        if (q.a === "med" && (line[Math.floor((N + 1) / 2) - 1] !== q.i || line[Math.floor(N / 2)] !== q.i)) return "中央値の 階級が ちがう";
        if (q.a === "rank" && line[N - q.r] !== q.i) return "○番目の 階級が ちがう";
        if (q.a === "between" && sum(q.i, q.j) !== q.n) return "あいだの 人数が ちがう";
      }
      return null;
    }
  };
