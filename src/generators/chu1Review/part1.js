// 中1「学年復習テスト」で つかう 問題(2026/12、先生の ねがい。市販の 学年復習テストを 参考に、問題・文・図は 自分で 作った もの)。
//  - c1.termsCoef  式の 項の 数と、文字の 係数
//  - c1.orderNums  5つの 数を 小さい 順に
//  - c1.nExpr      n を 整数と するとき、式が 表す 数(3n＋1 → 3でわると1余る整数)
//  - c1.magic      魔方陣(たて・よこ・ななめの 和が 同じ)を うめる
// 文の 漢字は chu1 の R()(RUBY 辞書)で ふりがなを つける。
var chu1Review = (() => {
  const { R, RUBY, RED } = chuLib;
  Object.assign(RUBY, {
    項の数: "{項|こう}の{数|かず}", 項: "こう", 係数: "けいすう", 文字: "もじ", 並べましょう: "{並|なら}べましょう", 順: "じゅん",
    続いた: "{続|つづ}いた", 余る: "{余|あま}る", 倍数: "ばいすう", 偶数: "ぐうすう", 奇数: "きすう", 表していますか: "{表|あらわ}していますか",
    魔方陣: "まほうじん", 斜め: "{斜|なな}め", 並ぶ: "{並|なら}ぶ", 足して: "{足|た}して", 書きましょう: "{書|か}きましょう", 和: "わ", 答えましょう: "{答|こた}えましょう"
  });
  const V = (L) => `[[v:${L}]]`;
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  // 係数(n/d)を 式の 中の 字に。first:さいしょの 項(＋を つけない)
  const coefStr = (n, d, first) => {
    const sg = n < 0 ? "－" : first ? "" : "＋", a = Math.abs(n);
    if (d === 1) return sg + (a === 1 ? "" : String(a));
    return `${sg}[[f:${a}/${d}]]`;
  };
  const coefAns = (n, d) => (n < 0 ? "－" : "") + (d === 1 ? String(Math.abs(n)) : `[[f:${Math.abs(n)}/${d}]]`);

  const termsCoef = {
    id: "c1.termsCoef",
    instruction: R("次の式の項の数と、指示された文字の係数を答えましょう。").replace("指示", "{指示|しじ}"),
    defaults: { maxVars: 2, frac: false },
    levels: { basic: { maxVars: 2, frac: false }, normal: { maxVars: 3, frac: true }, challenge: { maxVars: 4, frac: true } },
    generate(rng, p) {
      const LET = ["x", "y", "z", "a", "b", "c", "m", "n"];
      for (let t = 0; t < 200; t++) {
        const nv = rng.int(1, p.maxVars), lets = rng.shuffle([...LET]).slice(0, nv);
        const terms = lets.map((L) => {
          if (p.frac && rng.chance(0.3)) {
            const d = rng.pick([2, 3, 5, 7, 9]), n0 = rng.int(1, d - 1);
            if (gcd(n0, d) !== 1) return { L, n: (rng.chance(0.5) ? -1 : 1), d: 1 };
            return { L, n: (rng.chance(0.5) ? -1 : 1) * n0, d };
          }
          let n = rng.int(-15, 15);
          if (n === 0) n = 1;
          return { L, n, d: 1 };
        });
        if (rng.chance(0.65)) terms.push({ L: "", n: (rng.chance(0.5) ? -1 : 1) * rng.int(1, 15), d: 1 });
        if (terms.length < 2 && nv === 1 && rng.chance(0.5)) continue;
        const order = rng.shuffle(terms);
        const expr = order.map((tm, i) => tm.L ? `${coefStr(tm.n, tm.d, i === 0)}${V(tm.L)}` : `${tm.n < 0 ? "－" : i === 0 ? "" : "＋"}${Math.abs(tm.n)}`).join("");
        const ask = rng.pick(terms.filter((tm) => tm.L));
        const ans = coefAns(ask.n, ask.d);
        return {
          key: `tc:${expr}:${ask.L}`,
          text: `${expr}[[br]]${R("項の数")}　□[[br]]${V(ask.L)} の${R("係数")}　□`,
          answer: { display: `${terms.length}、${ans}`, value: { count: terms.length, coef: [ask.n, ask.d] } },
          workspace: { type: "none" },
          meta: { terms, ask }
        };
      }
      throw new Error("項と係数の問題が作れない");
    },
    verify(pr) {
      const { terms, ask } = pr.meta;
      if (new Set(terms.map((tm) => tm.L)).size !== terms.length) return "同じ文字の項が2つある";
      if (pr.answer.value.count !== terms.length) return "項の数";
      if (!ask.L || ask.n === 0) return "係数";
      return null;
    }
  };

  const orderNums = {
    id: "c1.orderNums",
    instruction: R("次の5つの数を、小さい順に並べましょう。"),
    defaults: { dec: 1 },
    levels: { basic: { dec: 1 }, normal: { dec: 2 }, challenge: { dec: 2 } },
    generate(rng, p) {
      for (let t = 0; t < 300; t++) {
        const vals = [];
        for (let i = 0; i < 5; i++) {
          const kind = rng.pick(["int", "int", "dec", "dec"]);
          const v = kind === "int" ? rng.int(-30, 90) : Math.round(rng.int(-99, 99) * (p.dec === 2 && rng.chance(0.5) ? 0.01 : 0.1) * 100) / 100;
          vals.push(v);
        }
        if (new Set(vals).size !== 5 || vals.includes(0)) continue;
        if (vals.filter((v) => v < 0).length < 2 || vals.filter((v) => v > 0).length < 1) continue;
        const str = (v) => (v < 0 ? "－" : rng.chance(0.4) ? "＋" : "") + String(Math.abs(v));
        const shown = vals.map(str);
        const sorted = vals.map((v, i) => [v, shown[i]]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
        return {
          key: `on:${vals.join(",")}`,
          text: `${shown.join("　，　")}[[br]]□　＜　□　＜　□[[br]]＜　□　＜　□`,
          answer: { display: sorted.join("、"), value: [...vals].sort((a, b) => a - b) },
          rvSmall: true,
          workspace: { type: "none" },
          meta: { vals }
        };
      }
      throw new Error("ならべる数が作れない");
    },
    verify(pr) {
      const v = pr.answer.value;
      for (let i = 1; i < v.length; i++) if (!(v[i - 1] < v[i])) return "順がおかしい";
      const parse = (s) => Number(s.replace("－", "-").replace("＋", ""));
      const ds = pr.answer.display.split("、").map(parse);
      return ds.every((x, i) => Math.abs(x - v[i]) < 1e-9) ? null : "答えの順";
    }
  };

  const nExpr = {
    id: "c1.nExpr",
    instruction: R(`${V("n")} を整数とします。次の式は、どんな数を表していますか。`),
    defaults: { types: ["rem", "mul", "pair"] },
    levels: { basic: { types: ["mul", "pair", "eo"] }, normal: { types: ["rem", "mul", "pair"] }, challenge: { types: ["rem", "pair", "rem"] } },
    generate(rng, p, ctx) {
      const type = ctx && Number.isInteger(ctx.index) ? p.types[ctx.index % p.types.length] : rng.pick(p.types);
      const n = V("n");
      let e, a;
      if (type === "rem") {
        const k = rng.int(3, 9), r = rng.int(1, k - 1);
        e = `${k}${n}＋${r}`;
        a = `${k}でわると${r}余る整数`;
      } else if (type === "mul") {
        const k = rng.int(3, 9);
        e = `${k}${n}`;
        a = `${k}の倍数`;
      } else if (type === "eo") {
        [e, a] = rng.pick([[`2${n}`, "偶数"], [`2${n}＋1`, "奇数"]]);
      } else {
        [e, a] = rng.pick([
          [`2${n}－1 ，2${n}＋1`, "2つの続いた奇数"], [`2${n}＋1 ，2${n}＋3`, "2つの続いた奇数"],
          [`2${n} ，2${n}＋2`, "2つの続いた偶数"], [`${n}－1 ，${n}`, "2つの続いた整数"], [`${n} ，${n}＋1`, "2つの続いた整数"]
        ]);
      }
      return {
        key: `ne:${e}`,
        softKey: type,
        text: e,
        ansBox: "□",
        ansBoxW: 62,
        rvWide: true,
        answer: { display: R(a), fills: [R(a)] },
        workspace: { type: "none" },
        meta: { type, e, a }
      };
    },
    verify(pr) {
      const { type, e, a } = pr.meta;
      const m = /^(\d)\[\[v:n\]\]＋(\d)$/.exec(e);
      if (type === "rem" && (!m || !a.startsWith(`${m[1]}でわると${m[2]}`) || Number(m[2]) >= Number(m[1]))) return "あまりの式";
      if (type === "mul" && !a.endsWith("の倍数")) return "倍数";
      return null;
    }
  };

  // 魔方陣:中心 c、a・b で 9つの 数を きめる(どの たて・よこ・ななめも 和 3c)
  const magic = {
    id: "c1.magic",
    instruction: R("縦、横、斜めに並ぶどの3つの数を足しても同じ数になるように、あいているところに数を書きましょう。").replace("縦", "{縦|たて}").replace("横", "{横|よこ}"),
    defaults: { lo: -12, hi: 12, give: 4 },
    levels: { basic: { lo: -9, hi: 9, give: 5 }, normal: { lo: -12, hi: 12, give: 4 }, challenge: { lo: -20, hi: 20, give: 3 } },
    generate(rng, p) {
      for (let t = 0; t < 400; t++) {
        const c = rng.int(p.lo, p.hi), a = rng.int(-9, 9), b = rng.int(-9, 9);
        let g = [[c + a, c - a - b, c + b], [c - a + b, c, c + a - b], [c - b, c + a + b, c - a]];
        // まわす・うらがえす
        for (let r = rng.int(0, 3); r > 0; r--) g = g[0].map((_, j) => g.map((row) => row[j]).reverse());
        if (rng.chance(0.5)) g = g.map((row) => [...row].reverse());
        const flat = g.flat();
        if (new Set(flat).size !== 9 || flat.filter((v) => v < 0).length < 3) continue;
        // 見せる マス:どこかの 1れつ(たて・よこ)ぜんぶ + のこりから
        const lines = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8]];
        const base = rng.pick(lines);
        let shown = [...base];
        if (p.give === 3) shown = base; // 1れつだけ(★★★)
        else for (const i of rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8].filter((i) => !base.includes(i)))) if (shown.length < p.give) shown.push(i);
        if (p.give === 3 && base.includes(4)) continue;
        const X0 = 2, Y0 = 2, items = [], C = 17;
        for (let k = 0; k <= 3; k++) {
          items.push({ t: "line", x1: X0, y1: Y0 + k * C, x2: X0 + 3 * C, y2: Y0 + k * C, w: k % 3 ? 0.4 : 0.8 });
          items.push({ t: "line", x1: X0 + k * C, y1: Y0, x2: X0 + k * C, y2: Y0 + 3 * C, w: k % 3 ? 0.4 : 0.8 });
        }
        const txt = (i, color) => ({ t: "text", x: X0 + (i % 3 + 0.5) * C, y: Y0 + (Math.floor(i / 3) + 0.5) * C + 2, s: flat[i] < 0 ? `－${-flat[i]}` : String(flat[i]), size: 6, color, bold: !!color });
        for (const i of shown) items.push(txt(i, null));
        const fig = { type: "draw", w: X0 * 2 + 3 * C, h: Y0 * 2 + 3 * C, items, scaleK: 1 };
        const rest = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((i) => !shown.includes(i));
        return {
          key: `mg:${flat.join(",")}:${shown.join("")}`,
          text: "",
          figure: fig,
          figCenter: true,
          noAnswerBox: true,
          answer: { display: `${R("和")}は ${3 * c < 0 ? "－" : ""}${Math.abs(3 * c)}`, figure: { ...fig, items: [...items, ...rest.map((i) => txt(i, RED))] } },
          workspace: { type: "none" },
          meta: { flat, shown }
        };
      }
      throw new Error("魔方陣が作れない");
    },
    verify(pr) {
      const f = pr.meta.flat, S = f[0] + f[1] + f[2];
      const L = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
      for (const l of L) if (l.reduce((a, i) => a + f[i], 0) !== S) return "和がそろわない";
      // 見せた マスから ほかが きまるか(1れつ ぜんぶ 見えて いれば 和が わかり、のこりも きまる)
      if (pr.meta.shown.length < 3) return "見せるマスが少ない";
      return null;
    }
  };

  return [termsCoef, orderNums, nExpr, magic];
})();
