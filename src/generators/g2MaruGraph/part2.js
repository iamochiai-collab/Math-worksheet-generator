  // ===== 生成器 =====
  const mgRead = {
    id: "g2.mgRead",
    grade: 2,
    instruction: null,
    defaults: { must: ["value"], pool: ["max", "min"], n: 3 },
    levels: {
      basic: { must: ["value"], pool: ["max", "min"], n: 3 },
      normal: { must: ["value"], pool: ["max", "min", "diff", "which"], n: 3 },
      challenge: { must: ["value"], pool: ["max", "min", "diff", "which", "total", "more"], n: 4 }
    },
    generate(rng, p) { return askProblem(rng, p, "mgr", false); },
    verify(pr) { return verifyAsks(pr); }
  };
  const mgCompare = {
    id: "g2.mgCompare",
    grade: 2,
    instruction: null,
    defaults: { must: ["diff"], pool: ["diff", "sum2", "range"], n: 3 },
    levels: {
      basic: { must: ["diff"], pool: ["diff", "sum2"], n: 3 },
      normal: { must: ["diff"], pool: ["diff", "sum2", "range", "order"], n: 3 },
      challenge: { must: ["diff"], pool: ["range", "order", "total", "same", "more"], n: 4, allowSame: true }
    },
    generate(rng, p) { return askProblem(rng, p, "mgc", false); },
    verify(pr) { return verifyAsks(pr); }
  };
  const mgSide = {
    id: "g2.mgSide",
    grade: 2,
    instruction: null,
    defaults: { must: ["value"], pool: ["max", "min", "diff"], n: 3 },
    levels: {
      basic: { must: ["value"], pool: ["max", "min"], n: 3 },
      normal: { must: ["value"], pool: ["max", "min", "diff", "which"], n: 3 },
      challenge: { must: ["value"], pool: ["diff", "which", "total", "range", "order"], n: 4 }
    },
    generate(rng, p) { return askProblem(rng, p, "mgs", true); },
    verify(pr) {
      if (!pr.figure.meta.horizontal) return "よこ向きでない";
      return verifyAsks(pr);
    }
  };
  // 表を 見て ○の グラフに かく(★3 は 多い じゅんに ならべて 名前も かく)
  const mgDraw = {
    id: "g2.mgDraw",
    grade: 2,
    instruction: null,
    defaults: { sort: false, side: 0 },
    levels: {
      basic: { sort: false, side: 0 },
      normal: { sort: false, side: 0.3 },
      challenge: { sort: true, side: 0 }
    },
    generate(rng, p) {
      for (let t = 0; t < 300; t++) {
        const th = rng.pick(THEMES.filter((x) => !p.sort || x.order !== "natural"));
        const d = makeData(rng, th, { distinct: p.sort });
        if (!d) continue;
        const side = rng.chance(p.side);
        let al = d.labels, av = d.values;
        if (p.sort) {
          const o = av.map((_, i) => i).sort((a, b) => av[b] - av[a]);
          if (o.every((x, i) => x === i)) continue;
          al = o.map((i) => d.labels[i]); av = o.map((i) => d.values[i]);
        }
        const blank = maruChart({ labels: al, values: null, horizontal: side, itemsShown: !p.sort });
        return {
          key: `mgd:${th.id}:${d.labels.join("/")}:${d.values.join(",")}:${side ? 1 : 0}`,
          softKey: th.id,
          text: `{下|した}の{表|ひょう}は、${th.title}を{調|しら}べたものです。○を{使|つか}って、グラフに{表|あらわ}しましょう。${p.sort ? "{数|かず}の{多|おお}いじゅんにならべて、{下|した}の{点線|てんせん}のわくに{名前|なまえ}も{書|か}きましょう。" : side ? "○は{左|ひだり}からかきます。" : "○は{下|した}からかきます。"}`,
          figure: { type: "multi", items: [tableOf(th, d.labels, d.values), blank] },
          answer: { display: "{下|した}のグラフ", value: av, figure: maruChart({ labels: al, values: av, horizontal: side, ...p.sort ? { labelColor: "#d7263d" } : {} }) },
          workspace: { type: "none" },
          meta: { theme: th.id, labels: d.labels, v: d.values, al, av }
        };
      }
      throw new Error("○のグラフをかく問題が作れない");
    },
    verify(pr) {
      const { labels, v, al, av } = pr.meta;
      const got = countMaru(pr.answer.figure, al.length);
      if (got.join() !== av.join()) return "答えのグラフの○の数が違う";
      for (const [i, l] of al.entries()) if (v[labels.indexOf(l)] !== av[i]) return "表とグラフが合わない";
      const blank = pr.figure.items.find((it) => it.type === "draw");
      if (blank.items.some((it) => it.t === "circle")) return "問題のグラフに○がある";
      if (Math.max(...v) > ROWS) return "マスに入らない";
      return null;
    }
  };
  const mgToTable = {
    id: "g2.mgToTable",
    grade: 2,
    instruction: null,
    defaults: { total: false },
    levels: {
      basic: { total: false },
      normal: { total: false },
      challenge: { total: true }
    },
    generate(rng, p) {
      for (let t = 0; t < 300; t++) {
        const th = rng.pick(THEMES);
        const d = makeData(rng, th, {});
        if (!d) continue;
        const fig = maruChart({ labels: d.labels, values: d.values });
        const qs = [`グラフを{見|み}て、{表|ひょう}に{数|かず}を{書|か}きましょう。`];
        const ans = ["{下|した}の{表|ひょう}"];
        if (p.total) { qs.push(`{全部|ぜんぶ}で${th.q}ですか。`); ans.push(val(th, d.values.reduce((s, x) => s + x, 0))); }
        return {
          key: `mgt:${th.id}:${d.labels.join("/")}:${d.values.join(",")}`,
          softKey: th.id,
          text: `{下|した}のグラフは、${th.title}を{調|しら}べたものです。[[br]]${numberQs(qs).join("[[br]]")}`,
          figure: { type: "multi", items: [fig, tableOf(th, d.labels, d.values.map(() => null))] },
          answer: { display: ans.map((a, i) => `(${i + 1}) ${a}`).join("　"), value: d.values, figure: { type: "multi", items: [fig, tableOf(th, d.labels, d.values)] } },
          workspace: p.total ? { type: "lines", labels: ["(2)"] } : { type: "none" },
          meta: { theme: th.id, labels: d.labels, v: d.values }
        };
      }
      throw new Error("グラフから表の問題が作れない");
    },
    verify(pr) {
      const fig = pr.figure.items.find((it) => it.type === "draw"), v = countMaru(fig, pr.meta.labels.length);
      const row = pr.answer.figure.items.find((it) => it.type === "table").rows[0].slice(1).map(Number);
      if (v.join() !== row.join() || v.join() !== pr.meta.v.join()) return "表とグラフが合わない";
      if (pr.figure.items.find((it) => it.type === "table").rows[0].slice(1).some((x) => x !== "")) return "問題の表に数が書いてある";
      return null;
    }
  };
  // 2つの ○の グラフ(1組と 2組)を くらべる
  const mgTwo = {
    id: "g2.mgTwo",
    grade: 2,
    instruction: null,
    defaults: { n: 3, pool: ["cmp", "value", "both"] },
    levels: {
      basic: { n: 3, pool: ["cmp", "value", "both"] },
      normal: { n: 3, pool: ["cmp", "value", "both", "diff"] },
      challenge: { n: 4, pool: ["cmp", "both", "diff", "totalCmp", "bothMax"] }
    },
    generate(rng, p) {
      const PAIRS = [["1{組|くみ}", "2{組|くみ}"], ["{男|おとこ}の{子|こ}", "{女|おんな}の{子|こ}"]];
      for (let t = 0; t < 400; t++) {
        const th = rng.pick(THEMES.filter((x) => x.order !== "natural" && x.unit === "{人|にん}"));
        const [nA, nB] = rng.pick(PAIRS);
        const k = 4;
        const labels = rng.shuffle(th.items).slice(0, k);
        const A = labels.map(() => rng.int(1, 9)), B = labels.map(() => rng.int(1, 9));
        if (A.every((x, i) => x === B[i])) continue;
        const nm = (i) => labels[i], idx = labels.map((_, i) => i);
        const can = {
          cmp: () => { const ks = idx.filter((i) => A[i] !== B[i]); if (!ks.length) return null; const i = rng.pick(ks); return { q: `${nm(i)}は、${nA}と${nB}のどちらが{多|おお}いですか。`, a: A[i] > B[i] ? nA : nB, m: { kind: "cmp", i } }; },
          value: () => { const i = rng.pick(idx), s = rng.int(0, 1); return { q: `${[nA, nB][s]}で、${nm(i)}がすきな{人|ひと}は{何人|なんにん}ですか。`, a: val(th, [A, B][s][i]), m: { kind: "value", i, s } }; },
          both: () => { const i = rng.pick(idx); return { q: `${nm(i)}がすきな{人|ひと}は、${nA}と${nB}をあわせると{何人|なんにん}ですか。`, a: val(th, A[i] + B[i]), m: { kind: "both", i } }; },
          diff: () => { const ks = idx.filter((i) => A[i] !== B[i]); if (!ks.length) return null; const i = rng.pick(ks); return { q: `${nm(i)}がすきな{人|ひと}は、${A[i] > B[i] ? nA : nB}のほうが{何人|なんにん}{多|おお}いですか。`, a: val(th, Math.abs(A[i] - B[i])), m: { kind: "diff", i } }; },
          totalCmp: () => { const sa = A.reduce((s, x) => s + x, 0), sb = B.reduce((s, x) => s + x, 0); if (sa === sb) return null; return { q: `{調|しら}べた{人|ひと}は、${nA}と${nB}のどちらが{何人|なんにん}{多|おお}いですか。`, a: `${sa > sb ? nA : nB}が${val(th, Math.abs(sa - sb))}`, m: { kind: "totalCmp" } }; },
          bothMax: () => { const s = A.map((x, i) => x + B[i]), mx = Math.max(...s); if (s.filter((x) => x === mx).length !== 1) return null; return { q: `${nA}と${nB}をあわせて、いちばん{多|おお}いのはどれですか。`, a: nm(s.indexOf(mx)), m: { kind: "bothMax" } }; }
        };
        const asks = [];
        for (const kk of rng.shuffle(p.pool)) {
          if (asks.length >= p.n) break;
          const a = can[kk]();
          if (a && !asks.some((x) => x.q === a.q)) asks.push(a);
        }
        if (asks.length < p.n) continue;
        const ca = maruChart({ labels, values: A, title: nA, cw: 13, ch: 6 });
        const cb = maruChart({ labels, values: B, title: nB, cw: 13, ch: 6, sid: 1 });
        const dx = ca.w + 8;
        const sh = (it) => ({ ...it, ...("x" in it ? { x: it.x + dx } : {}), ...("cx" in it ? { cx: it.cx + dx } : {}), ...("x1" in it ? { x1: it.x1 + dx, x2: it.x2 + dx } : {}), ...(it.pts ? { pts: it.pts.map(([x, y]) => [x + dx, y]) } : {}) });
        const fig = { type: "draw", w: dx + cb.w, h: Math.max(ca.h, cb.h), items: [...ca.items, ...cb.items.map(sh)] };
        return {
          key: `mg2:${th.id}:${labels.join("/")}:${A.join(",")}:${B.join(",")}:${asks.map((a) => JSON.stringify(a.m)).join("|")}`,
          softKey: th.id,
          text: `{下|した}のグラフは、${nA}と${nB}の${th.title}を{調|しら}べたものです。[[br]]${numberQs(asks.map((a) => a.q)).join("[[br]]")}`,
          figure: fig,
          answer: { display: asks.map((a, i) => `(${i + 1}) ${a.a}`).join("　"), value: { A, B } },
          workspace: linesWs(asks.length),
          meta: { theme: th.id, labels, A, B, names: [nA, nB], asks: asks.map((a) => a.m) }
        };
      }
      throw new Error("2つのグラフの問題が作れない");
    },
    verify(pr) {
      const { labels, A, B, names, asks } = pr.meta, th = themeOf(pr.meta.theme);
      if (countMaru(pr.figure, labels.length, 0).join() !== A.join() || countMaru(pr.figure, labels.length, 1).join() !== B.join()) return "○の数が合わない";
      const parts = pr.answer.display.split("　").map((s) => s.replace(/^\(\d+\) /, ""));
      const sa = A.reduce((s, x) => s + x, 0), sb = B.reduce((s, x) => s + x, 0), S = A.map((x, i) => x + B[i]);
      for (const [j, m] of asks.entries()) {
        const want = m.kind === "cmp" ? (A[m.i] > B[m.i] ? names[0] : names[1]) : m.kind === "value" ? val(th, [A, B][m.s][m.i]) : m.kind === "both" ? val(th, A[m.i] + B[m.i]) : m.kind === "diff" ? val(th, Math.abs(A[m.i] - B[m.i])) : m.kind === "totalCmp" ? `${sa > sb ? names[0] : names[1]}が${val(th, Math.abs(sa - sb))}` : labels[S.indexOf(Math.max(...S))];
        if (parts[j] !== want) return `答えが合わない(${m.kind})`;
      }
      return null;
    }
  };
  // えを かぞえて、表と ○の グラフに(ばらばらの え)
  const KINDS = ["apple", "mikan", "strawberry", "star", "balloon", "acorn", "candy"];
  const mgPicCount = {
    id: "g2.mgPicCount",
    grade: 2,
    instruction: null,
    defaults: { k: 4, max: 7 },
    levels: {
      basic: { k: 3, max: 6 },
      normal: { k: 4, max: 8 },
      challenge: { k: 5, max: 9 }
    },
    generate(rng, p) {
      for (let t = 0; t < 300; t++) {
        const kinds = rng.shuffle(KINDS).slice(0, p.k);
        const counts = kinds.map(() => rng.int(2, p.max));
        const mx = Math.max(...counts);
        if (counts.filter((c) => c === mx).length !== 1) continue;
        const names = kinds.map((k) => ICONS[k].name);
        const P = 12, COLS = 9, total = counts.reduce((a, b) => a + b, 0), ROWS2 = Math.ceil(total / COLS) + 1;
        const slots = [];
        for (let r = 0; r < ROWS2; r++) for (let c = 0; c < COLS; c++) slots.push([3 + P / 2 + c * P + (r % 2) * (P / 2), 3 + P / 2 + r * P]);
        const all = kinds.flatMap((k, i) => Array(counts[i]).fill(k));
        const pos = rng.shuffle(slots).slice(0, all.length), order = rng.shuffle(all);
        const fw = COLS * P + P / 2 + 5;
        const pic = [{ t: "path", d: `M1 1 H${fw} V${ROWS2 * P + 5} H1 Z`, w: 0.35, lead: true }];
        order.forEach((k, i) => pic.push(...icon(k, pos[i][0], pos[i][1], 9.5)));
        const th = { col: "しゅるい", unit: "こ" };
        const qs = ["しゅるいごとに{数|かず}をかぞえて、{表|ひょう}に{書|か}きましょう。", "○を{使|つか}って、グラフに{表|あらわ}しましょう。", "いちばん{多|おお}いのはどれですか。"];
        return {
          key: `mgp:${kinds.join(",")}:${order.join(",")}`,
          softKey: kinds[0],
          text: `{下|した}のえを{見|み}て{答|こた}えましょう。[[br]]${numberQs(qs).join("[[br]]")}`,
          figure: { type: "multi", items: [{ type: "draw", w: fw + 2, h: ROWS2 * P + 7, items: pic }, tableOf(th, names, counts.map(() => null)), maruChart({ labels: names, values: null, rows: Math.max(8, p.max), ch: 5.6 })] },
          answer: { display: `(1)(2) {下|した}の{表|ひょう}とグラフ　(3) ${names[counts.indexOf(mx)]}`, value: counts, figure: { type: "multi", items: [tableOf(th, names, counts), maruChart({ labels: names, values: counts, rows: Math.max(8, p.max), ch: 5.6 })] } },
          workspace: { type: "lines", labels: ["(3)"] },
          meta: { kinds, order, counts }
        };
      }
      throw new Error("えをかぞえる問題が作れない");
    },
    verify(pr) {
      const { kinds, order, counts } = pr.meta;
      const re = kinds.map((k) => order.filter((o) => o === k).length);
      if (re.join() !== counts.join()) return "数が合わない";
      const g = pr.answer.figure.items.find((it) => it.type === "draw");
      if (countMaru(g, kinds.length).join() !== counts.join()) return "答えのグラフが合わない";
      const mx = Math.max(...re);
      if (re.filter((c) => c === mx).length !== 1 || !pr.answer.display.endsWith(ICONS[kinds[re.indexOf(mx)]].name)) return "いちばん多いが違う";
      return null;
    }
  };

  return [mgRead, mgCompare, mgSide, mgDraw, mgToTable, mgTwo, mgPicCount];
})();
