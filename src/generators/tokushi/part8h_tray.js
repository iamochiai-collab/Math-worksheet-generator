// おぼんに おなじように ならべよう(2026/12/17 先生の 改善案「ばしょ・じゅんばん」)
//  - 上から 見た みほんの おぼん → 下の からの おぼん(おなじ 向き。てまえに「じぶん」)に、うつわを おなじ ばしょへ。
//  - ★1:まるい うつわと しかくい うつわ(2こ、4つの ばしょ。めじるしの 線 あり)
//  - ★2:大きい まる・小さい まる・しかく(3こ、4つの ばしょ)。おなじ まるでも 大小を 見わける
//  - ★3:大まる・小まる・しかく・ながい さら(4こ、6つの ばしょ)
//  - いちばん 下に きりとる うつわカード(みほんと おなじ 大きさ)。おうちの 食器で やっても よい。
//  - 絵は この アプリで かいた かんたんな かたち(よそから もってきた 絵は つかわない)。
var gradeTopicAdds = typeof gradeTopicAdds !== "undefined" ? gradeTopicAdds : [];
(() => {
  const RED = "#d7263d", GRAY = "#9e9e9e";
  const txt = (x, y, s, size, o = {}) => ({ t: "text", x, y, s: String(s), size, halo: false, ...o });
  const draw = (W, H, items) => ({ type: "draw", w: W, h: H, items: items.filter(Boolean), scaleK: 1 });
  const pick = (p, key, def) => p[key] && p[key] !== "auto" ? p[key] : def;
  // かどの まるい 四角(path)
  const rr = (x, y, w, h, r) => `M${x + r},${y} H${x + w - r} A${r},${r} 0 0 1 ${x + w},${y + r} V${y + h - r} A${r},${r} 0 0 1 ${x + w - r},${y + h} H${x + r} A${r},${r} 0 0 1 ${x},${y + h - r} V${y + r} A${r},${r} 0 0 1 ${x + r},${y} Z`;
  // うつわ:かたちと 大きさ(mm)。まるは 半径、しかく・ながいは はば×たかさ
  const DISH = {
    big: { name: "大きい まるい おわん", kind: "round", r: 15 },
    small: { name: "小さい まるい おわん", kind: "round", r: 10 },
    square: { name: "しかくい おさら", kind: "rect", w: 25, h: 25 },
    long: { name: "ながい おさら", kind: "rect", w: 37, h: 17 }
  };
  // うつわの 絵(上から 見た かたち。ふちの 線と 中の 線)
  function dishItems(k, cx, cy, o = {}) {
    const d = DISH[k], color = o.color || "#000", key = !!o.key;
    const base = key ? { color, lead: false } : { lead: true };
    if (d.kind === "round") return [
      { t: "circle", cx, cy, r: d.r, w: key ? 0.9 : 0.8, fill: key ? "none" : "#f1f1f1", ...base },
      { t: "circle", cx, cy, r: d.r * 0.68, w: 0.45, fill: "none", ...base }
    ];
    return [
      { t: "path", d: rr(cx - d.w / 2, cy - d.h / 2, d.w, d.h, 3), w: key ? 0.9 : 0.8, fill: key ? "none" : "#f1f1f1", ...base },
      { t: "path", d: rr(cx - d.w / 2 + 3, cy - d.h / 2 + 3, d.w - 6, d.h - 6, 1.6), w: 0.45, fill: "none", ...base }
    ];
  }
  const LV = {
    basic: { dishes: ["big", "square"], cols: 2, guide: "on" },
    normal: { dishes: ["big", "small", "square"], cols: 2, guide: "off" },
    challenge: { dishes: ["big", "small", "square", "long"], cols: 3, guide: "off" }
  };
  const W = 176, TW = 138, TH = 76, TX = (W - TW) / 2;
  const tTray = {
    id: "t.tray",
    instruction: null,
    defaults: { set: "basic" },
    levels: { basic: { set: "basic" }, normal: { set: "normal" }, challenge: { set: "challenge" } },
    generate(rng, p) {
      const lv = LV[p.set] || LV.basic;
      const guide = pick(p, "guide", lv.guide) === "on";
      const cols = lv.cols, rows = 2, SW = TW / cols, SH = TH / rows;
      // うつわを ばしょ(2だん×cols)に おく。おなじ ばしょには 1つ
      const slots = rng.shuffle(Array.from({ length: rows * cols }, (_, i) => i)).slice(0, lv.dishes.length);
      const place = lv.dishes.map((k, i) => ({ k, s: slots[i], r: Math.floor(slots[i] / cols), c: slots[i] % cols }));
      const center = (y0, q) => [TX + (q.c + 0.5) * SW, y0 + (q.r + 0.5) * SH];
      const items = [], keys = [];
      const tray = (y0, label, withDishes) => {
        items.push(txt(TX - 4, y0 - 8, label, 4.2, { bold: true, anchor: "start" }));
        // おぼん:そとの ふちと うちがわ
        items.push({ t: "path", d: rr(TX - 4, y0 - 4, TW + 8, TH + 8, 6), w: 1.1, fill: "#faf6ee", lead: true });
        items.push({ t: "path", d: rr(TX, y0, TW, TH, 3.5), w: 0.5, fill: "none", lead: true });
        if (!withDishes && guide) {
          // めじるし:ばしょを わける うすい 点線
          for (let c = 1; c < cols; c++) items.push({ t: "line", x1: TX + c * SW, y1: y0 + 2, x2: TX + c * SW, y2: y0 + TH - 2, w: 0.4, color: GRAY, dash: "dash", lead: true });
          items.push({ t: "line", x1: TX + 2, y1: y0 + SH, x2: TX + TW - 2, y2: y0 + SH, w: 0.4, color: GRAY, dash: "dash", lead: true });
        }
        if (withDishes) for (const q of place) items.push(...dishItems(q.k, ...center(y0, q)));
        else for (const q of place) keys.push(...dishItems(q.k, ...center(y0, q), { key: true, color: RED }));
        // てまえ(じぶんの がわ)
        items.push(txt(W / 2, y0 + TH + 10, "▲ じぶん(てまえ)", 3.8, { anchor: "middle" }));
      };
      const Y1 = 14, Y2 = Y1 + TH + 28;
      tray(Y1, "みほん(うえから みた ところ)", true);
      tray(Y2, "ここに おこう", false);
      // きりとる カード(みほんと おなじ 大きさ)
      const CY = Y2 + TH + 24;
      items.push(txt(4, CY - 4, "✂ きりとって つかう カード(おうちの おさらで やっても いいです)", 3.8, { bold: true, anchor: "start" }));
      const cards = rng.shuffle(place.map((q) => q.k));
      const sz = (k) => DISH[k].kind === "round" ? [DISH[k].r * 2, DISH[k].r * 2] : [DISH[k].w, DISH[k].h];
      const gap = 10, totalW = cards.reduce((a, k) => a + sz(k)[0] + 6, 0) + gap * (cards.length - 1);
      let x = (W - totalW) / 2;
      const maxH = Math.max(...cards.map((k) => sz(k)[1])) + 6;
      for (const k of cards) {
        const [w, h] = sz(k), cx = x + (w + 6) / 2, cy = CY + maxH / 2;
        items.push(DISH[k].kind === "round"
          ? { t: "circle", cx, cy, r: w / 2 + 3, w: 0.5, dash: "dash", fill: "none", lead: true }
          : { t: "path", d: rr(cx - w / 2 - 3, cy - h / 2 - 3, w + 6, h + 6, 4), w: 0.5, dash: "dash", fill: "none", lead: true });
        items.push(...dishItems(k, cx, cy));
        x += w + 6 + gap;
      }
      const H = CY + maxH + 3;
      return {
        key: `tray:${p.set}:${guide ? 1 : 0}:${place.map((q) => `${q.k}@${q.s}`).join(",")}`,
        softKey: `tray:${p.set}`,
        text: "みほんと おなじ ばしょに、うつわを おきましょう。カードを きって はっても、おうちの おさらで やっても いいです。",
        noAnswerBox: true, paper: true, wide: true, figCenter: true,
        figure: draw(W, H, items),
        answer: { display: "", figure: draw(W, H, [...items, ...keys]) },
        workspace: { type: "none" },
        meta: { place, cols, cards }
      };
    },
    verify(pr) {
      const { place, cols, cards } = pr.meta;
      if (new Set(place.map((q) => q.s)).size !== place.length) return "おなじ ばしょに 2つ";
      if (place.some((q) => q.s < 0 || q.s >= cols * 2)) return "ばしょが ない";
      // うつわが ばしょに おさまる
      const SW = TW / cols, SH = TH / 2;
      for (const q of place) {
        const d = DISH[q.k], w = d.kind === "round" ? d.r * 2 : d.w, h = d.kind === "round" ? d.r * 2 : d.h;
        if (w > SW - 2 || h > SH - 2) return "うつわが 大きすぎる";
      }
      if ([...cards].sort().join() !== place.map((q) => q.k).sort().join()) return "カードが ちがう";
      return null;
    }
  };
  tokushi.push(tTray);
  // ようじ「うえ・した・みぎ・ひだり」(特別支援 小学部3段階「まえ・うしろ・うえ・した」にも 入る)
  gradeTopicAdds.push(["y-08", {
    label: "おぼんに おなじように ならべよう", generator: "t.tray", kinds: ["yoji"], paper: true, onePage: true, noAll: true,
    options: [{ key: "guide", label: "ばしょの めじるし(点線)", choices: [["auto", "★に合わせる(★1は あり)"], ["on", "あり"], ["off", "なし"]] }],
    levels: { basic: { set: "basic" }, normal: { set: "normal" }, challenge: { set: "challenge" } }
  }]);
})();
