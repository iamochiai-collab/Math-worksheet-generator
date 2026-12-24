// 1年 デジタルの とけい(7:30)と はりの とけい(2026/12/24 先生)。
//  g1.clockDigital:上に はりの とけい。form=match(下の デジタルの とけいと 線で むすぶ)/write(下の □:□ に 数字で かく)
//  単元に 入れるのは tokushi/part8k_digital.js(いちばん うしろに 足して、前の 番号を かえない)
const DIGI_OPTS = [
  { key: "form", label: "かたち", choices: [["auto", "せんで むすぶ"], ["write", "□:□ に 数字で かく"]] },
  CLOCK_OPTS[0],
  CLOCK_OPTS.find((o) => o.key === "dial"),
  { key: "pairs", label: "1問の とけいの 数", num: true, choices: [["auto", "★に合わせる"], ["3", "3つ"], ["4", "4つ"]] },
  CLOCK_ROOM_OPT
];
const digiText = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
const clockDigital = (() => {
  const RED = "#d7263d", GRAY = "#c2c2c2", W = 150;
  const rect = (x, y, w, h, o = {}) => ({ t: "poly", pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], w: 0.6, fill: "white", lead: true, ...o });
  const txt = (x, y, s, size, o = {}) => ({ t: "text", x, y, s, size, halo: false, ...o });
  // おきどけいの 形の デジタルどけい(あしと わく)
  function digi(cx, y, w, h, s) {
    const em = [...s].reduce((a, c) => a + (c === ":" ? 0.32 : 0.58), 0), fs = Math.min(10, (w - 7) / em);
    return [
      rect(cx - w * 0.36, y + h - 1, 5, 3, { fill: "#8b919b", w: 0.4 }), rect(cx + w * 0.36 - 5, y + h - 1, 5, 3, { fill: "#8b919b", w: 0.4 }),
      { ...frame(cx - w / 2, y, w, h, 3), w: 0.9, fill: "#e3e6ea" }, rect(cx - w / 2 + 2, y + 2, w - 4, h - 4, { w: 0.35 }),
      txt(cx, y + h / 2 + fs * 0.36, s, fs, { bold: true, digi: true })
    ];
  }
  return {
    id: "g1.clockDigital",
    grade: 1,
    instruction: null,
    defaults: { tk: "30", pairs: 3, example: false, form: "match" },
    levels: {
      basic: { tk: "0", pairs: 3, example: true },
      normal: { tk: "30", pairs: 3, example: true },
      challenge: { tk: "30", pairs: 4, example: false }
    },
    generate(rng, p) {
      clockColor(p);
      const tk = TK_OK[p.tk] ? p.tk : "30", ok = TK_OK[tk], n = Number(p.pairs) === 4 ? 4 : 3, write = p.form === "write";
      const times = [];
      for (let k = 0; times.length < n && k < 3000; k++) {
        // おなじ「なんじ」や、7:05 の ような「0」の つく ふんも ときどき 出す
        const h = times.length && rng.chance(0.3) ? Math.floor(rng.pick(times) / 60) : rng.int(1, 12);
        const m = tk === "30" ? (rng.chance(0.5) ? 30 : 0) : tk !== "0" && rng.chance(0.2) ? rng.int(0, 9) : rng.int(0, 59);
        if (ok(m) && !times.includes(h * 60 + m)) times.push(h * 60 + m);
      }
      if (times.length < n) throw new Error("時こくが えらべない");
      const labels = rng.shuffle(times.map((_, i) => i));
      if (labels.every((v, i) => v === i)) labels.push(labels.shift());
      const example = !!p.example, colW = W / n, top = example ? 7 : 2, R = write ? Math.min(22, colW / 2 - 1.5) : Math.min(19, colW / 2 - 2.5);
      const items = [], keys = [], xs = times.map((_, i) => 2 + colW * (i + 0.5));
      if (example) items.push(txt(xs[0], 4.6, "れい", 4.2, { color: "#888" }));
      times.forEach((t, i) => items.push(...clockItems(xs[i], top + R, R, t).map((it) => ({ ...it, g: `c${i}` }))));
      const base = top + 2 * R;
      let H, shown = [];
      if (write) {
        // □:□(ふんの □は 2けた 書ける 大きさ)
        const bw = n === 4 ? 14.6 : 18, bh = n === 4 ? 14 : 16, gap = 5, y = base + 6;
        const nums = (i, color) => {
          const [h, m] = digiText(times[i]).split(":"), fs = bh * 0.66, yy = y + bh / 2 + fs * 0.36;
          return [txt(xs[i] - gap / 2 - bw / 2, yy, h, fs, { color, slot: i }), txt(xs[i] + gap / 2 + bw / 2, yy, m, fs, { color, slot: i })];
        };
        xs.forEach((cx, i) => {
          items.push(rect(cx - gap / 2 - bw, y, bw, bh), rect(cx + gap / 2, y, bw, bh));
          for (const d of [-0.18, 0.18]) items.push({ t: "circle", cx, cy: y + bh / 2 + bh * d, r: 0.9, w: 0, fill: "black", lead: true });
          keys.push(...nums(i, RED));
        });
        if (example) shown = nums(0, GRAY);
        H = y + bh + 2;
      } else {
        const d1 = base + 4, d2 = d1 + 22, w = Math.min(38, colW - 6), h = 17;
        xs.forEach((x) => items.push({ t: "dot", x, y: d1, r: 1.9 }));
        labels.forEach((ti, j) => items.push(...digi(xs[j], d2 + 3.5, w, h, digiText(times[ti])), { t: "dot", x: xs[j], y: d2, r: 1.9 }));
        const line = (i, color) => ({ t: "line", x1: xs[i], y1: d1, x2: xs[labels.indexOf(i)], y2: d2, w: 1, color, lead: true, cap: "round", from: i, to: labels.indexOf(i) });
        times.forEach((_, i) => keys.push(line(i, RED)));
        if (example) shown = [line(0, GRAY)];
        H = d2 + 3.5 + h + 4;
      }
      const fig = (extra) => ({ type: "draw", w: W + 4, h: H, items: [...items, ...extra], scaleK: 1 });
      return {
        key: `cdg:${write ? "w" : "m"}:${times.join(",")}:${labels.join("")}`,
        softKey: `cdg:${[...times].sort((a, b) => a - b).join(",")}`,
        text: write ? "とけいを よんで、□に すうじを かきましょう。" : "おなじ じかんの とけいを せんで むすびましょう。",
        noAnswerBox: true,
        figure: fig(shown),
        answer: { display: "", figure: fig(keys) },
        workspace: { type: "none" },
        meta: { times, labels, tk, write }
      };
    },
    verify(pr) {
      const { times, labels, tk, write } = pr.meta, items = pr.answer.figure.items;
      if (new Set(times).size !== times.length) return "おなじ 時こくが ある";
      const read = times.map((_, i) => {
        const r = readClock({ items: items.filter((it) => it.g === `c${i}`) });
        return `${Math.floor((r.hour + 0.01) / 30) || 12}:${String(Math.round(r.minute / 6) % 60).padStart(2, "0")}`;
      });
      for (let i = 0; i < times.length; i++) {
        if (!TK_OK[tk](times[i] % 60)) return "時こくの むずかしさが ちがう";
        if (read[i] !== digiText(times[i])) return `はりと 時こくが 合わない ${read[i]}`;
        if (write) {
          const s = items.filter((it) => it.slot === i && it.color === RED).map((it) => it.s).join(":");
          if (s !== read[i]) return "□の 答えが ちがう";
        }
      }
      if (write) return null;
      const cards = items.filter((it) => it.digi), lines = items.filter((it) => it.t === "line" && it.color === RED);
      if (lines.length !== times.length || cards.length !== labels.length) return "線の 数が ちがう";
      return lines.every((l) => cards[l.to].s === read[l.from]) ? null : "ちがう とけいに むすんで いる";
    }
  };
})();
g1Clock2.push(clockDigital);
