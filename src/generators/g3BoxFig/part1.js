// 3年「□を使った式」:図を つかって 考える(2026/12、先生の ねがい)。
//  - g3.boxEqFig  □＋3＝8 などの 式と、線と 弧(アーチ)の 図。図から □に あてはまる 数を もとめる
// 図は 自分で かいた もの。上の 弧が 部分、下の 弧が ぜんたい。わからない 数は 小さな □。
// 答えは「□＝[答えの 四角]」(タブレットでは 数字ボタン)。式の 中の □ は [[sqr]](答えの 四角に ならない 小さな □)。
var g3BoxFig = (() => {
  const W = 80, Y = 12, X0 = 4, X1 = 76, SQ = 3.6;
  // 小さな □(答えの 四角では ない。lead なし)
  const sq = (x, y) => ({ t: "poly", pts: [[x - SQ / 2, y - SQ / 2], [x + SQ / 2, y - SQ / 2], [x + SQ / 2, y + SQ / 2], [x - SQ / 2, y + SQ / 2]], w: 0.4, fill: "white" });
  const lab = (x, y, v) => v === "□" ? [sq(x, y)] : [{ t: "text", x, y: y + 1.3, s: String(v), size: 3.8, halo: true }];
  // 弧:上(dir -1)・下(dir 1)。まん中に 字(または □)
  function arc(xa, xb, dir, v, items) {
    const mx = (xa + xb) / 2, hgt = dir < 0 ? 7 : 9;
    items.push({ t: "path", d: `M${xa.toFixed(2)},${Y} Q${mx.toFixed(2)},${(Y + dir * hgt * 2).toFixed(2)} ${xb.toFixed(2)},${Y}`, w: 0.35 });
    items.push(...lab(mx, Y + dir * hgt, v));
  }
  // parts:[{v, w}](w は はばの わりあい)。dots:… を はさむ ところ(その 前に 1つ あける)
  function diagram(parts, whole, dotsAt) {
    const items = [{ t: "line", x1: X0, y1: Y, x2: X1, y2: Y, w: 0.5 }];
    const tot = parts.reduce((a, q) => a + q.w, 0) + (dotsAt != null ? 1 : 0);
    let x = X0;
    const tick = (x2) => items.push({ t: "line", x1: x2, y1: Y - 1.6, x2, y2: Y + 1.6, w: 0.45 });
    tick(x);
    parts.forEach((q, i) => {
      if (dotsAt === i) {
        const gw = (X1 - X0) / tot;
        items.push({ t: "text", x: x + gw / 2, y: Y - 3.2, s: "…", size: 4 });
        x += gw;
        tick(x);
      }
      const w2 = (X1 - X0) * q.w / tot;
      arc(x, x + w2, -1, q.v, items);
      x += w2;
      tick(x);
    });
    arc(X0, X1, 1, whole, items);
    return { type: "draw", w: W, h: 25, items, scaleK: 1 };
  }
  // かけ算・わり算の 同じ 大きさが n こ(5こ いじょうは 3こ + … + 1こ)
  const reps = (v, n) => n <= 4 ? Array.from({ length: n }, () => ({ v, w: 1 })) : [{ v, w: 1 }, { v, w: 1 }, { v, w: 1 }, { v, w: 1 }];
  const repDots = (n) => n <= 4 ? null : 3;

  const boxEqFig = {
    id: "g3.boxEqFig",
    grade: 3,
    instruction: "図を　見て、[[box]]に　あてはまる　数を　もとめましょう。",
    defaults: { ops: ["add", "sub"], max: 20 },
    levels: {
      // ★ たし算・ひき算(20まで)
      basic: { ops: ["add", "sub"], max: 20 },
      // ★★ かけ算・わり算も(たし算・ひき算は 100まで)
      normal: { ops: ["add", "sub", "mul", "div"], max: 100 },
      // ★★★ たし算・ひき算は 1000まで
      challenge: { ops: ["add", "sub", "mul", "div"], max: 1000 }
    },
    generate(rng, p) {
      const op = rng.pick(p.ops), left = rng.chance(0.5);
      const lo = p.max <= 20 ? 2 : p.max <= 100 ? 5 : 30;
      let eq, ans, fig;
      const prop = (a, b) => { const s = a + b; return [Math.max(0.28, Math.min(0.72, a / s)), Math.max(0.28, Math.min(0.72, b / s))]; };
      if (op === "add" || op === "sub") {
        let x, y;
        for (let k = 0; k < 200; k++) { x = rng.int(lo, p.max - lo); y = rng.int(lo, p.max - x); if (x + y <= p.max) break; }
        const s = x + y, [wx, wy] = prop(x, y);
        if (op === "add") {
          // □＋y＝s / y＋□＝s
          eq = left ? `[[sqr]]＋${y}＝${s}` : `${y}＋[[sqr]]＝${s}`;
          ans = x;
          fig = diagram(left ? [{ v: "□", w: wx }, { v: y, w: wy }] : [{ v: y, w: wy }, { v: "□", w: wx }], s);
        } else if (left) {
          // □－y＝x:ぜんたいが □
          eq = `[[sqr]]－${y}＝${x}`;
          ans = s;
          fig = diagram([{ v: x, w: wx }, { v: y, w: wy }], "□");
        } else {
          // s－□＝x
          eq = `${s}－[[sqr]]＝${x}`;
          ans = y;
          fig = diagram([{ v: x, w: wx }, { v: "□", w: wy }], s);
        }
      } else {
        const a = rng.int(2, 9), b = rng.int(2, 9);
        if (op === "mul") {
          if (left) {
            // □×b＝a×b:□が b こ
            eq = `[[sqr]]×${b}＝${a * b}`;
            ans = a;
            fig = diagram(reps("□", b), a * b, repDots(b));
          } else {
            // b×□＝a×b:b が □こ(いくつか わからないので いつも …)
            eq = `${b}×[[sqr]]＝${a * b}`;
            ans = a;
            fig = diagram(reps(b, 9), a * b, 3);
          }
        } else if (left) {
          // □÷b＝a:a が b こで □
          eq = `[[sqr]]÷${b}＝${a}`;
          ans = a * b;
          fig = diagram(reps(a, b), "□", repDots(b));
        } else {
          // a×b÷□＝a:a が □こで a×b
          eq = `${a * b}÷[[sqr]]＝${a}`;
          ans = b;
          fig = diagram(reps(a, 9), a * b, 3);
        }
      }
      return {
        key: `bef:${eq}`,
        softKey: `bef:${op}${left ? "L" : "R"}`,
        text: eq,
        cols: 2,
        figure: fig,
        ansBox: "[[sqr]]＝□",
        ansBoxW: 20,
        answer: { display: String(ans), value: ans, fills: [String(ans)] },
        workspace: { type: "none" },
        meta: { eq, op, ans }
      };
    },
    verify(pr, p) {
      const { eq, op, ans } = pr.meta;
      if (!p.ops.includes(op)) return "型が はんいの そと";
      const ex = eq.replace("[[sqr]]", String(ans)).replace(/＋/g, "+").replace(/－/g, "-").replace(/×/g, "*").replace(/÷/g, "/");
      const [l, r] = ex.split("＝");
      // eslint-disable-next-line no-new-func
      if (Math.abs(Function(`return (${l})`)() - Number(r)) > 1e-9) return "式が なりたたない";
      if (!Number.isInteger(ans) || ans <= 0) return "答えが 正の 整数で ない";
      if ((op === "add" || op === "sub") && Math.max(...eq.match(/\d+/g).map(Number), ans) > p.max) return "数が 大きすぎる";
      const sqs = pr.figure.items.filter((it) => it.t === "poly" && !it.lead).length;
      // □の 数:かけ算の □×b は b こ(4こ まで)、b×□・a÷□ は いくつか わからない ので 0、ほかは 1
      const want = op === "mul" && /^\[\[sqr\]\]×/.test(eq) ? Math.min(4, Number(eq.match(/×(\d+)/)[1])) : /^\d+[×÷]\[\[sqr\]\]/.test(eq) ? 0 : 1;
      if (sqs !== want) return "図の □の 数が ちがう";
      return null;
    }
  };

  return [boxEqFig];
})();
