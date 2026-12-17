// おぼんに おなじように ならべよう(2026/12/17 先生の 改善案「ばしょ・じゅんばん」)
//  - 和の 食器は おく ばしょが きまっている(先生:「並び替えとかないやんな」)。ばしょは いつも おなじ:
//      おく:左=こばち(副菜)・まん中=たまごやき(副々菜)・右=さかな(主菜。あたまは 左)
//      てまえ:左=ごはん・右=みそしる
//  - ★1:ごはんと みそしる(2つ)、★2:+さかな(3つ)、★3:一汁三菜(5つ)。
//  - オプション みほん:あり(上から 見た みほんを 見て ならべる)/なし(おぼえて ならべる)。めじるしの 点線。
//  - 下に きりとる カード(みほんと おなじ 大きさ)。おうちの しょっきで やっても よい。
//  - 絵は 先生が ChatGPT で 作った 線画(assets/illust/tray_*.webp。まわりは とうめい)。答えは 赤い わく。
var gradeTopicAdds = typeof gradeTopicAdds !== "undefined" ? gradeTopicAdds : [];
(() => {
  const RED = "#d7263d", GRAY = "#9e9e9e";
  const txt = (x, y, s, size, o = {}) => ({ t: "text", x, y, s: String(s), size, halo: false, ...o });
  const draw = (W, H, items) => ({ type: "draw", w: W, h: H, items: items.filter(Boolean), scaleK: 1 });
  const pick = (p, key, def) => p[key] && p[key] !== "auto" ? p[key] : def;
  const rr = (x, y, w, h, r) => `M${x + r},${y} H${x + w - r} A${r},${r} 0 0 1 ${x + w},${y + r} V${y + h - r} A${r},${r} 0 0 1 ${x + w - r},${y + h} H${x + r} A${r},${r} 0 0 1 ${x},${y + h - r} V${y + r} A${r},${r} 0 0 1 ${x + r},${y} Z`;
  // 食器:絵の 名前・かたち・大きさ(mm)・おく ばしょ(r: 0=おく 1=てまえ、c: 0=左 1=まん中 2=右)
  const DISH = {
    rice: { name: "ごはん", img: "tray_rice", kind: "round", w: 26, h: 26, r: 1, c: 0 },
    soup: { name: "みそしる", img: "tray_soup", kind: "round", w: 27, h: 27, r: 1, c: 2 },
    fish: { name: "さかな", img: "tray_fish", kind: "rect", w: 42, h: 12.4, r: 0, c: 2 },
    kobachi: { name: "こばち", img: "tray_kobachi", kind: "round", w: 20, h: 20, r: 0, c: 0 },
    egg: { name: "たまごやき", img: "tray_egg", kind: "rect", w: 24, h: 24, r: 0, c: 1 }
  };
  const LV = {
    basic: { dishes: ["rice", "soup"], guide: "on" },
    normal: { dishes: ["rice", "soup", "fish"], guide: "off" },
    challenge: { dishes: ["rice", "soup", "fish", "kobachi", "egg"], guide: "off" }
  };
  const illust = (k, cx, cy) => {
    const d = DISH[k], il = typeof ILLUST !== "undefined" ? ILLUST[d.img] : null;
    if (!il) return d.kind === "round"
      ? { t: "circle", cx, cy, r: d.w / 2, w: 0.8, fill: "#fff", lead: true }
      : { t: "path", d: rr(cx - d.w / 2, cy - d.h / 2, d.w, d.h, 3), w: 0.8, fill: "#fff", lead: true };
    return { t: "image", href: il.u, x: cx - d.w / 2, y: cy - d.h / 2, w: d.w, h: d.h };
  };
  // 答え(赤い わく)・カードの きりとり線
  const outline = (k, cx, cy, pad, o) => {
    const d = DISH[k];
    return d.kind === "round"
      ? { t: "circle", cx, cy, r: d.w / 2 + pad, fill: "none", ...o }
      : { t: "path", d: rr(cx - d.w / 2 - pad, cy - d.h / 2 - pad, d.w + pad * 2, d.h + pad * 2, 3 + pad), fill: "none", ...o };
  };
  const W = 176, TW = 144, TH = 80, TX = (W - TW) / 2, SW = TW / 3, SH = TH / 2;
  const center = (y0, k) => [TX + (DISH[k].c + 0.5) * SW, y0 + (DISH[k].r + 0.5) * SH];
  const tTray = {
    id: "t.tray",
    instruction: null,
    defaults: { set: "basic" },
    levels: { basic: { set: "basic" }, normal: { set: "normal" }, challenge: { set: "challenge" } },
    generate(rng, p) {
      const lv = LV[p.set] || LV.basic;
      const guide = pick(p, "guide", lv.guide) === "on";
      const model = pick(p, "model", "on") !== "off";
      const items = [], keys = [];
      const tray = (y0, label, withDishes) => {
        items.push(txt(TX - 4, y0 - 8, label, 4.2, { bold: true, anchor: "start" }));
        items.push({ t: "path", d: rr(TX - 4, y0 - 4, TW + 8, TH + 8, 6), w: 1.1, fill: "#faf6ee", lead: true });
        items.push({ t: "path", d: rr(TX, y0, TW, TH, 3.5), w: 0.5, fill: "none", lead: true });
        if (!withDishes && guide) {
          for (const c of [1, 2]) items.push({ t: "line", x1: TX + c * SW, y1: y0 + 2, x2: TX + c * SW, y2: y0 + TH - 2, w: 0.4, color: GRAY, dash: "dash", lead: true });
          items.push({ t: "line", x1: TX + 2, y1: y0 + SH, x2: TX + TW - 2, y2: y0 + SH, w: 0.4, color: GRAY, dash: "dash", lead: true });
        }
        if (withDishes) for (const k of lv.dishes) items.push(illust(k, ...center(y0, k)));
        else for (const k of lv.dishes) keys.push(outline(k, ...center(y0, k), 0.6, { w: 1, color: RED }));
        items.push(txt(W / 2, y0 + TH + 10, "▲ じぶん(てまえ)", 3.8, { anchor: "middle" }));
      };
      let y = 14;
      if (model) { tray(y, "みほん(うえから みた ところ)", true); y += TH + 28; }
      tray(y, model ? "ここに おこう" : "おぼえている かな? ここに おこう", false);
      // きりとる カード(ならびは ばらばら)
      const CY = y + TH + 24;
      items.push(txt(4, CY - 4, "✂ きりとって つかう カード(おうちの しょっきで やっても いいです)", 3.8, { bold: true, anchor: "start" }));
      const cards = rng.shuffle([...lv.dishes]);
      const gap = 7, rowW = (ks) => ks.reduce((a, k) => a + DISH[k].w + 6, 0) + gap * (ks.length - 1);
      // 1れつに 入らなければ 2れつ
      const rows = rowW(cards) <= W - 4 ? [cards] : [cards.slice(0, Math.ceil(cards.length / 2)), cards.slice(Math.ceil(cards.length / 2))];
      let cy0 = CY;
      for (const ks of rows) {
        const rh = Math.max(...ks.map((k) => DISH[k].h)) + 6;
        let x = (W - rowW(ks)) / 2;
        for (const k of ks) {
          const cx = x + (DISH[k].w + 6) / 2, cy = cy0 + rh / 2;
          items.push(outline(k, cx, cy, 3, { w: 0.5, dash: "dash", lead: true }));
          items.push(illust(k, cx, cy));
          x += DISH[k].w + 6 + gap;
        }
        cy0 += rh + 4;
      }
      const H = cy0;
      const names = lv.dishes.map((k) => DISH[k].name).join("・");
      return {
        key: `tray:${p.set}:${guide ? 1 : 0}:${model ? 1 : 0}:${cards.join(",")}`,
        softKey: `tray:${p.set}:${model ? 1 : 0}`,
        text: model
          ? `みほんと おなじ ばしょに、${names}を おきましょう。カードを きって おいても、おうちの しょっきで やっても いいです。`
          : `${names}を、おぼんの ただしい ばしょに おきましょう。カードを きって おいても、おうちの しょっきで やっても いいです。`,
        noAnswerBox: true, paper: true, wide: true, figCenter: true,
        figure: draw(W, H, items),
        answer: { display: "", figure: draw(W, H, [...items, ...keys]) },
        workspace: { type: "none" },
        meta: { dishes: lv.dishes, cards }
      };
    },
    verify(pr) {
      const { dishes, cards } = pr.meta;
      // ばしょが かさならない・ばしょに おさまる・カードが そろっている
      const pos = dishes.map((k) => `${DISH[k].r}${DISH[k].c}`);
      if (new Set(pos).size !== pos.length) return "おなじ ばしょに 2つ";
      for (const k of dishes) if (DISH[k].w > SW - 2 || DISH[k].h > SH - 2) return "食器が 大きすぎる";
      if ([...cards].sort().join() !== [...dishes].sort().join()) return "カードが ちがう";
      // ごはんは 左てまえ、しるは 右てまえ
      if (DISH.rice.r !== 1 || DISH.rice.c !== 0 || DISH.soup.r !== 1 || DISH.soup.c !== 2) return "ごはん・しるの ばしょ";
      return null;
    }
  };
  tokushi.push(tTray);
  gradeTopicAdds.push(["y-08", {
    label: "おぼんに おなじように ならべよう", generator: "t.tray", kinds: ["yoji"], paper: true, onePage: true, noAll: true,
    options: [
      { key: "model", label: "みほん", choices: [["on", "あり(みて ならべる)"], ["off", "なし(おぼえて ならべる)"]] },
      { key: "guide", label: "ばしょの めじるし(点線)", choices: [["auto", "★に合わせる(★1は あり)"], ["on", "あり"], ["off", "なし"]] }
    ],
    levels: { basic: { set: "basic" }, normal: { set: "normal" }, challenge: { set: "challenge" } }
  }]);
})();
