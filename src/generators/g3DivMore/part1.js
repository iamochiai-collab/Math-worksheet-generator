// 3年「わり算」を ふやした 生成器(九九で 答えを 見つける・0と 1の わり算・図を 見て 式)。
var g3DivMore = (() => {
  // わり算の 答えは わる数の だんの 九九で 見つける
  const divFact = {
    id: "g3.divFact",
    grade: 3,
    instruction: "□にあてはまる{数|かず}を{書|か}いて、わり{算|ざん}の{答|こた}えをもとめましょう。",
    defaults: { dMax: 5, both: false },
    levels: { basic: { dMax: 5, both: false }, normal: { dMax: 9, both: false }, challenge: { dMax: 9, both: true } },
    generate(rng, p) {
      const b = rng.int(2, p.dMax), q = rng.int(1, 9), a = b * q, flip = p.both && rng.chance(0.5);
      return {
        key: `df:${a}/${b}:${flip}`,
        text: `${a}÷${b}　→　${flip ? `□×${b}` : `${b}×□`}＝${a}　{答|こた}え □`,
        answer: { display: `${q}　${q}`, value: q },
        workspace: { type: "none" },
        meta: { a, b }
      };
    },
    verify(pr, p) {
      const { a, b } = pr.meta;
      if (b * pr.answer.value !== a || b > p.dMax || pr.answer.value > 9) return "答えが ちがう";
      return null;
    }
  };

  // a÷a・0÷a・a÷1 を まぜた わり算
  const divZeroOne = {
    id: "g3.divZeroOne",
    grade: 3,
    instruction: "{次|つぎ}の{計算|けいさん}をしましょう。",
    defaults: { special: 0.6 },
    levels: { basic: { special: 0.8 }, normal: { special: 0.6 }, challenge: { special: 0.5 } },
    generate(rng, p) {
      let a, b;
      if (rng.chance(p.special)) {
        const k = rng.pick(["same", "zero", "one"]);
        b = k === "one" ? 1 : rng.int(2, 9);
        a = k === "same" ? b : k === "zero" ? 0 : rng.int(2, 9);
      } else { b = rng.int(2, 9); a = b * rng.int(2, 9); }
      return { key: `dz:${a}/${b}`, text: `${a}÷${b}＝`, answer: { display: String(a / b), value: a / b }, workspace: { type: "none" }, meta: { a, b } };
    },
    verify(pr) {
      const { a, b } = pr.meta;
      if (b === 0 || a / b !== pr.answer.value || !Number.isInteger(pr.answer.value)) return "答えが ちがう";
      return null;
    }
  };

  // 図を 見て わり算の 式(1人分は いくつ/何人に 分けられる)
  const ITEMS = [["あめ", "こ"], ["クッキー", "まい"], ["おはじき", "こ"], ["いちご", "こ"]];
  function plates(k, q, mode) {
    const items = [], R = 1.9, gap = 4.6;
    if (mode === "share") {
      // k まいの おさらに q こずつ
      const pw = Math.max(18, Math.ceil(Math.sqrt(q)) * gap + 6), ph = 16;
      for (let i = 0; i < k; i++) {
        const x0 = 3 + i * (pw + 4);
        items.push({ t: "circle", cx: x0 + pw / 2, cy: 2 + ph / 2, r: Math.max(pw, ph) / 2 - 0.5, w: 0.4, fill: "none", lead: true });
        const cols = Math.ceil(Math.sqrt(q));
        for (let j = 0; j < q; j++) {
          const c = j % cols, r = Math.floor(j / cols), rows = Math.ceil(q / cols);
          items.push({ t: "circle", cx: x0 + pw / 2 + (c - (cols - 1) / 2) * gap, cy: 2 + ph / 2 + (r - (rows - 1) / 2) * gap, r: R, w: 0.3, fill: "gray", lead: true });
        }
      }
      return { type: "draw", w: 3 + k * (pw + 4) + 2, h: Math.max(pw, ph) + 5, items };
    }
    // q こずつ かこむ(k この まとまり)
    const per = q, gw = per * gap + 3;
    const perRow = Math.max(1, Math.floor(150 / (gw + 4)));
    for (let i = 0; i < k; i++) {
      const gx = 3 + (i % perRow) * (gw + 4), gy = 3 + Math.floor(i / perRow) * 11;
      items.push({ t: "poly", pts: [[gx, gy], [gx + gw, gy], [gx + gw, gy + 8], [gx, gy + 8]], w: 0.4, fill: "none", lead: true, dash: "dash" });
      for (let j = 0; j < per; j++) items.push({ t: "circle", cx: gx + 1.5 + gap / 2 + j * gap, cy: gy + 4, r: R, w: 0.3, fill: "gray", lead: true });
    }
    return { type: "draw", w: 3 + Math.min(k, perRow) * (gw + 4) + 2, h: 3 + Math.ceil(k / perRow) * 11 + 2, items };
  }
  const divPic = {
    id: "g3.divPic",
    grade: 3,
    instruction: null,
    defaults: { modes: ["share"], max: 5 },
    levels: { basic: { modes: ["share"], max: 5 }, normal: { modes: ["share", "group"], max: 6 }, challenge: { modes: ["share", "group"], max: 8 } },
    generate(rng, p) {
      const mode = rng.pick(p.modes), [it, u] = rng.pick(ITEMS);
      const k = rng.int(2, p.max), q = rng.int(2, p.max), N = k * q;
      const text = mode === "share"
        ? `${it}が${N}${u}あります。${k}{人|にん}で{同|おな}じ{数|かず}ずつ{分|わ}けると、1{人|にん}{分|ぶん}は{何|なん}${u}になりますか。{図|ず}を{見|み}て、{式|しき}と{答|こた}えを{書|か}きましょう。`
        : `${it}が${N}${u}あります。1{人|にん}に${q}${u}ずつ{分|わ}けると、{何人|なんにん}に{分|わ}けられますか。{図|ず}を{見|み}て、{式|しき}と{答|こた}えを{書|か}きましょう。`;
      const ans = mode === "share" ? `{式|しき} ${N}÷${k}＝${q}　{答|こた}え ${q}${u}` : `{式|しき} ${N}÷${q}＝${k}　{答|こた}え ${k}{人|にん}`;
      return {
        key: `dp:${mode}:${N}:${k}:${it}`,
        text,
        figure: plates(k, q, mode),
        answer: { display: ans, value: mode === "share" ? q : k },
        workspace: { type: "lines", labels: ["{式|しき}", "{答|こた}え"] },
        meta: { mode, k, q }
      };
    },
    verify(pr, p) {
      const { mode, k, q } = pr.meta;
      const dots = pr.figure.items.filter((x) => x.t === "circle" && x.fill === "gray").length;
      if (dots !== k * q) return "図の 数が ちがう";
      const m = /(\d+)÷(\d+)＝(\d+)/.exec(pr.answer.display);
      if (!m || +m[1] !== k * q || +m[1] / +m[2] !== +m[3] || +m[3] !== pr.answer.value) return "式が ちがう";
      if (!p.modes.includes(mode) || k > p.max || q > p.max) return "はんいの そと";
      return null;
    }
  };

  return [divFact, divZeroOne, divPic];
})();
