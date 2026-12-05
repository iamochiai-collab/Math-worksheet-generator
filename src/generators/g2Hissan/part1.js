// 2年「たし算の ひっ算」「ひき算の ひっ算」を ふやした 生成器(虫くい算・まちがい さがし・数カード)。
var g2Hissan = (() => {
  const RED = "#d7263d", CELL = 11;
  // ひっ算の 図。rows=[上の数, 下の数, 答え] の 文字列。blank={行:[桁の 位置…]}(右から 0)。fill で 赤い 答え
  function hissanDraw(rows, op, digits, { blank = {}, red = null, under = true, redRow = -1 } = {}) {
    const cols = digits + 1, items = [], X = (c) => 2 + c * CELL, Y = (r) => 2 + r * CELL;
    for (let r = 0; r < 3; r++) for (let c = 1; c < cols; c++) items.push({ t: "poly", pts: [[X(c), Y(r)], [X(c + 1), Y(r)], [X(c + 1), Y(r + 1)], [X(c), Y(r + 1)]], w: 0.2, color: "#b5b5b5", fill: "none", lead: true });
    rows.forEach((s, r) => {
      const ch = [...s];
      ch.forEach((d, i) => {
        const pos = ch.length - 1 - i, c = cols - 1 - pos, cx = X(c) + CELL / 2, cy = Y(r) + CELL / 2;
        if ((blank[r] || []).includes(pos)) {
          items.push({ t: "poly", pts: [[cx - 4, cy - 4], [cx + 4, cy - 4], [cx + 4, cy + 4], [cx - 4, cy + 4]], w: 0.55, fill: "white", lead: true });
          if (red) items.push({ t: "text", x: cx, y: cy + 2.4, s: d, size: 6.6, color: RED, bold: true, halo: false });
        } else if (d !== " ") items.push({ t: "text", x: cx, y: cy + 2.4, s: d, size: 6.6, halo: false, ...r === redRow ? { color: RED, bold: true } : {} });
      });
    });
    items.push({ t: "text", x: X(0) + CELL / 2, y: Y(1) + CELL / 2 + 2.4, s: op, size: 6.6, halo: false });
    if (under) items.push({ t: "line", x1: X(0), y1: Y(2), x2: X(cols), y2: Y(2), w: 0.7, lead: true });
    return { type: "draw", w: X(cols) + 2, h: Y(3) + 2, items };
  }
  const calc = (a, b, op) => op === "＋" ? a + b : a - b;

  // 虫くい算:□に あてはまる 数字(答えが 1つに きまる ものだけ)
  function solveCount(rows, op, blanks) {
    const cells = [];
    rows.forEach((s, r) => (blanks[r] || []).forEach((pos) => cells.push([r, pos])));
    let n = 0, sol = null;
    const tot = 10 ** cells.length;
    for (let k = 0; k < tot && n < 2; k++) {
      const rr = rows.map((s) => [...s]);
      let x = k;
      for (const [r, pos] of cells) { rr[r][rr[r].length - 1 - pos] = String(x % 10); x = Math.floor(x / 10); }
      if (rr.some((ch) => ch.length > 1 && ch[0] === "0")) continue;
      const [a, b, c] = rr.map((ch) => Number(ch.join("")));
      if (calc(a, b, op) === c) { n++; sol = rr.map((ch) => ch.join("")); }
    }
    return { n, sol };
  }
  const hsMushikui = {
    id: "g2.hsMushikui",
    grade: 2,
    instruction: "□にあてはまる{数字|すうじ}を{書|か}きましょう。",
    defaults: { op: "＋", nb: 2, three: false },
    levels: {
      basic: { op: "＋", nb: 2, three: false },
      normal: { op: "＋", nb: 3, three: false },
      challenge: { op: "＋", nb: 3, three: true }
    },
    generate(rng, p) {
      for (let t = 0; t < 2000; t++) {
        let a, b;
        if (p.op === "＋") { a = rng.int(p.three ? 100 : 12, p.three ? 899 : 89); b = rng.int(12, p.three ? 99 : 89); }
        else { a = rng.int(p.three ? 101 : 31, p.three ? 999 : 99); b = rng.int(12, Math.min(99, a - 3)); }
        const c = calc(a, b, p.op);
        if (c <= 0 || !p.three && c > 199 && p.op === "＋") continue;
        const rows = [String(a), String(b), String(c)], digits = Math.max(...rows.map((s) => s.length));
        const all = rows.flatMap((s, r) => [...s].map((_, i) => [r, i]));
        const pick = rng.shuffle(all).slice(0, p.nb), blanks = {};
        for (const [r, pos] of pick) (blanks[r] = blanks[r] || []).push(pos);
        if (Object.keys(blanks).length < Math.min(2, p.nb)) continue;
        const { n } = solveCount(rows, p.op, blanks);
        if (n !== 1) continue;
        const ansDigits = [];
        rows.forEach((s, r) => [...s].forEach((d, i) => { if ((blanks[r] || []).includes(s.length - 1 - i)) ansDigits.push(d); }));
        return {
          key: `mk:${a}${p.op}${b}:${JSON.stringify(blanks)}`,
          text: "",
          figure: hissanDraw(rows, p.op, digits, { blank: blanks }),
          answer: { display: ansDigits.join("、"), value: rows, figure: hissanDraw(rows, p.op, digits, { blank: blanks, red: true }) },
          workspace: { type: "none" }, noAnswerBox: true,
          meta: { rows, blanks }
        };
      }
      throw new Error("虫くい算が つくれない");
    },
    verify(pr, p) {
      const { rows, blanks } = pr.meta;
      const [a, b, c] = rows.map(Number);
      if (calc(a, b, p.op) !== c) return "計算が あわない";
      const { n, sol } = solveCount(rows, p.op, blanks);
      if (n !== 1 || sol.join() !== rows.join()) return "答えが 1つに きまらない";
      const nb = Object.values(blanks).flat().length;
      if (nb !== p.nb) return "□の 数が ちがう";
      return null;
    }
  };

  // まちがい さがし:くり上がり・くり下がりの わすれ など
  function wrongOf(rng, a, b, op) {
    const A = [...String(a)].reverse().map(Number), B = [...String(b)].reverse().map(Number), out = [];
    if (op === "＋") {
      // くり上がりを わすれる
      for (let i = 0; i < Math.max(A.length, B.length); i++) out.push(((A[i] || 0) + (B[i] || 0)) % 10);
      if ((A[A.length - 1] || 0) + (B[A.length - 1] || 0) >= 10 && A.length >= B.length) out.push(1);
      const w1 = Number(out.reverse().join(""));
      const w2 = a + b + rng.pick([10, -10]);
      return rng.pick([w1, w1, w2]);
    }
    // 大きい ほうから 小さい ほうを ひく(くり下がりの まちがい)
    for (let i = 0; i < A.length; i++) out.push(Math.abs((A[i] || 0) - (B[i] || 0)));
    const w1 = Number(out.reverse().join(""));
    return rng.pick([w1, w1, a - b + rng.pick([10, -10])]);
  }
  const hsMistake = {
    id: "g2.hsMistake",
    grade: 2,
    instruction: "{次|つぎ}のひっ{算|さん}が{正|ただ}しければ○を、まちがっていれば{正|ただ}しい{答|こた}えを{書|か}きましょう。",
    defaults: { op: "＋", three: false },
    levels: { basic: { op: "＋", three: false }, normal: { op: "＋", three: false }, challenge: { op: "＋", three: true } },
    generate(rng, p) {
      for (let t = 0; t < 300; t++) {
        let a, b;
        if (p.op === "＋") { a = rng.int(p.three ? 105 : 15, p.three ? 899 : 89); b = rng.int(15, 89); }
        else { a = rng.int(p.three ? 101 : 31, p.three ? 999 : 99); b = rng.int(12, Math.min(99, a - 5)); }
        const r = calc(a, b, p.op), ok = rng.chance(0.35);
        const carry = p.op === "＋" ? carries(a, b) > 0 : borrows(a, b).count > 0;
        if (!carry) continue;
        const shown = ok ? r : wrongOf(rng, a, b, p.op);
        if (shown === r && !ok || shown <= 0) continue;
        const rows = [String(a), String(b), String(shown)], digits = Math.max(...rows.map((s) => s.length));
        return {
          key: `hm:${a}${p.op}${b}:${shown}`,
          text: "",
          figure: hissanDraw(rows, p.op, digits),
          answer: { display: shown === r ? "○" : `${r}`, value: { r, shown } },
          workspace: { type: "lines", labels: ["○か{答|こた}え"] },
          meta: { a, b, shown }
        };
      }
      throw new Error("まちがい さがしが つくれない");
    },
    verify(pr, p) {
      const { a, b, shown } = pr.meta, r = calc(a, b, p.op);
      if (pr.answer.value.r !== r) return "答えが ちがう";
      if ((pr.answer.display === "○") !== (shown === r)) return "○×が ちがう";
      return null;
    }
  };

  // 数カードを ならべて、答えが いちばん 大きく(小さく)なる ひっ算
  const hsCards = {
    id: "g2.hsCards",
    grade: 2,
    instruction: null,
    defaults: { op: "＋", goal: ["max"] },
    levels: { basic: { op: "＋", goal: ["max"] }, normal: { op: "＋", goal: ["max", "min"] }, challenge: { op: "＋", goal: ["max", "min"] } },
    generate(rng, p) {
      for (let t = 0; t < 200; t++) {
        const cards = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4).sort((x, y) => x - y);
        const goal = rng.pick(p.goal);
        let best = null;
        const perms = (arr) => arr.length <= 1 ? [arr] : arr.flatMap((x, i) => perms([...arr.slice(0, i), ...arr.slice(i + 1)]).map((q) => [x, ...q]));
        for (const [w, x, y, z] of perms(cards)) {
          const a = w * 10 + x, b = y * 10 + z, v = calc(a, b, p.op);
          if (v <= 0) continue;
          if (!best || (goal === "max" ? v > best.v : v < best.v)) best = { v, a, b };
        }
        const sym = p.op === "＋" ? "＋" : "－";
        const blanks = { 0: [0, 1], 1: [0, 1] };
        const rows = [String(best.a), String(best.b), String(best.v)];
        const fig = hissanDraw(["  ", "  ", ""], sym, 3, { blank: blanks });
        return {
          key: `hc:${cards.join("")}:${goal}`,
          text: `{下|した}の4まいの{数|すう}カードを1まいずつ□に{入|い}れて、{答|こた}えがいちばん${goal === "max" ? "{大|おお}きく" : "{小|ちい}さく"}なるひっ{算|さん}をつくります。[[br]]カード：${cards.map((c) => `[ ${c} ]`).join("　")}[[br]]そのときの{答|こた}えは{何|なん}ですか。`,
          figure: fig,
          answer: { display: `${best.v}（${best.a}${sym}${best.b} など）`, value: best.v, figure: hissanDraw(rows, sym, 3, { blank: blanks, red: true, redRow: 2 }) },
          workspace: { type: "lines", labels: ["{答|こた}え"] },
          meta: { cards, goal }
        };
      }
      throw new Error("数カードの 問題が つくれない");
    },
    verify(pr, p) {
      const { cards, goal } = pr.meta;
      let v = goal === "max" ? -1 : 1e9;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) for (let l = 0; l < 4; l++) {
        if (new Set([i, j, k, l]).size < 4) continue;
        const s = calc(cards[i] * 10 + cards[j], cards[k] * 10 + cards[l], p.op);
        if (s <= 0) continue;
        v = goal === "max" ? Math.max(v, s) : Math.min(v, s);
      }
      if (v !== pr.answer.value) return "いちばんの 答えが ちがう";
      return null;
    }
  };

  // ひき算の ほうも つくる(op を かえた もの)
  const sub = (g, id) => ({ ...g, id, defaults: { ...g.defaults, op: "－" }, levels: Object.fromEntries(Object.entries(g.levels).map(([k, v]) => [k, { ...v, op: "－" }])) });
  return [hsMushikui, hsMistake, hsCards, sub(hsMushikui, "g2.hsMushikuiSub"), sub(hsMistake, "g2.hsMistakeSub"), sub(hsCards, "g2.hsCardsSub")];
})();
