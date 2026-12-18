// おぼんに おなじように ならべよう(2026/12/17 先生の 改善案「ばしょ・じゅんばん」)
//  - 和の 食器は おく ばしょが きまっている(先生:「並び替えとかないやんな」)。ばしょは いつも おなじ:
//      おく:左=こばち(副菜)・まん中=たまごやき(副々菜)・右=さかな(主菜。あたまは 左)
//      てまえ:左=ごはん・右=みそしる
//      いちばん てまえ:おはし(よこむき、さきは 左。はしおきも 左)
//  - ★1:ごはん・みそしる・おはし(3つ)、★2:+さかな(4つ)、★3:一汁三菜+おはし(6つ)。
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
    rice: { name: "ごはん", img: "tray_rice", kind: "round", w: 32, h: 32, r: 1, c: 0 },
    soup: { name: "みそしる", img: "tray_soup", kind: "round", w: 33, h: 33, r: 1, c: 2 },
    fish: { name: "さかな", img: "tray_fish", kind: "rect", w: 50, h: 14.8, r: 0, c: 2 },
    kobachi: { name: "こばち", img: "tray_kobachi", kind: "round", w: 25, h: 25, r: 0, c: 0 },
    egg: { name: "たまごやき", img: "tray_egg", kind: "rect", w: 29, h: 29, r: 0, c: 1 },
    // おはしは 絵では なく 線で かく(r: 2 = いちばん てまえの ほそい ところ)
    hashi: { name: "おはし", kind: "hashi", w: 84, h: 8.5, r: 2, c: 1 }
  };
  const LV = {
    basic: { dishes: ["rice", "soup", "hashi"], guide: "on" },
    normal: { dishes: ["rice", "soup", "fish", "hashi"], guide: "off" },
    challenge: { dishes: ["rice", "soup", "fish", "kobachi", "egg", "hashi"], guide: "off" }
  };
  // おはし:さき(左)が ほそく、右が ふとい 2本。はしおきは 左。s は 大きさの 倍率
  const hashiItems = (cx, cy, s = 1) => {
    const L = DISH.hashi.w * s, x0 = cx - L / 2, x1 = cx + L / 2;
    const stick = (yc) => ({ t: "path", d: `M${x0},${yc - 0.5 * s} L${x1},${yc - 1.35 * s} L${x1},${yc + 1.35 * s} L${x0},${yc + 0.5 * s} Z`, w: 0.5, fill: "#fff", lead: true });
    return [
      { t: "path", d: rr(x0 + 8 * s, cy - 1.4 * s, 10 * s, 5.4 * s, 2.2 * s), w: 0.5, fill: "#e9e9e9", lead: true },
      stick(cy - 1.7 * s), stick(cy + 1.7 * s)
    ];
  };
  const illust = (k, cx, cy, s = 1) => {
    if (k === "hashi") return hashiItems(cx, cy, s);
    const d = DISH[k], w = d.w * s, h = d.h * s, il = typeof ILLUST !== "undefined" ? ILLUST[d.img] : null;
    if (!il) return d.kind === "round"
      ? { t: "circle", cx, cy, r: w / 2, w: 0.8, fill: "#fff", lead: true }
      : { t: "path", d: rr(cx - w / 2, cy - h / 2, w, h, 3 * s), w: 0.8, fill: "#fff", lead: true };
    return { t: "image", href: il.u, x: cx - w / 2, y: cy - h / 2, w, h };
  };
  // 答え(赤い わく)・カードの きりとり線
  const outline = (k, cx, cy, pad, o) => {
    const d = DISH[k];
    if (d.kind === "round") return { t: "circle", cx, cy, r: d.w / 2 + pad, fill: "none", ...o };
    return { t: "path", d: rr(cx - d.w / 2 - pad, cy - d.h / 2 - pad, d.w + pad * 2, d.h + pad * 2, (d.kind === "hashi" ? 2 : 3) + pad), fill: "none", ...o };
  };
  // おぼん:おく・てまえの 2だん(SH)と、いちばん てまえに おはしの だん(HS)。みほんは 小さく(MS 倍)、おく おぼんと カードは 1:1
  const W = 176, TW = 164, SH = 40, HS = 14, TH = SH * 2 + HS, SW = TW / 3, MS = 0.62;
  const cen = (k) => DISH[k].r === 2 ? [TW / 2, SH * 2 + HS / 2] : [(DISH[k].c + 0.5) * SW, (DISH[k].r + 0.5) * SH];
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
      // おぼんを (ox, oy) に s 倍で かく
      const tray = (oy, s, label, withDishes) => {
        const tw = TW * s, th = TH * s, ox = (W - tw) / 2, m = 3 * s;
        items.push(txt(ox - m, oy - m - 3, label, 4.2, { bold: true, anchor: "start" }));
        items.push({ t: "path", d: rr(ox - m, oy - m, tw + m * 2, th + m * 2, 6 * s), w: 1.1, fill: "#faf6ee", lead: true });
        items.push({ t: "path", d: rr(ox, oy, tw, th, 3.5 * s), w: 0.5, fill: "none", lead: true });
        if (!withDishes && guide) {
          for (const c of [1, 2]) items.push({ t: "line", x1: ox + c * SW * s, y1: oy + 2, x2: ox + c * SW * s, y2: oy + SH * 2 * s, w: 0.4, color: GRAY, dash: "dash", lead: true });
          for (const yy of [SH, SH * 2]) items.push({ t: "line", x1: ox + 2, y1: oy + yy * s, x2: ox + tw - 2, y2: oy + yy * s, w: 0.4, color: GRAY, dash: "dash", lead: true });
        }
        for (const k of lv.dishes) {
          const [cx, cy] = cen(k), X = ox + cx * s, Y = oy + cy * s;
          if (withDishes) items.push(...[].concat(illust(k, X, Y, s)));
          else keys.push(outline(k, X, Y, 0.6, { w: 1, color: RED }));
        }
        items.push(txt(W / 2, oy + th + m + 5, "▲ じぶん(てまえ)", 3.8, { anchor: "middle" }));
        return oy + th + m + 8;
      };
      let y = 8;
      if (model) y = tray(y, MS, "みほん(うえから みた ところ)", true) + 10;
      y = tray(y, 1, model ? "ここに おこう" : "おぼえている かな? ここに おこう", false) + 9;
      // きりとる カード:はばの 大きい じゅんに れつへ つめる(れつの 中の じゅんばんは ばらばら)
      items.push(txt(4, y - 3, "✂ きりとって つかう カード(おうちの しょっきで やっても いいです)", 3.8, { bold: true, anchor: "start" }));
      const gap = 5, cw = (k) => DISH[k].w + 6, rowW = (ks) => ks.reduce((a, k) => a + cw(k), 0) + gap * (ks.length - 1);
      const rows = [];
      for (const k of [...lv.dishes].sort((a, b) => cw(b) - cw(a))) {
        const row = rows.find((r) => rowW([...r, k]) <= W - 4);
        if (row) row.push(k); else rows.push([k]);
      }
      const cards = [];
      let cy0 = y;
      for (const r of rows) {
        const ks = rng.shuffle(r), rh = Math.max(...ks.map((k) => DISH[k].h)) + 6;
        let x = (W - rowW(ks)) / 2;
        for (const k of ks) {
          const cx = x + cw(k) / 2, cy = cy0 + rh / 2;
          items.push(outline(k, cx, cy, 3, { w: 0.5, dash: "dash", lead: true }));
          items.push(...[].concat(illust(k, cx, cy)));
          x += cw(k) + gap;
          cards.push(k);
        }
        cy0 += rh + 3;
      }
      const H = cy0;
      return {
        key: `tray:${p.set}:${guide ? 1 : 0}:${model ? 1 : 0}:${cards.join(",")}`,
        softKey: `tray:${p.set}:${model ? 1 : 0}`,
        text: model ? "みほんと おなじ ばしょに おきましょう。" : "おぼんの ただしい ばしょに おきましょう。",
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
      for (const k of dishes) if (DISH[k].r === 2 ? DISH[k].w > TW - 4 || DISH[k].h > HS - 2 : DISH[k].w > SW - 2 || DISH[k].h > SH - 2) return "食器が 大きすぎる";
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
