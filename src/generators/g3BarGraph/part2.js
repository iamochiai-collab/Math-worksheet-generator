  // ===== 問い(1つの ぼうグラフについて) =====
  // m(問いの しるし)から 答えを 作る。生成と 検算で おなじ 関数を つかう
  const yName = (th) => /\{数\|かず\}$|\{人数\|にんずう\}$/.test(th.what) ? th.what : `${th.what}の{数|かず}`;
  function answerOf(m, th, labels, v) {
    const nm = (i) => nameOf(th, i, labels);
    const idx = labels.map((_, i) => i).filter((i) => labels[i] !== OTHER), nv = idx.map((i) => v[i]);
    switch (m.kind) {
      case "per": return val(th, m.per);
      case "value": case "offValue": return val(th, v[m.k]);
      case "max": case "min": {
        const x = m.kind === "max" ? Math.max(...nv) : Math.min(...nv);
        if (nv.filter((y) => y === x).length !== 1) return "×";
        const i = idx[nv.indexOf(x)];
        return `${nm(i)}で${val(th, x)}`;
      }
      case "diff": return v[m.a] > v[m.b] ? val(th, v[m.a] - v[m.b]) : "×";
      case "which": return v.filter((y) => y === m.x).length === 1 ? nm(v.indexOf(m.x)) : "×";
      case "range": return val(th, Math.max(...nv) - Math.min(...nv));
      case "total": return val(th, v.reduce((s, x) => s + x, 0));
      case "order": return [...idx].sort((a, b) => v[b] - v[a]).slice(0, 3).map(nm).join("、");
      case "times": return v[m.a] % v[m.b] === 0 ? `${v[m.a] / v[m.b]}{倍|ばい}` : "×";
      case "yWhat": return m.side ? th.col : yName(th);
      case "xWhat": return m.side ? yName(th) : th.col;
      case "otherWhat": return "{数|かず}の{少|すく}ないものを まとめたもの";
    }
    return "×";
  }
  function askOf(kind, th, d, rng, side) {
    const v = d.values, labels = d.labels, nm = (i) => nameOf(th, i, labels), ids = named(d), nv = ids.map((i) => v[i]);
    const tate = side ? "よこ" : "たて", yoko = side ? "たて" : "よこ";
    const whatQ = th.col === "{曜日|ようび}" ? "{何曜日|なんようび}" : th.col === "{月|つき}" ? "{何月|なんがつ}" : th.col === "{学年|がくねん}" ? "{何年|なんねん}" : th.col === "{組|くみ}" ? "{何組|なんくみ}" : "どれ";
    let q, m;
    switch (kind) {
      case "per":
        q = `1{目|め}もりは${th.q}を{表|あらわ}していますか。`;
        m = { kind, per: d.per };
        break;
      case "value": {
        const k = rng.pick(v.map((_, i) => i));
        q = `${nm(k)}は${th.q}ですか。`;
        m = { kind, k };
        break;
      }
      case "offValue": {
        const ks = v.map((_, i) => i).filter((i) => v[i] % (d.per * d.every) !== 0);
        if (!ks.length || d.per === 1 && d.every === 5 && !ks.some((i) => v[i] > 10)) return null;
        const k = rng.pick(ks);
        q = `${nm(k)}は${th.q}ですか。`;
        m = { kind: "offValue", k };
        break;
      }
      case "max": case "min": {
        const x = kind === "max" ? Math.max(...nv) : Math.min(...nv);
        if (nv.filter((y) => y === x).length !== 1) return null;
        const other = kind === "min" && labels.includes(OTHER) ? "(その{他|た}は のぞく)" : "";
        q = `${th.what}がいちばん${kind === "max" ? "{多|おお}い" : "{少|すく}ない"}のは${other}${whatQ}ですか。また、それは${th.q}ですか。`;
        m = { kind };
        break;
      }
      case "diff": {
        if (ids.length < 2) return null;
        const [a, b] = rng.shuffle(ids).slice(0, 2).sort((x, y) => v[y] - v[x]);
        if (v[a] === v[b]) return null;
        q = `${nm(a)}は${nm(b)}より${th.q}{多|おお}いですか。`;
        m = { kind, a, b };
        break;
      }
      case "which": {
        const ks = ids.filter((i) => v.filter((y) => y === v[i]).length === 1);
        if (!ks.length) return null;
        const k = rng.pick(ks);
        q = `${th.what}が${val(th, v[k])}なのは${whatQ}ですか。`;
        m = { kind, x: v[k] };
        break;
      }
      case "range":
        q = `いちばん{多|おお}いものと、いちばん{少|すく}ないもの${labels.includes(OTHER) ? "(その{他|た}は のぞく)" : ""}のちがいは${th.q}ですか。`;
        m = { kind };
        break;
      case "total":
        q = `{全部|ぜんぶ}で${th.q}ですか。`;
        m = { kind };
        break;
      case "order": {
        if (th.order === "size") return null;
        const top = [...ids].sort((a, b) => v[b] - v[a]);
        if (v[top[2]] === v[top[3]] || v[top[1]] === v[top[2]] || v[top[0]] === v[top[1]]) return null;
        q = `${th.what}が{多|おお}い{順|じゅん}に、3つ{書|か}きましょう。`;
        m = { kind };
        break;
      }
      case "times": {
        const ps = [];
        for (const a of ids) for (const b of ids) if (v[a] > v[b] && v[a] % v[b] === 0 && v[a] / v[b] <= 9) ps.push([a, b]);
        if (!ps.length) return null;
        const [a, b] = rng.pick(ps);
        q = `${nm(a)}は、${nm(b)}の{何倍|なんばい}ですか。`;
        m = { kind, a, b };
        break;
      }
      case "yWhat":
        q = `${tate}のじくは、{何|なに}を{表|あらわ}していますか。`;
        m = { kind, side: !!side };
        break;
      case "xWhat":
        q = `${yoko}のじくは、{何|なに}を{表|あらわ}していますか。`;
        m = { kind, side: !!side };
        break;
      case "otherWhat":
        if (!labels.includes(OTHER)) return null;
        q = "「その{他|た}」は、どんなものをまとめたものですか。";
        m = { kind };
        break;
      default:
        return null;
    }
    const a = answerOf(m, th, labels, v);
    if (a === "×") return null;
    return { q, a, m };
  }
  function collectAsks(rng, th, d, must, pool, n, side) {
    const asks = [], used = new Set();
    for (const k of [...must, ...rng.shuffle(pool)]) {
      if (asks.length >= n) break;
      if (used.has(k) && !["value", "diff"].includes(k)) continue;
      const a = askOf(k, th, d, rng, side);
      if (!a || asks.some((x) => x.q === a.q)) continue;
      used.add(k);
      asks.push(a);
    }
    return asks.length >= n ? asks : null;
  }
  const perOf = (rng, th, p) => {
    const ok = th.pers.filter((x) => p.pers.includes(x));
    return ok.length ? rng.pick(ok) : null;
  };
  function askProblem(rng, p, id, { must, pool, n, side = false, intro = BG_TEXT }) {
    for (let t = 0; t < 400; t++) {
      const th = rng.pick(pickThemes(p));
      const per = perOf(rng, th, p);
      if (!per) continue;
      const d = makeData(rng, th, per, { half: !!p.half && per % 2 === 0 && rng.chance(0.6), ticksMax: side ? 16 : 18 });
      if (!d) continue;
      const asks = collectAsks(rng, th, d, must, pool, n, side);
      if (!asks) continue;
      return {
        key: `${id}:${th.id}:${per}:${d.labels.join("/")}:${d.values.join(",")}:${asks.map((a) => JSON.stringify(a.m)).join("|")}`,
        softKey: th.id,
        text: `${intro(th, side)}[[br]]${numberQs(asks.map((a) => a.q)).join("[[br]]")}`,
        figure: chartOf(th, d, { horizontal: side }),
        answer: { display: asks.map((a, i) => `(${i + 1}) ${a.a}`).join("　"), value: d.values },
        workspace: linesWs(asks.length),
        side: !side,
        meta: { theme: th.id, labels: d.labels, v: d.values, per, asks: asks.map((a) => a.m) }
      };
    }
    throw new Error(`${id}: 問題が作れない`);
  }
  const themeOf = (id) => THEMES.find((t) => t.id === id);
  // 検算:図から 読んだ 長さで 答えを 作りなおして くらべる
  function verifyAsks(pr) {
    const th = themeOf(pr.meta.theme), v = readBars(pr.figure);
    if (v.join() !== pr.meta.v.join()) return "図のぼうと値が合わない";
    if (v.some((x) => x % (pr.meta.per / 2) !== 0)) return "ぼうが目もりに合わない";
    const top = (pr.figure.meta.ticks) * pr.meta.per;
    if (Math.max(...v) > top - pr.meta.per / 2) return "ぼうが目もりの上につきぬける";
    const parts = pr.answer.display.split("　").map((s) => s.replace(/^\(\d+\) /, ""));
    for (const [i, m] of pr.meta.asks.entries()) if (parts[i] !== answerOf(m, th, pr.meta.labels, v)) return `答えが合わない(${m.kind})`;
    if (th.order === "size") {
      const nv = v.slice(0, -1);
      if (nv.some((x, i) => i && x > nv[i - 1]) || pr.meta.labels[pr.meta.labels.length - 1] !== OTHER) return "多い順でない";
      if (v[v.length - 1] >= nv[nv.length - 1]) return "その他が多すぎる";
    }
    return null;
  }

  // ===== 生成器 =====
  const PERS = { basic: [1, 2], normal: [1, 2, 5, 10], challenge: [2, 5, 10, 20, 50, 100] };
  const bgRead = {
    id: "g3.bgRead",
    grade: 3,
    instruction: null,
    defaults: { themes: "all", pers: PERS.basic, must: ["value"], pool: ["per", "max", "diff"], n: 3 },
    levels: {
      basic: { pers: PERS.basic, must: ["value"], pool: ["per", "max", "diff"], n: 3 },
      normal: { pers: PERS.normal, must: ["per", "value"], pool: ["max", "min", "diff", "which"], n: 3 },
      challenge: { pers: PERS.challenge, half: true, must: ["per", "value"], pool: ["max", "min", "diff", "which", "range", "total"], n: 4 }
    },
    generate(rng, p) {
      return askProblem(rng, p, "bgr", p);
    },
    verify(pr, p) {
      if (!p.pers.includes(pr.meta.per)) return "目もりが範囲外";
      return verifyAsks(pr);
    }
  };
  const bgAxis = {
    id: "g3.bgAxis",
    grade: 3,
    instruction: null,
    defaults: { themes: "all", pers: [2, 5, 10], must: ["per"], pool: ["offValue", "yWhat", "xWhat"], n: 3 },
    levels: {
      basic: { pers: [2, 5], must: ["per"], pool: ["offValue", "yWhat", "xWhat"], n: 3 },
      normal: { pers: [2, 5, 10, 20], must: ["per", "offValue"], pool: ["offValue", "yWhat", "xWhat"], n: 3 },
      challenge: { pers: [5, 10, 20, 50, 100], half: true, must: ["per", "offValue"], pool: ["offValue", "yWhat", "xWhat", "otherWhat"], n: 4 }
    },
    generate(rng, p) {
      return askProblem(rng, p, "bga", p);
    },
    verify(pr, p) {
      if (!p.pers.includes(pr.meta.per)) return "目もりが範囲外";
      return verifyAsks(pr);
    }
  };
  const bgCompare = {
    id: "g3.bgCompare",
    grade: 3,
    instruction: null,
    defaults: { themes: "all", pers: PERS.basic, must: ["diff"], pool: ["diff", "range", "order"], n: 3 },
    levels: {
      basic: { pers: PERS.basic, must: ["diff"], pool: ["diff", "range", "order"], n: 3 },
      normal: { pers: PERS.normal, must: ["diff"], pool: ["diff", "range", "order", "total"], n: 3 },
      challenge: { pers: [2, 5, 10, 20], must: ["diff"], pool: ["range", "order", "total", "times"], n: 4 }
    },
    generate(rng, p) {
      return askProblem(rng, p, "bgc", p);
    },
    verify(pr, p) {
      if (!p.pers.includes(pr.meta.per)) return "目もりが範囲外";
      return verifyAsks(pr);
    }
  };
  const bgSide = {
    id: "g3.bgSide",
    grade: 3,
    instruction: null,
    defaults: { themes: "all", pers: PERS.basic, must: ["value"], pool: ["per", "max", "diff"], n: 3, side: true },
    levels: {
      basic: { pers: PERS.basic, must: ["value"], pool: ["per", "max", "diff"], n: 3 },
      normal: { pers: PERS.normal, must: ["per", "value"], pool: ["max", "diff", "which", "xWhat"], n: 3 },
      challenge: { pers: PERS.challenge, half: true, must: ["per", "value"], pool: ["max", "min", "diff", "which", "range", "yWhat"], n: 4 }
    },
    generate(rng, p) {
      return askProblem(rng, p, "bgs", { ...p, side: true });
    },
    verify(pr, p) {
      if (!pr.figure.meta.horizontal) return "よこ向きでない";
      if (!p.pers.includes(pr.meta.per)) return "目もりが範囲外";
      return verifyAsks(pr);
    }
  };
