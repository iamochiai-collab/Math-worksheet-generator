// 2年「たし算とひき算」(テープ図・たし算と ひき算の かんけい)を ふやした 生成器。
// テンプレートの SCENES4(g2.tapeWord の 場面)・fill・label を つかう。
var g2AddSub = (() => {
  const RED = "#d7263d";
  const KANA = ["ア", "イ", "ウ"];
  // 場面から 3つの 数(全体・部分1・部分2)と わからない 数を きめる
  function makeScene(rng, p) {
    const list = SCENES4.filter((s) => p.kinds.includes(s.kind) && s.unit !== "{円|えん}");
    for (let t = 0; t < 300; t++) {
      const sc = rng.pick(list), idx = SCENES4.indexOf(sc);
      const a = rng.int(12, p.max), b = rng.int(5, p.max);
      const join = sc.kind.startsWith("join");
      let whole, p1, p2, unknown, vars;
      if (join) {
        p1 = a; p2 = b; whole = a + b;
        if (sc.kind === "joinResult") { unknown = "whole"; vars = { a, b }; }
        else if (sc.kind === "joinStart") { unknown = "p1"; vars = { b, c: whole }; }
        else { unknown = "p2"; vars = { a, c: whole }; }
      } else {
        if (b >= a - 4) continue;
        whole = a; p2 = b; p1 = a - b;
        if (sc.kind === "sepResult") { unknown = "p1"; vars = { a, b }; }
        else if (sc.kind === "sepStart") { unknown = "whole"; vars = { b, c: p1 }; }
        else { unknown = "p2"; vars = { a, c: p1 }; }
      }
      if (whole > 99 + (p.max > 90 ? 100 : 0)) continue;
      const v = { whole, p1, p2 }, ans = v[unknown];
      const expr = unknown === "whole" ? `${p1}＋${p2}＝${whole}` : `${whole}－${unknown === "p1" ? p2 : p1}＝${ans}`;
      return { sc, idx, whole, p1, p2, unknown, vars, ans, expr };
    }
    throw new Error("場面が つくれない");
  }
  // テープ図。vals に 数(null なら 空の 四角、"?" なら □)。color で 答えの 赤
  function tape(sc, d, vals, color) {
    const W = 130, X = 6, Y = 16, H = 10;
    const w1 = Math.max(34, Math.min(W - 34, W * d.p1 / d.whole));
    const items = [
      { t: "poly", pts: [[X, Y], [X + W, Y], [X + W, Y + H], [X, Y + H]], w: 0.5, fill: "none", lead: true },
      { t: "line", x1: X + w1, y1: Y, x2: X + w1, y2: Y + H, w: 0.5, lead: true },
      { t: "path", d: `M${X} ${Y - 1.5}V${Y - 5}H${X + W}V${Y - 1.5}`, w: 0.35, lead: true }
    ];
    const slot = (cx, cy, name, v) => {
      const out = [label([cx - 7, cy], name, 3.6, { anchor: "end" })];
      if (v === null) out.push({ t: "poly", pts: [[cx - 6, cy - 3.6], [cx + 6, cy - 3.6], [cx + 6, cy + 3.6], [cx - 6, cy + 3.6]], w: 0.5, fill: "white", lead: true });
      else out.push(label([cx, cy], v === "?" ? "？" : String(v), 3.8, color && v !== "?" ? { color, bold: true } : {}));
      out.push(label([cx + 7.5, cy], sc.unit, 3.4, { anchor: "start" }));
      return out;
    };
    items.push(...slot(X + W / 2 + 4, Y - 8.6, sc.whole, vals.whole));
    items.push(...slot(X + w1 / 2 + 4, Y + H / 2, sc.parts[0], vals.p1));
    items.push(...slot(X + w1 + (W - w1) / 2 + 4, Y + H / 2, sc.parts[1], vals.p2));
    return { type: "draw", w: W + X * 2, h: Y + H + 3, items };
  }
  const numsIn = (text) => (text.replace(/\{[^}]*\}/g, "").match(/\d+/g) || []).map(Number).sort((x, y) => x - y);

  // 文を 読んで テープ図の 四角に 数を 書く → 式と 答え
  const tapeFill = {
    id: "g2.tapeFill",
    grade: 2,
    instruction: null,
    defaults: { kinds: ["joinResult", "joinStart", "sepResult"], max: 50 },
    levels: {
      basic: { kinds: ["joinResult", "joinStart", "sepResult"], max: 50 },
      normal: { kinds: ["joinStart", "joinChange", "sepStart", "sepChange"], max: 80 },
      challenge: { kinds: ["joinStart", "joinChange", "sepStart", "sepChange"], max: 99 }
    },
    generate(rng, p) {
      const d = makeScene(rng, p), keys = ["whole", "p1", "p2"];
      const blank = Object.fromEntries(keys.map((k) => [k, k === d.unknown ? "?" : null]));
      const full = Object.fromEntries(keys.map((k) => [k, k === d.unknown ? "?" : d[k]]));
      return {
        key: `tf:${d.idx}:${d.whole}:${d.p1}:${d.p2}`,
        softKey: `s${d.idx}`,
        text: `${fill(d.sc.text, d.vars)}[[br]](1) {下|した}の{図|ず}の{四角|しかく}に、わかっている{数|かず}を{書|か}きましょう。わからない{数|かず}は ？ です。[[br]](2) {式|しき}と{答|こた}えを{書|か}きましょう。`,
        figure: tape(d.sc, d, blank),
        answer: { display: `{式|しき} ${d.expr}　{答|こた}え ${d.ans}${d.sc.unit}`, value: d.ans, figure: tape(d.sc, d, full, RED) },
        workspace: { type: "lines", labels: ["{式|しき}", "{答|こた}え"] },
        meta: { idx: d.idx, whole: d.whole, p1: d.p1, p2: d.p2, unknown: d.unknown }
      };
    },
    verify(pr, p) {
      const m = pr.meta, sc = SCENES4[m.idx];
      if (m.p1 + m.p2 !== m.whole || m.p1 <= 0 || m.p2 <= 0) return "たすと 全体に ならない";
      if (!p.kinds.includes(sc.kind)) return "場面が はんいの そと";
      const known = ["whole", "p1", "p2"].filter((k) => k !== m.unknown).map((k) => m[k]).sort((x, y) => x - y);
      if (numsIn(pr.text.split("[[br]]")[0]).join() !== known.join()) return "文の 数が ちがう";
      const ex = /(\d+)([＋－])(\d+)＝(\d+)/.exec(pr.answer.display);
      if (!ex || (ex[2] === "＋" ? +ex[1] + +ex[3] : +ex[1] - +ex[3]) !== +ex[4] || +ex[4] !== m[m.unknown]) return "式が ちがう";
      const reds = pr.answer.figure.items.filter((it) => it.color === RED).map((it) => Number(it.s)).sort((x, y) => x - y);
      if (reds.join() !== known.join()) return "図の 答えが ちがう";
      return null;
    }
  };

  // テープ図を 見て、たし算の 式 1つと ひき算の 式 2つ
  const relation = {
    id: "g2.relation",
    grade: 2,
    instruction: null,
    defaults: { max: 50 },
    levels: { basic: { max: 40 }, normal: { max: 70 }, challenge: { max: 99 } },
    generate(rng, p) {
      for (let t = 0; t < 200; t++) {
        const a = rng.int(11, p.max), b = rng.int(6, p.max), c = a + b;
        if (c > 99 + (p.max > 90 ? 100 : 0) || a === b) continue;
        const sc = { whole: "{全部|ぜんぶ}", parts: ["{赤|あか}", "{白|しろ}"], unit: "こ" };
        const d = { whole: c, p1: a, p2: b };
        const ans = [`${a}＋${b}＝${c}`, `${c}－${b}＝${a}`, `${c}－${a}＝${b}`];
        return {
          key: `rl:${a}:${b}`,
          text: "{赤|あか}い{玉|たま}と{白|しろ}い{玉|たま}があります。{下|した}の{図|ず}を{見|み}て、たし{算|ざん}の{式|しき}を1つ、ひき{算|ざん}の{式|しき}を2つ{書|か}きましょう。",
          figure: tape(sc, d, d),
          answer: { display: `たし{算|ざん} ${ans[0]}　ひき{算|ざん}① ${ans[1]}　ひき{算|ざん}② ${ans[2]}`, value: ans },
          workspace: { type: "lines", wideLabel: true, labels: ["たし{算|ざん}", "ひき{算|ざん}①", "ひき{算|ざん}②"] },
          meta: { a, b }
        };
      }
      throw new Error("式の かんけいの 問題が つくれない");
    },
    verify(pr) {
      const { a, b } = pr.meta, c = a + b;
      for (const e of pr.answer.value) {
        const m = /(\d+)([＋－])(\d+)＝(\d+)/.exec(e);
        if (!m || (m[2] === "＋" ? +m[1] + +m[3] : +m[1] - +m[3]) !== +m[4]) return "式が なりたたない";
        if ([+m[1], +m[3], +m[4]].sort((x, y) => x - y).join() !== [a, b, c].sort((x, y) => x - y).join()) return "図の 数で ない";
      }
      return null;
    }
  };

  // 答えの たしかめ(ひき算 → たし算、たし算 → ひき算)。まちがいも まぜる
  const checkCalc = {
    id: "g2.checkCalc",
    grade: 2,
    instruction: "{次|つぎ}の{計算|けいさん}の{答|こた}えを、たしかめの{式|しき}でたしかめましょう。{答|こた}えが{正|ただ}しければ○、まちがっていれば{正|ただ}しい{答|こた}えを{書|か}きましょう。",
    defaults: { ops: ["sub"], max: 99 },
    levels: { basic: { ops: ["sub"], max: 99 }, normal: { ops: ["sub", "add"], max: 99 }, challenge: { ops: ["sub", "add"], max: 199 } },
    generate(rng, p) {
      for (let t = 0; t < 200; t++) {
        const op = rng.pick(p.ops), wrong = rng.chance(0.4);
        let a, b, r, shown, chk;
        if (op === "sub") {
          a = rng.int(31, p.max); b = rng.int(12, Math.min(a - 8, 99)); r = a - b;
          shown = wrong ? r + rng.pick([-10, 10, -1, 1, 2]) : r;
          if (shown <= 0) continue;
          chk = `${shown}＋${b}＝${shown + b}`;
        } else {
          a = rng.int(12, 89); b = rng.int(12, 89); r = a + b;
          if (r > p.max) continue;
          shown = wrong ? r + rng.pick([-10, 10, -1, 1]) : r;
          chk = `${shown}－${b}＝${shown - b}`;
        }
        const res = shown === r ? "○" : String(r);
        return {
          key: `cc:${op}:${a}:${b}:${shown}`,
          text: `${a}${op === "sub" ? "－" : "＋"}${b}＝${shown}`,
          answer: { display: `たしかめ ${chk}　${res === "○" ? "○" : `{正|ただ}しい{答|こた}え ${res}`}`, value: { r, shown } },
          workspace: { type: "lines", labels: ["たしかめ", "○か{答|こた}え"] },
          meta: { op, a, b, shown }
        };
      }
      throw new Error("たしかめの 問題が つくれない");
    },
    verify(pr, p) {
      const { op, a, b, shown } = pr.meta, r = op === "sub" ? a - b : a + b;
      if (!p.ops.includes(op) || pr.answer.value.r !== r) return "答えが ちがう";
      const m = /たしかめ (\d+)([＋－])(\d+)＝(\d+)/.exec(pr.answer.display);
      if (!m || +m[1] !== shown || +m[3] !== b || (m[2] === "＋" ? shown + b : shown - b) !== +m[4]) return "たしかめの 式が ちがう";
      if ((+m[4] === a) !== (shown === r)) return "○×が ちがう";
      return null;
    }
  };

  // 文を 読んで 正しい 式を えらぶ
  const exprPick = {
    id: "g2.exprPick",
    grade: 2,
    instruction: null,
    defaults: { kinds: ["joinStart", "sepStart", "joinChange"], max: 60 },
    levels: {
      basic: { kinds: ["joinResult", "joinStart", "sepResult"], max: 50 },
      normal: { kinds: ["joinStart", "joinChange", "sepStart", "sepChange"], max: 80 },
      challenge: { kinds: ["joinStart", "joinChange", "sepStart", "sepChange"], max: 99 }
    },
    generate(rng, p) {
      for (let t = 0; t < 100; t++) {
        const d = makeScene(rng, p);
        const known = ["whole", "p1", "p2"].filter((k) => k !== d.unknown).map((k) => d[k]);
        const [x, y] = known[0] >= known[1] ? known : [known[1], known[0]];
        // まちがえやすい 式:文に 出た じゅんに たす・ひく
        const right = d.unknown === "whole" ? `${d.p1}＋${d.p2}` : `${d.whole}－${d.unknown === "p1" ? d.p2 : d.p1}`;
        const opts = rng.shuffle([...new Set([right, `${x}＋${y}`, `${x}－${y}`])]);
        const vals = opts.map((e) => { const m = /(\d+)([＋－])(\d+)/.exec(e); return m[2] === "＋" ? +m[1] + +m[3] : +m[1] - +m[3]; });
        if (vals.filter((v) => v === d.ans).length !== 1) continue;
        const letter = KANA[opts.indexOf(right)];
        return {
          key: `ep:${d.idx}:${d.whole}:${d.p1}:${d.p2}:${opts.join(",")}`,
          softKey: `s${d.idx}`,
          text: `${fill(d.sc.text, d.vars)}[[br]]{正|ただ}しい{式|しき}を{下|した}から{記号|きごう}でえらんで、{答|こた}えをもとめましょう。`,
          figure: { type: "table", head: KANA.slice(0, opts.length), rows: [opts] },
          answer: { display: `{記号|きごう} ${letter}　{答|こた}え ${d.ans}${d.sc.unit}`, value: { letter, ans: d.ans } },
          workspace: { type: "lines", labels: ["{記号|きごう}", "{答|こた}え"] },
          meta: { idx: d.idx, whole: d.whole, p1: d.p1, p2: d.p2, unknown: d.unknown, opts }
        };
      }
      throw new Error("式を えらぶ 問題が つくれない");
    },
    verify(pr, p) {
      const m = pr.meta, ans = m[m.unknown];
      if (m.p1 + m.p2 !== m.whole) return "数が あわない";
      const vals = m.opts.map((e) => { const q = /(\d+)([＋－])(\d+)/.exec(e); return q[2] === "＋" ? +q[1] + +q[3] : +q[1] - +q[3]; });
      const ok = m.opts.filter((e, i) => vals[i] === ans);
      if (ok.length !== 1) return "答えに なる 式が 1つで ない";
      if (pr.answer.value.letter !== KANA[m.opts.indexOf(ok[0])] || pr.answer.value.ans !== ans) return "記号が ちがう";
      if (!p.kinds.includes(SCENES4[m.idx].kind)) return "場面が はんいの そと";
      return null;
    }
  };

  return [tapeFill, relation, checkCalc, exprPick];
})();
