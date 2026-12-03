  // ===== かく・表に する =====
  const tableOf = (th, labels, values, total = false) => ({
    type: "table",
    head: [th.col, ...labels, ...total ? ["{合計|ごうけい}"] : []],
    rows: [[`${th.what === "{人数|にんずう}" ? "{人数|にんずう}" : "{数|かず}"}(${th.unit})`, ...values.map((x) => x === null ? "" : String(x)), ...total ? [values.every((x) => x !== null) ? String(values.reduce((s, x) => s + x, 0)) : ""] : []]]
  });
  // 表の じゅんばん(多い順の 題材は、ふつうの レベルから ばらばらに して「多い順に ならべて」と いう)
  function shuffledTable(rng, th, d, shuffle) {
    let order = d.labels.map((_, i) => i);
    if (shuffle && th.order === "size") order = [...rng.shuffle(order.slice(0, -1)), order.length - 1];
    if (shuffle && th.order === "size" && order.every((x, i) => x === i)) order = [1, 0, ...order.slice(2)];
    return { labels: order.map((i) => d.labels[i]), values: order.map((i) => d.values[i]) };
  }
  function verifyDraw(pr) {
    const ans = readBars(pr.answer.figure);
    const tb = pr.figure.items.find((it) => it.type === "table");
    const tv = tb.rows[0].slice(1).map(Number), tl = tb.head.slice(1);
    const al = pr.meta.labels;
    if (ans.length !== tv.length) return "ぼうの数が表と合わない";
    for (const [i, l] of tl.entries()) if (ans[al.indexOf(l)] !== tv[i]) return "答えのグラフが表と合わない";
    const blank = pr.figure.items.find((it) => it.type === "draw");
    if (blank.items.some((it) => it.bar !== void 0)) return "問題のグラフに ぼうがある";
    if (Math.max(...ans) > blank.meta.ticks * blank.meta.per - blank.meta.per) return "方眼に入らない";
    return null;
  }
  const bgDraw = {
    id: "g3.bgDraw",
    grade: 3,
    instruction: null,
    defaults: { themes: "all", pers: [1, 2], shuffle: false, side: 0 },
    levels: {
      basic: { pers: [1, 2], shuffle: false, side: 0 },
      normal: { pers: [1, 2, 5, 10], shuffle: true, side: 0.25 },
      challenge: { pers: [2, 5, 10, 20, 50], shuffle: true, side: 0.4 }
    },
    generate(rng, p) {
      for (let t = 0; t < 300; t++) {
        const th = rng.pick(pickThemes(p));
        const per = perOf(rng, th, p);
        if (!per) continue;
        const d = makeData(rng, th, per, { ticksMax: 14 });
        if (!d) continue;
        const side = rng.chance(p.side);
        const tb = shuffledTable(rng, th, d, p.shuffle);
        const sorting = p.shuffle && th.order === "size";
        // ならべかえる ときは 項目も 書かせる(項目の らんは からっぽ)
        const blank = chartOf(th, d, { series: [{ v: null }], horizontal: side, guides: true, itemsShown: !sorting });
        const note = sorting ? "{数|かず}の{多|おお}い{順|じゅん}にならべて(その{他|た}は{最後|さいご})、{項目|こうもく}も{書|か}きましょう。" : "";
        return {
          key: `bgd:${th.id}:${per}:${tb.labels.join("/")}:${tb.values.join(",")}:${side ? 1 : 0}`,
          softKey: th.id,
          text: `{下|した}の{表|ひょう}は、${th.title}を{調|しら}べたものです。${side ? "よこ{向|む}きの" : ""}ぼうグラフに{表|あらわ}しましょう。${note}`,
          figure: { type: "multi", items: [tableOf(th, tb.labels, tb.values), blank] },
          answer: { display: "{下|した}のグラフ", value: d.values, figure: chartOf(th, d, { horizontal: side }) },
          workspace: { type: "none" },
          meta: { theme: th.id, labels: d.labels, v: d.values, per }
        };
      }
      throw new Error("ぼうグラフをかく問題が作れない");
    },
    verify(pr, p) {
      if (!p.pers.includes(pr.meta.per)) return "目もりが範囲外";
      return verifyDraw(pr);
    }
  };
  const bgDrawScale = {
    id: "g3.bgDrawScale",
    grade: 3,
    instruction: null,
    defaults: { themes: "all", pers: [1, 2], shuffle: false },
    levels: {
      basic: { pers: [1, 2], shuffle: false },
      normal: { pers: [2, 5, 10], shuffle: true },
      challenge: { pers: [5, 10, 20, 50, 100], shuffle: true }
    },
    generate(rng, p) {
      for (let t = 0; t < 300; t++) {
        const th = rng.pick(pickThemes(p));
        const per = perOf(rng, th, p);
        if (!per) continue;
        const d = makeData(rng, th, per, { ticksMax: 14 });
        if (!d) continue;
        const tb = shuffledTable(rng, th, d, p.shuffle);
        const sorting = p.shuffle && th.order === "size";
        const blank = chartOf(th, d, { series: [{ v: null }], numbers: false, itemsShown: false, guides: true, titleBlank: true });
        return {
          key: `bgds:${th.id}:${per}:${tb.labels.join("/")}:${tb.values.join(",")}`,
          softKey: th.id,
          text: `{下|した}の{表|ひょう}は、${th.title}を{調|しら}べたものです。1{目|め}もりを${val(th, per)}にして、ぼうグラフに{表|あらわ}しましょう。{表題|ひょうだい}・{目|め}もりの{数|かず}・{単位|たんい}・{項目|こうもく}も{書|か}きましょう。${sorting ? "{項目|こうもく}は{数|かず}の{多|おお}い{順|じゅん}にならべます(その{他|た}は{最後|さいご})。" : ""}`,
          figure: { type: "multi", items: [tableOf(th, tb.labels, tb.values), blank] },
          answer: { display: "{下|した}のグラフ", value: d.values, figure: chartOf(th, d, { title: th.title }) },
          workspace: { type: "none" },
          meta: { theme: th.id, labels: d.labels, v: d.values, per }
        };
      }
      throw new Error("目もりを決めてかく問題が作れない");
    },
    verify(pr, p) {
      if (!p.pers.includes(pr.meta.per)) return "目もりが範囲外";
      const e = verifyDraw(pr);
      if (e) return e;
      const blank = pr.figure.items.find((it) => it.type === "draw");
      if (blank.items.some((it) => it.t === "text" && /^\d+$/.test(it.s))) return "目もりの数が書いてある";
      return null;
    }
  };
  // 1目もりを いくつに するか きめる
  const bgScale = {
    id: "g3.bgScale",
    grade: 3,
    instruction: null,
    defaults: { cands: [1, 2, 5, 10], squares: [10, 12, 15, 20] },
    levels: {
      basic: { cands: [1, 2, 5, 10], squares: [10, 15, 20] },
      normal: { cands: [1, 2, 5, 10, 20], squares: [10, 12, 15, 20] },
      challenge: { cands: [2, 5, 10, 20, 50, 100], squares: [10, 12, 15, 20, 25] }
    },
    generate(rng, p) {
      for (let t = 0; t < 400; t++) {
        const th = rng.pick(THEMES);
        const sq = rng.pick(p.squares);
        const want = rng.pick(p.cands.slice(1));
        const per0 = rng.pick(th.pers.filter((x) => x <= want)) || 1;
        // いちばん 多い 数が「want なら 入る、ひとつ 小さい 目もりでは 入らない」に なるように
        const smaller = p.cands.filter((c) => c < want).pop();
        const lo = smaller * sq + 1, hi = want * sq;
        const nItems = th.order === "natural" ? th.items.length : rng.int(4, 5);
        const labels = th.order === "natural" ? th.items.slice(0, nItems) : rng.shuffle(th.items).slice(0, nItems);
        const top = rng.int(Math.ceil(lo / per0), Math.floor(hi / per0)) * per0;
        if (top < lo || top > hi) continue;
        const values = labels.map((_, i) => i === 0 ? top : rng.int(Math.max(2, Math.ceil(top / 5 / per0)), Math.floor((top - 1) / per0)) * per0);
        if (new Set(values).size !== values.length) continue;
        // いちばん 多い ものが どこに あるかは ばらばら(曜日・月などは その じゅんばんの まま)
        let order = values.map((_, i) => i);
        if (th.order === "natural") {
          const at = rng.int(0, nItems - 1);
          [values[0], values[at]] = [values[at], values[0]];
        } else order = rng.shuffle(order);
        const tl = order.map((i) => labels[i]), tv = order.map((i) => values[i]);
        const ki = tv.indexOf(top), topName = nameOf(th, ki, tl);
        // (2) want で 何目もりぶんか(わり切れる ものを えらぶ)
        const ks = tv.map((x, i) => i).filter((i) => tv[i] % want === 0 && tv[i] / want >= 2);
        const k2 = ks.length ? rng.pick(ks) : -1;
        const qs = [`たての{目|め}もりが${sq}こあるグラフ{用紙|ようし}にかきます。いちばん{多|おお}い${topName}のぼうが{入|はい}るようにするには、1{目|め}もりを${th.q}にするとよいですか。（${p.cands.map((c) => val(th, c)).join("・")}の{中|なか}から、いちばん{小|ちい}さいものを{選|えら}びましょう。）`];
        const ans = [val(th, want)];
        if (k2 >= 0) {
          qs.push(`(1)のとき、${nameOf(th, k2, tl)}のぼうは{何目|なんめ}もりぶんの{長|なが}さになりますか。`);
          ans.push(`${tv[k2] / want}{目|め}もり`);
        }
        return {
          key: `bgsc:${th.id}:${sq}:${tl.join("/")}:${tv.join(",")}`,
          softKey: th.id,
          text: `{下|した}の{表|ひょう}は、${th.title}を{調|しら}べたものです。この{表|ひょう}をぼうグラフに{表|あらわ}します。[[br]]${numberQs(qs).join("[[br]]")}`,
          figure: tableOf(th, tl, tv),
          answer: { display: ans.map((a, i) => `(${i + 1}) ${a}`).join("　"), value: want },
          workspace: linesWs(qs.length),
          meta: { theme: th.id, sq, cands: p.cands, tv, k2 }
        };
      }
      throw new Error("1目もりを決める問題が作れない");
    },
    verify(pr, p) {
      const { sq, cands, tv, k2 } = pr.meta, top = Math.max(...tv);
      const best = cands.find((c) => c * sq >= top);
      if (best !== pr.answer.value) return "えらぶ目もりが違う";
      const prev = cands[cands.indexOf(best) - 1];
      if (!prev) return "いちばん小さい目もりで入ってしまう";
      if (k2 >= 0 && tv[k2] % best) return "目もりぶんが わり切れない";
      return null;
    }
  };

  // ===== 2つの グラフ・ならべた ぼう =====
  const PAIR = [
    { names: ["1{組|くみ}", "2{組|くみ}"], themes: ["fruit", "sport", "animal", "lunch"] },
    { names: ["{男子|だんし}", "{女子|じょし}"], themes: ["sport", "animal", "lunch", "fruit"] },
    { names: ["{先週|せんしゅう}", "{今週|こんしゅう}"], themes: ["library"] }
  ];
  function pairData(rng, p, per0) {
    for (let t = 0; t < 300; t++) {
      const pr = rng.pick(PAIR), th = themeOf(rng.pick(pr.themes));
      const n = th.order === "natural" ? th.items.length : 4;
      const labels = th.order === "natural" ? th.items.slice(0, n) : rng.shuffle(th.items).slice(0, n);
      const unit = per0 || 1;
      const hi = Math.floor(14 * unit / unit);
      const A = labels.map(() => rng.int(2, hi) * unit), B = labels.map(() => rng.int(2, hi) * unit);
      if (A.every((x, i) => x === B[i])) continue;
      return { pr, th, labels, A, B };
    }
    return null;
  }
  // 2つの 図を よこに ならべる
  function sideBySide(a, b, gap = 8) {
    const dx = a.w + gap;
    const sh = (it) => {
      const o = { ...it };
      if ("x" in o) o.x += dx;
      if ("x1" in o) { o.x1 += dx; o.x2 += dx; }
      if (o.pts) o.pts = o.pts.map(([x, y]) => [x + dx, y]);
      if (o.bar !== void 0) o.sid = 1;
      return o;
    };
    return { type: "draw", w: dx + b.w, h: Math.max(a.h, b.h), items: [...a.items, ...b.items.map(sh)], meta: { a: a.meta, b: { ...b.meta, x0: b.meta.x0 + dx } } };
  }
  function readSide(fig, sid) {
    const m = sid ? fig.meta.b : fig.meta.a, out = [];
    for (const it of fig.items) if (it.t === "poly" && it.bar !== void 0 && (it.sid || 0) === sid) out[it.bar] = Math.round((m.yBase - it.pts[1][1]) / m.tick * 2) / 2 * m.per;
    return out;
  }
  const bgTwo = {
    id: "g3.bgTwo",
    grade: 3,
    instruction: null,
    defaults: { pers: [[1, 2]], n: 3 },
    levels: {
      basic: { pers: [[1, 2], [2, 1]], n: 3 },
      normal: { pers: [[1, 2], [2, 1], [2, 5], [5, 2]], n: 3 },
      challenge: { pers: [[1, 2], [2, 5], [5, 2], [5, 10], [10, 5]], n: 4 }
    },
    generate(rng, p) {
      for (let t = 0; t < 400; t++) {
        const [pa, pb] = rng.pick(p.pers);
        const d = pairData(rng, p, 1);
        if (!d) continue;
        const { pr, th, labels } = d;
        // それぞれの 目もりに のる 数に する
        const A = labels.map(() => rng.int(2, 9) * pa), B = labels.map(() => rng.int(2, 9) * pb);
        // 目もりの 数は どちらも 10(ぼうの 長さは くらべられる。数の 書きかたは 1目もりに あわせる)
        const ta = 10, tb = 10;
        // ぼうの 長さだけ 見ると まちがえる 項目が ある(目もりの ちがいに 気づく)
        const trap = labels.map((_, i) => i).filter((i) => (A[i] / pa - B[i] / pb) * (A[i] - B[i]) < 0);
        if (!trap.length) continue;
        const nmA = pr.names[0], nmB = pr.names[1];
        const ca = barChart({ labels, series: [{ v: A }], per: pa, ticks: ta, every: EVERY[pa] || 5, unit: th.unit, title: nmA, maxW: 72, colMax: 14, tick: 7 });
        const cb = barChart({ labels, series: [{ v: B }], per: pb, ticks: tb, every: EVERY[pb] || 5, unit: th.unit, title: nmB, maxW: 72, colMax: 14, tick: 7 });
        const fig = sideBySide(ca, cb, 10);
        const k = rng.pick(trap), k2 = rng.pick(labels.map((_, i) => i).filter((i) => i !== k && A[i] !== B[i]));
        const nm = (i) => nameOf(th, i, labels);
        const all = [
          { q: `${nmA}と${nmB}のグラフの1{目|め}もりは、それぞれ${th.q}ですか。`, a: `${nmA}${val(th, pa)}、${nmB}${val(th, pb)}` },
          { q: `${nm(k)}は、${nmA}と${nmB}のどちらが${th.q}{多|おお}いですか。`, a: `${A[k] > B[k] ? nmA : nmB}が${val(th, Math.abs(A[k] - B[k]))}` },
          { q: `${nmA}の${nm(k2)}は${th.q}ですか。`, a: val(th, A[k2]) },
          { q: `${nmB}の${nm(k2)}は${th.q}ですか。`, a: val(th, B[k2]) }
        ].slice(0, p.n);
        return {
          key: `bg2:${th.id}:${pa},${pb}:${labels.join("/")}:${A.join(",")}:${B.join(",")}`,
          softKey: th.id,
          text: `{下|した}の2つのぼうグラフは、${nmA}と${nmB}の${th.short}を{調|しら}べたものです。{目|め}もりに{気|き}をつけて{答|こた}えましょう。[[br]]${numberQs(all.map((x) => x.q)).join("[[br]]")}`,
          figure: fig,
          answer: { display: all.map((x, i) => `(${i + 1}) ${x.a}`).join("　"), value: { A, B, pa, pb } },
          workspace: linesWs(all.length),
          meta: { theme: th.id, labels, A, B, pa, pb, k, k2, names: pr.names }
        };
      }
      throw new Error("2つのぼうグラフの問題が作れない");
    },
    verify(pr) {
      const { A, B, pa, pb, k } = pr.meta;
      if (readSide(pr.figure, 0).join() !== A.join() || readSide(pr.figure, 1).join() !== B.join()) return "図のぼうと値が合わない";
      if (pa === pb) return "目もりが同じ";
      if (!((A[k] / pa - B[k] / pb) * (A[k] - B[k]) < 0)) return "目もりに気をつける問題になっていない";
      if (A.some((x) => x % pa) || B.some((x) => x % pb)) return "ぼうが目もりに合わない";
      return null;
    }
  };
  // ならべた ぼうグラフ(2つの 組を 1つの グラフに)
  const bgGroup = {
    id: "g3.bgGroup",
    grade: 3,
    instruction: null,
    defaults: { pers: [1], pool: ["value", "cmp", "sum"], n: 3 },
    levels: {
      basic: { pers: [1], pool: ["value", "cmp", "sum"], n: 3 },
      normal: { pers: [1, 2], pool: ["value", "cmp", "sum", "gap"], n: 3 },
      challenge: { pers: [2, 5], pool: ["value", "cmp", "sum", "gap", "maxSum"], n: 4 }
    },
    generate(rng, p) {
      for (let t = 0; t < 400; t++) {
        const per = rng.pick(p.pers);
        const pr = rng.pick(PAIR), th = themeOf(rng.pick(pr.themes));
        const n = th.order === "natural" ? th.items.length : 4;
        const labels = th.order === "natural" ? th.items.slice(0, n) : rng.shuffle(th.items).slice(0, n);
        const A = labels.map(() => rng.int(2, 12) * per), B = labels.map(() => rng.int(2, 12) * per);
        const nm = (i) => nameOf(th, i, labels), [nA, nB] = pr.names;
        const gaps = A.map((a, i) => Math.abs(a - B[i])), sums = A.map((a, i) => a + B[i]);
        const can = {
          value: () => {
            const k = rng.int(0, n - 1), s = rng.int(0, 1);
            return { q: `${[nA, nB][s]}で${nm(k)}は${th.q}ですか。`, a: val(th, [A, B][s][k]), m: { kind: "value", k, s } };
          },
          cmp: () => {
            const ks = labels.map((_, i) => i).filter((i) => A[i] !== B[i]);
            if (!ks.length) return null;
            const k = rng.pick(ks);
            return { q: `${nm(k)}は、${nA}と${nB}のどちらが{多|おお}いですか。`, a: A[k] > B[k] ? nA : nB, m: { kind: "cmp", k } };
          },
          sum: () => {
            const k = rng.int(0, n - 1);
            return { q: `${nm(k)}は、${nA}と${nB}をあわせると${th.q}ですか。`, a: val(th, sums[k]), m: { kind: "sum", k } };
          },
          gap: () => {
            const mx = Math.max(...gaps), k = uniqueIdx(gaps, mx);
            if (k < 0 || !mx) return null;
            return { q: `${nA}と${nB}のちがいがいちばん{大|おお}きいのはどれですか。また、${th.q}ちがいますか。`, a: `${nm(k)}で${val(th, mx)}`, m: { kind: "gap", k } };
          },
          maxSum: () => {
            const mx = Math.max(...sums), k = uniqueIdx(sums, mx);
            if (k < 0) return null;
            return { q: `${nA}と${nB}をあわせて、いちばん{多|おお}いのはどれですか。`, a: nm(k), m: { kind: "maxSum", k } };
          }
        };
        const asks = [];
        for (const k of ["value", ...rng.shuffle(p.pool.filter((x) => x !== "value"))]) {
          if (asks.length >= p.n) break;
          const a = can[k]();
          if (a && !asks.some((x) => x.q === a.q)) asks.push(a);
        }
        if (asks.length < p.n) continue;
        const ticks = Math.ceil((Math.max(...A, ...B) / per + 1) / 5) * 5;
        const fig = barChart({ labels, series: [{ v: A, name: nA, fill: "gray" }, { v: B, name: nB, fill: "white" }], per, ticks, every: 5, unit: th.unit, legend: true });
        return {
          key: `bgg:${th.id}:${per}:${labels.join("/")}:${A.join(",")}:${B.join(",")}:${asks.map((a) => JSON.stringify(a.m)).join("|")}`,
          softKey: th.id,
          text: `{下|した}のぼうグラフは、${nA}と${nB}の${th.short}を、1つのグラフにならべて{表|あらわ}したものです。[[br]]${numberQs(asks.map((a) => a.q)).join("[[br]]")}`,
          figure: fig,
          answer: { display: asks.map((a, i) => `(${i + 1}) ${a.a}`).join("　"), value: { A, B } },
          workspace: linesWs(asks.length),
          side: true,
          meta: { theme: th.id, labels, A, B, per, names: pr.names, asks: asks.map((a) => a.m) }
        };
      }
      throw new Error("ならべたぼうグラフの問題が作れない");
    },
    verify(pr) {
      const { A, B, labels, names, asks } = pr.meta, th = themeOf(pr.meta.theme);
      if (readBars(pr.figure, 0).join() !== A.join() || readBars(pr.figure, 1).join() !== B.join()) return "図のぼうと値が合わない";
      const nm = (i) => nameOf(th, i, labels), parts = pr.answer.display.split("　").map((s) => s.replace(/^\(\d+\) /, ""));
      for (const [i, m] of asks.entries()) {
        const want = m.kind === "value" ? val(th, [A, B][m.s][m.k]) : m.kind === "cmp" ? (A[m.k] > B[m.k] ? names[0] : names[1]) : m.kind === "sum" ? val(th, A[m.k] + B[m.k]) : m.kind === "gap" ? `${nm(m.k)}で${val(th, Math.abs(A[m.k] - B[m.k]))}` : nm(m.k);
        if (parts[i] !== want) return `答えが合わない(${m.kind})`;
      }
      if (!pr.figure.items.some((it) => it.t === "text" && it.s === names[1])) return "はんれいがない";
      return null;
    }
  };
  // ぼうグラフを 読んで 表に する
  const bgToTable = {
    id: "g3.bgToTable",
    grade: 3,
    instruction: null,
    defaults: { themes: "all", pers: [1, 2], total: false },
    levels: {
      basic: { pers: [1, 2], total: false },
      normal: { pers: [2, 5, 10], total: true },
      challenge: { pers: [5, 10, 20, 50, 100], total: true }
    },
    generate(rng, p) {
      for (let t = 0; t < 300; t++) {
        const th = rng.pick(pickThemes(p));
        const per = perOf(rng, th, p);
        if (!per) continue;
        const d = makeData(rng, th, per, { ticksMax: 16 });
        if (!d) continue;
        const blankT = tableOf(th, d.labels, d.values.map(() => null), p.total);
        const ansT = tableOf(th, d.labels, d.values, p.total);
        return {
          key: `bgt:${th.id}:${per}:${d.labels.join("/")}:${d.values.join(",")}`,
          softKey: th.id,
          text: `{下|した}のぼうグラフは、${th.title}を{調|しら}べたものです。グラフを{読|よ}んで、{表|ひょう}に{数|かず}を{書|か}きましょう。${p.total ? "{合計|ごうけい}も{書|か}きましょう。" : ""}`,
          figure: { type: "multi", items: [chartOf(th, d), blankT] },
          answer: { display: "{下|した}の{表|ひょう}", value: d.values, figure: { type: "multi", items: [chartOf(th, d), ansT] } },
          workspace: { type: "none" },
          meta: { theme: th.id, labels: d.labels, v: d.values, per }
        };
      }
      throw new Error("グラフから表にする問題が作れない");
    },
    verify(pr) {
      const fig = pr.figure.items.find((it) => it.type === "draw"), v = readBars(fig);
      const row = pr.answer.figure.items.find((it) => it.type === "table").rows[0].slice(1, 1 + v.length).map(Number);
      if (v.join() !== row.join() || v.join() !== pr.meta.v.join()) return "表とグラフが合わない";
      const blank = pr.figure.items.find((it) => it.type === "table");
      if (blank.rows[0].slice(1).some((x) => x !== "")) return "問題の表に数が書いてある";
      return null;
    }
  };

  return [bgRead, bgAxis, bgCompare, bgSide, bgDraw, bgDrawScale, bgScale, bgTwo, bgGroup, bgToTable];
})();
