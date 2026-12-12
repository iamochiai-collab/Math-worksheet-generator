// 週の アイデア(2026/12/12 先生 OK「木曜の アイデアの 1〜8」。算数は 1〜4)
//  - t.exchange  お金の りょうがえ(100円は 10円が なんまい? 表と しきで。コインの 絵は つかわない)
//  - t.thermo    おんどけいを よもう(1めもり 1℃・2℃)
//  - t.clothes   きおんで ふくを えらぼう(天気よほうの きおん → 3つの ふくから ○)
//  - t.calRead   カレンダーを よもう(なんようび・なんにちあと・らいしゅう・ついたちの よみかた)
//  3「数字の ない とけい」は template の clockItems と CLOCK_OPTS(dial)
var gradeTopicAdds = typeof gradeTopicAdds !== "undefined" ? gradeTopicAdds : [];
(() => {
  const RED = "#d7263d";
  const line = (x1, y1, x2, y2, o = {}) => ({ t: "line", x1, y1, x2, y2, w: 0.5, cap: "butt", lead: true, ...o });
  const rect = (x, y, w, h, o = {}) => ({ t: "poly", pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], w: 0.5, fill: "none", lead: true, ...o });
  const txt = (x, y, s, size, o = {}) => ({ t: "text", x, y, s: String(s), size, halo: false, ...o });
  const key = (x, y, s, size = 5.6, o = {}) => txt(x, y, s, size, { color: RED, bold: true, ...o });
  const ring = (cx, cy, r, o = {}) => ({ t: "circle", cx, cy, r, w: 0.7, color: RED, fill: "none", lead: true, ...o });
  const rr = (x, y, w, h, r) => ({ t: "path", d: `M${x + r} ${y} H${x + w - r} A${r} ${r} 0 0 1 ${x + w} ${y + r} V${y + h - r} A${r} ${r} 0 0 1 ${x + w - r} ${y + h} H${x + r} A${r} ${r} 0 0 1 ${x} ${y + h - r} V${y + r} A${r} ${r} 0 0 1 ${x + r} ${y} Z`, w: 0.5, fill: "none", lead: true });
  const draw = (W, H, items, o = {}) => ({ type: "draw", w: W, h: H, items: items.filter(Boolean), scaleK: 1, ...o });
  const pick = (p, k, def) => p[k] && p[k] !== "auto" ? p[k] : def;
  const L3 = (a, b, c) => ({ basic: a, normal: b, challenge: c });
  const yen = (v) => `${v}円`;

  // ===================== お金の りょうがえ =====================
  // [もとの お金, かえる お金]。n = A ÷ B
  const EX_SMALL = [[10, 1], [5, 1], [10, 5], [50, 10], [50, 5], [100, 10], [100, 50], [500, 100], [500, 50], [1000, 100], [1000, 500], [5000, 1000], [10000, 1000], [10000, 5000]];
  const EX_BIG = [[100, 1], [100, 5], [500, 10], [1000, 10], [1000, 50], [5000, 100], [5000, 500], [10000, 100], [10000, 500]];
  // 2しゅるいに かえる:A を C 1まいと、のこりを B に
  const EX_MIX = [[1000, 500, 100], [100, 50, 10], [500, 100, 50], [10000, 5000, 1000], [1000, 500, 50], [50, 10, 5], [5000, 1000, 500]];
  const BILL = (v) => v >= 1000;
  const EX_LV = { basic: { mode: "small", rev: 0, given: 2 }, normal: { mode: "small", rev: 0.35, given: 1 }, challenge: { mode: "big", rev: 0.2, given: 1 } };
  const tExchange = {
    id: "t.exchange",
    instruction: null,
    defaults: { set: "basic" },
    levels: { basic: { set: "basic" }, normal: { set: "normal" }, challenge: { set: "challenge" } },
    generate(rng, p) {
      const L = EX_LV[p.set] || EX_LV.basic;
      const range = pick(p, "money", "all");
      const okPair = (arr) => arr.filter((x) => range !== "coin" || !x.some(BILL));
      const siki = pick(p, "siki", "off") === "on";
      let mode = L.mode;
      if (mode === "big" && rng.chance(0.35)) mode = "mix";
      let A, B, C = 0, rev = false;
      if (mode === "mix") {
        const c = rng.pick(okPair(EX_MIX).length ? okPair(EX_MIX) : EX_MIX);
        [A, C, B] = c;
      } else {
        const pool = okPair(mode === "big" ? EX_BIG : EX_SMALL);
        [A, B] = rng.pick(pool.length ? pool : EX_SMALL);
        rev = rng.chance(L.rev);
      }
      const n = (A - C) / B;
      const tableOn = mode !== "mix" && n <= 10 && pick(p, "tbl", "on") === "on";
      const items = [], keys = [];
      let y = 2;
      // ひょう
      if (tableOn) {
        const LW = 32, cw = Math.min(14, 132 / n), RH = 10, x0 = 4;
        const fs = A >= 1000 ? (cw < 13 ? 2.9 : 3.2) : 3.6;
        items.push(rect(x0, y, LW + cw * n, RH * 2, { w: 0.7 }));
        items.push(line(x0, y + RH, x0 + LW + cw * n, y + RH, { w: 0.35 }), line(x0 + LW, y, x0 + LW, y + RH * 2, { w: 0.5 }));
        items.push(txt(x0 + LW / 2, y + RH / 2 + 1.3, `${yen(B)}の まいすう`, 3.3), txt(x0 + LW / 2, y + RH * 1.5 + 1.3, "ぜんぶで", 3.4));
        for (let k = 1; k <= n; k++) {
          const cx = x0 + LW + (k - 0.5) * cw;
          if (k < n) items.push(line(x0 + LW + k * cw, y, x0 + LW + k * cw, y + RH * 2, { w: 0.25 }));
          // ひっくりかえしの ときは まいすうを うめて、お金を かく
          items.push(txt(cx, y + RH / 2 + 1.3, `${k}まい`, Math.min(3.4, fs)));
          if (k <= Math.min(L.given, n - 1)) items.push(txt(cx, y + RH * 1.5 + 1.2, yen(B * k), fs));
          else keys.push(key(cx, y + RH * 1.5 + 1.2, yen(B * k), fs, { bold: false }));
        }
        y += RH * 2 + 6;
      }
      // しき
      if (siki) {
        items.push(txt(6, y + 7, "しき", 4.4, { anchor: "start" }), rect(22, y, 90, 11, { w: 0.6 }));
        const s = mode === "mix" ? `(${A}－${C})÷${B}＝${n}` : rev ? `${B}×${n}＝${A}` : `${A}÷${B}＝${n}`;
        keys.push(key(67, y + 7.8, s, 5));
        y += 16;
      }
      // こたえ
      items.push(txt(6, y + 7, "こたえ", 4.4, { anchor: "start" }), rect(28, y, 34, 11, { w: 0.8 }), txt(64, y + 7.5, rev ? "円" : "まい", 4.4, { anchor: "start" }));
      keys.push(key(45, y + 8, rev ? A : n, 6.2));
      y += 14;
      const nmA = BILL(A) ? `${yen(A)}さつ` : `${yen(A)}だま`, nmB = BILL(B) ? `${yen(B)}さつ` : `${yen(B)}だま`, nmC = C ? (BILL(C) ? `${yen(C)}さつ` : `${yen(C)}だま`) : "";
      const text = mode === "mix"
        ? `${nmA} 1まいを、${nmC} 1まいと ${nmB}に りょうがえします。${nmB}は なんまいに なりますか。`
        : rev ? `${nmB}が ${n}まい あります。ぜんぶで なん円ですか。${tableOn ? "ひょうを うめて こたえましょう。" : ""}`
          : `${nmA} 1まいを、ぜんぶ ${nmB}に りょうがえします。${nmB}は なんまいに なりますか。${tableOn ? "ひょうを うめて こたえましょう。" : ""}`;
      return {
        key: `ex:${A}:${B}:${C}:${rev ? 1 : 0}`,
        softKey: `ex:${A}:${B}`,
        text,
        noAnswerBox: true, paper: true, wide: true,
        figure: draw(172, y, items),
        answer: { display: "", figure: draw(172, y, [...items, ...keys]) },
        workspace: { type: "none" },
        meta: { A, B, C, n, rev, tableOn }
      };
    },
    verify(pr) {
      const { A, B, C, n, rev, tableOn } = pr.meta;
      const COINS = [1, 5, 10, 50, 100, 500, 1000, 5000, 10000];
      if (![A, B].every((v) => COINS.includes(v)) || C && !COINS.includes(C)) return "ない お金";
      if (!Number.isInteger(n) || n < 2 || B * n + C !== A) return "りょうがえが あわない";
      if (tableOn && n > 10) return "ひょうが ながすぎる";
      const ans = pr.answer.figure.items.filter((it) => it.color === RED && it.size >= 6).map((it) => it.s);
      if (!ans.includes(String(rev ? A : n))) return "こたえが ちがう";
      return null;
    }
  };

  // ===================== おんどけいを よもう =====================
  // たての くだ。1めもり 1℃(★1)・2℃(★2)。数字は 10ごと(★1 は 5の めもりを 長く)
  const TH_LV = { basic: { step: 1, lo: 0, hi: 40, mm: 1.5 }, normal: { step: 2, lo: -10, hi: 40, mm: 1.25 }, challenge: { step: 1, lo: -10, hi: 40, mm: 1.25 } };
  function thermoFig(v, L) {
    const items = [], cx = 18, top = 6, span = (L.hi - L.lo) * L.mm, bot = top + span, Y = (t) => bot - (t - L.lo) * L.mm;
    // くだと たま
    items.push({ t: "path", d: `M${cx - 3} ${bot + 3} V${top - 1} A3 3 0 0 1 ${cx + 3} ${top - 1} V${bot + 3}`, w: 0.6, fill: "white", lead: true });
    items.push({ t: "circle", cx, cy: bot + 7, r: 5, w: 0.6, fill: "white", lead: true });
    // えきの はしら(白黒でも 見える こい 灰色)
    items.push({ t: "circle", cx, cy: bot + 7, r: 3.6, w: 0, fill: "#555", lead: true });
    items.push({ t: "poly", pts: [[cx - 1.3, bot + 5], [cx + 1.3, bot + 5], [cx + 1.3, Y(v)], [cx - 1.3, Y(v)]], w: 0, fill: "#555", lead: true, tag: "liquid", value: v });
    // めもり(右)と 数字(左)
    for (let t = L.lo; t <= L.hi; t += L.step) {
      const big = t % 10 === 0, mid = !big && t % 5 === 0;
      items.push(line(cx + 3.4, Y(t), cx + 3.4 + (big ? 6 : mid ? 4.5 : 2.6), Y(t), { w: big ? 0.45 : mid ? 0.35 : 0.22 }));
      items.push(line(cx - 3.4, Y(t), cx - 3.4 - (big ? 3 : mid ? 2.2 : 1.3), Y(t), { w: big ? 0.45 : mid ? 0.35 : 0.22 }));
      if (big) items.push(txt(cx + 11, Y(t) + 1.3, t, 3.6, { anchor: "start" }));
    }
    items.push(txt(cx + 11, top - 3, "(℃)", 3, { anchor: "start" }));
    return { type: "draw", w: 40, h: bot + 13, items, scaleK: 1, meta: { v } };
  }
  const tThermo = {
    id: "t.thermo",
    instruction: "おんどけいは なん℃を さして いますか。",
    defaults: { set: "basic" },
    levels: { basic: { set: "basic" }, normal: { set: "normal" }, challenge: { set: "challenge" } },
    generate(rng, p) {
      const L = TH_LV[pick(p, "scale", p.set)] || TH_LV.basic;
      const minus = pick(p, "minus", "off") === "on" && L.lo < 0;
      let v;
      do v = rng.int(minus ? L.lo + 1 : Math.max(L.lo, 0) + 1, L.hi - 2); while ((v - L.lo) % L.step || p.set === "basic" && v % 5 === 0 && rng.chance(0.6));
      return {
        key: `th:${L.step}:${v}`,
        softKey: `th${Math.round(v / 5)}`,
        text: "",
        cols: 3,
        figure: thermoFig(v, L),
        answer: { display: `${v}℃`, value: v },
        meta: { v, step: L.step, lo: L.lo, hi: L.hi, mm: L.mm }
      };
    },
    verify(pr) {
      const { v, step, lo, hi, mm } = pr.meta;
      const liq = pr.figure.items.find((it) => it.tag === "liquid");
      if (!liq || liq.value !== v) return "えきが あわない";
      if (v <= lo || v >= hi) return "めもりの 外";
      const bot = 6 + (hi - lo) * mm;
      if (Math.abs(bot - (v - lo) * mm - liq.pts[2][1]) > 1e-6) return "えきの たかさが ちがう";
      if ((v - lo) % step) return "めもりの 上に ない";
      if (pr.answer.display !== `${v}℃`) return "こたえが ちがう";
      return null;
    }
  };

  // ===================== きおんで ふくを えらぼう =====================
  // 3つの ふくは いつも おなじ(はんそで/ながそでと うわぎ/コートと マフラー)。きおんは はっきり わかれる はんい
  const CL = [
    { id: "hot", name: "はんそでの シャツ", lo: 26, hi: 33 },
    { id: "mild", name: "ながそでと うわぎ", lo: 15, hi: 21 },
    { id: "cold", name: "コートと マフラー", lo: 0, hi: 8 }
  ];
  const WX = { hot: ["sunny", "はれ"], mild: ["cloudy", "くもり"], cold: ["snowy", "ゆき"] };
  // ふくの 絵(k = 大きさ。1 で はば 約30)
  function clothDraw(id, cx, cy, k = 0.78) {
    const P = (pts) => pts.map(([x, y], i) => `${i ? "L" : "M"}${(cx + x * k).toFixed(2)} ${(cy + y * k).toFixed(2)}`).join(" ") + " Z";
    const it = [], o = { w: 0.6, fill: "white", lead: true };
    if (id === "hot") {
      it.push({ t: "path", d: P([[-6, -10], [-13, -6], [-10, -1], [-7, -3], [-7, 11], [7, 11], [7, -3], [10, -1], [13, -6], [6, -10], [3, -8], [0, -7.5], [-3, -8]]), ...o });
    } else if (id === "mild") {
      it.push({ t: "path", d: P([[-6, -10], [-13, -5], [-15, 10], [-11, 10], [-8, -2], [-8, 11], [8, 11], [8, -2], [11, 10], [15, 10], [13, -5], [6, -10], [3, -8], [0, -7.5], [-3, -8]]), ...o });
      it.push(line(cx, cy - 7.5 * k, cx, cy + 11 * k, { w: 0.5 }));
    } else {
      it.push({ t: "path", d: P([[-6, -10], [-13, -5], [-15, 9], [-11, 9], [-9, -1], [-9, 13], [9, 13], [9, -1], [11, 9], [15, 9], [13, -5], [6, -10]]), ...o, fill: "#a8a8a8" });
      for (const d of [1, 5, 9]) it.push({ t: "circle", cx: cx + 3 * k, cy: cy + d * k, r: 0.8, w: 0, fill: "black", lead: true });
      // マフラー(くびに まいて、はしを 下に)
      it.push({ t: "path", d: P([[-7, -12], [7, -12], [7, -8], [-7, -8]]), w: 0.5, fill: "white", lead: true });
      it.push({ t: "path", d: P([[1, -8], [5, -8], [5, 3], [1, 3]]), w: 0.5, fill: "white", lead: true });
      for (const d of [-3, 0, 3]) it.push(line(cx + d * k, cy - 12 * k, cx + d * k, cy - 8 * k, { w: 0.35 }));
    }
    return it;
  }
  // 1まいに 何日ぶんも(rows。きまりは 5)。どの ふくも 1かいは こたえに なる
  const tClothes = {
    id: "t.clothes",
    instruction: null,
    defaults: {},
    generate(rng, p) {
      const n = Math.max(3, Math.min(5, Number(p.rows) || 5)), RH = 47;
      const ids = rng.shuffle([...CL.map((x) => x.id), ...Array.from({ length: n - 3 }, () => rng.pick(CL).id)]);
      const items = [], keys = [], rows = [];
      ids.forEach((cid, r) => {
        const c = CL.find((x) => x.id === cid), y = r * RH;
        const hi = rng.int(c.lo, c.hi), lo = Math.max(c.id === "cold" ? -3 : 0, hi - rng.int(5, 9));
        const order = rng.shuffle(CL.map((x) => x.id));
        const [ic, wn] = WX[c.id];
        rows.push({ id: c.id, hi, lo });
        items.push(txt(1, y + 23, `(${r + 1})`, 4.2, { anchor: "start" }));
        // てんきよほうの カード
        items.push(rr(10, y + 2, 52, 40, 3));
        items.push(txt(36, y + 9, "てんき よほう", 3.6, { bold: true }));
        const im = typeof illust === "function" ? illust(ic, 22, y + 26, 16) : null;
        items.push(im || txt(22, y + 27, wn, 4.4));
        items.push(txt(48, y + 21, `さいこう ${hi}℃`, 3.8, { bold: true }), txt(48, y + 30, `さいてい ${lo}℃`, 3.4), txt(48, y + 38.5, wn, 3.4));
        // ふく 3つ(カードは はば 32)
        order.forEach((id, j) => {
          const cx = 84 + j * 35;
          items.push(rr(cx - 16, y + 2, 32, 40, 3));
          // チャッピーの 絵(assets/illust/cloth-*.webp)。なければ 線で かいた ふく
          const im2 = typeof illust === "function" ? illust(`cloth-${id}`, cx, y + 17.5, 26) : null;
          if (im2) items.push(im2); else items.push(...clothDraw(id, cx, y + 17));
          const [l1, l2] = CL.find((x) => x.id === id).name.split(" ");
          items.push(txt(cx, y + 34.5, l1, 3.2), txt(cx, y + 39.5, l2, 3.2));
          if (id === c.id) keys.push({ ...ring(cx, y + 22, 17), tag: "pick", id, r });
        });
      });
      const H = n * RH;
      return {
        key: `cl:${rows.map((x) => `${x.id}${x.hi}`).join(":")}`,
        softKey: `cl:${ids.join("")}`,
        text: "その ひに きる ふくは どれが よいですか。○を つけましょう。",
        noAnswerBox: true, paper: true, wide: true,
        figure: draw(172, H, items),
        answer: { display: "", figure: draw(172, H, [...items, ...keys]) },
        workspace: { type: "none" },
        meta: { rows }
      };
    },
    verify(pr) {
      const { rows } = pr.meta;
      if (rows.length < 3 || !CL.every((c) => rows.some((x) => x.id === c.id))) return "ふくの しゅるいが そろって いない";
      for (const [r, x] of rows.entries()) {
        const c = CL.find((z) => z.id === x.id);
        if (x.hi < c.lo || x.hi > c.hi || x.lo > x.hi) return "きおんが はんいの 外";
        const k = pr.answer.figure.items.filter((it) => it.tag === "pick" && it.r === r);
        if (k.length !== 1 || k[0].id !== x.id) return "○が ちがう";
      }
      return null;
    }
  };

  // ===================== カレンダーを よもう =====================
  const DOW = ["にち", "げつ", "か", "すい", "もく", "きん", "ど"];
  const YOMI = { 1: "ついたち", 2: "ふつか", 3: "みっか", 4: "よっか", 5: "いつか", 6: "むいか", 7: "なのか", 8: "ようか", 9: "ここのか", 10: "とおか", 14: "じゅうよっか", 20: "はつか", 24: "にじゅうよっか" };
  // まちがえやすい よみかた(○を つける せんたくし)
  const YOMI_WRONG = { 1: ["いちにち", "いっか"], 2: ["ににち", "ふたか"], 3: ["さんにち", "みつか"], 4: ["よんにち", "しにち"], 5: ["ごにち", "いつつか"], 6: ["ろくにち", "むっか"], 7: ["ななにち", "しちにち"], 8: ["はちにち", "やっか"], 9: ["くにち", "きゅうにち"], 10: ["じゅうにち", "とおにち"], 14: ["じゅうよんにち", "じゅうしにち"], 20: ["にじゅうにち", "はたか"], 24: ["にじゅうよんにち", "にじゅうしにち"] };
  const CAL_LV = {
    basic: ["dow", "dow", "yomi", "tomorrow", "yesterday"],
    normal: ["dow", "after", "before", "nextweek", "lastweek", "yomi"],
    challenge: ["after2", "before2", "nextweek", "count", "dowOf", "yomi"]
  };
  const calMonth = (y, m) => ({ first: new Date(y, m - 1, 1).getDay(), days: new Date(y, m, 0).getDate() });
  const tCalRead = {
    id: "t.calRead",
    instruction: null,
    defaults: { set: "basic" },
    levels: { basic: { set: "basic" }, normal: { set: "normal" }, challenge: { set: "challenge" } },
    generate(rng, p) {
      const y = rng.pick([2026, 2027]), m = rng.int(1, 12), { first, days } = calMonth(y, m);
      const dowOf = (d) => (first + d - 1) % 7;
      const today = rng.int(8, days - 8);
      const pool = CAL_LV[p.set] || CAL_LV.basic;
      // 3つの とい(おなじ しゅるいは 2かいまで)
      const qs = [];
      let guard = 0;
      while (qs.length < 3 && guard++ < 200) {
        const t = rng.pick(pool);
        if (qs.filter((q) => q.t === t).length >= (t === "dow" ? 2 : 1)) continue;
        if (t === "yomi" && qs.some((q) => q.t === "yomi")) continue;
        let q = null;
        if (t === "dow") { const d = rng.int(2, days); if (!qs.some((x) => x.d === d)) q = { t, d, q: `${d}にちは なんようび ですか。`, a: DOW[dowOf(d)], u: "ようび" }; }
        if (t === "dowOf") { const w = rng.int(0, 6), list = []; for (let d = 1; d <= days; d++) if (dowOf(d) === w) list.push(d); const k = rng.int(1, 3); q = { t, d: list[k], q: `${k + 1}ばんめの ${DOW[w]}ようびは なんにち ですか。`, a: list[k], u: "にち" }; }
        if (t === "yomi") {
          const cand = Object.keys(YOMI).map(Number).filter((d) => d <= days);
          const d = rng.pick(cand);
          q = { t, d, q: `${d}にちの よみかたに ○を つけましょう。`, a: YOMI[d], choices: rng.shuffle([YOMI[d], ...YOMI_WRONG[d]]) };
        }
        if (t === "tomorrow") q = { t, q: "あしたは なんようび ですか。", a: DOW[(dowOf(today) + 1) % 7], u: "ようび", useToday: true };
        if (t === "yesterday") q = { t, q: "きのうは なんにち ですか。", a: today - 1, u: "にち", useToday: true };
        if (t === "after" || t === "after2") { const k = t === "after" ? rng.int(2, 6) : rng.int(7, 14); const d = rng.int(1, days - k); q = { t, q: `${d}にちの ${k}にち あとは なんにち ですか。`, a: d + k, u: "にち" }; }
        if (t === "before" || t === "before2") { const k = t === "before" ? rng.int(2, 6) : rng.int(7, 14); const d = rng.int(k + 1, days); q = { t, q: `${d}にちの ${k}にち まえは なんにち ですか。`, a: d - k, u: "にち" }; }
        if (t === "nextweek") { const w = rng.int(0, 6), base = today - dowOf(today), d = base + 7 + w; if (d <= days) q = { t, q: `らいしゅうの ${DOW[w]}ようびは なんにち ですか。`, a: d, u: "にち", useToday: true }; }
        if (t === "lastweek") { const w = rng.int(0, 6), base = today - dowOf(today), d = base - 7 + w; if (d >= 1) q = { t, q: `せんしゅうの ${DOW[w]}ようびは なんにち ですか。`, a: d, u: "にち", useToday: true }; }
        if (t === "count") { const w = rng.int(0, 6); let c = 0; for (let d = 1; d <= days; d++) if (dowOf(d) === w) c++; q = { t, q: `この つきに ${DOW[w]}ようびは なんかい ありますか。`, a: c, u: "かい" }; }
        if (q && !qs.some((x) => x.q === q.q)) qs.push(q);
      }
      const useToday = qs.some((q) => q.useToday);
      // カレンダーの 図
      const items = [], keys = [];
      const CW = 20, CH = 9, X0 = 16, Y0 = 2;
      const rows = Math.ceil((first + days) / 7);
      items.push(txt(X0, Y0 + 6, `${m}がつ`, 6, { anchor: "start", bold: true }));
      if (useToday) items.push(txt(X0 + 7 * CW, Y0 + 6, "◎は きょう", 3.6, { anchor: "end" }));
      const gy = Y0 + 10;
      items.push(rect(X0, gy, 7 * CW, 7 + rows * CH, { w: 0.8 }));
      DOW.forEach((w, i) => {
        items.push(rect(X0 + i * CW, gy, CW, 7, { w: 0, fill: i === 0 ? "#cfcfcf" : i === 6 ? "#e6e6e6" : "#f3f3f3" }));
        items.push(txt(X0 + i * CW + CW / 2, gy + 5, w, 3.6, { bold: i === 0 }));
      });
      for (let i = 1; i < 7; i++) items.push(line(X0 + i * CW, gy, X0 + i * CW, gy + 7 + rows * CH, { w: 0.3 }));
      for (let r = 0; r <= rows; r++) items.push(line(X0, gy + 7 + r * CH, X0 + 7 * CW, gy + 7 + r * CH, { w: r === 0 ? 0.6 : 0.3 }));
      for (let d = 1; d <= days; d++) {
        const i = first + d - 1, c = i % 7, r = Math.floor(i / 7);
        const cx = X0 + c * CW + CW / 2, cy = gy + 7 + r * CH + CH / 2;
        items.push(txt(cx, cy + 1.5, d, 4.2, { bold: c === 0 }));
        if (useToday && d === today) items.push({ t: "circle", cx, cy, r: 3.9, w: 0.5, fill: "none", lead: true }, { t: "circle", cx, cy, r: 3.2, w: 0.4, fill: "none", lead: true });
      }
      let yy = gy + 7 + rows * CH + 5;
      qs.forEach((q, i) => {
        items.push(txt(2, yy + 7.6, `(${i + 1}) ${q.q}`, 4.1, { anchor: "start" }));
        if (q.choices) {
          q.choices.forEach((c, j) => {
            const cx = 40 + j * 46;
            items.push(txt(cx, yy + 18, c, 4.4));
            if (c === q.a) { const rx = Math.max(6, c.length * 2.3 + 2), ry = 5.2, ey = yy + 16.6; keys.push({ t: "path", d: `M${cx - rx} ${ey} A${rx} ${ry} 0 1 0 ${cx + rx} ${ey} A${rx} ${ry} 0 1 0 ${cx - rx} ${ey}`, w: 0.7, color: RED, fill: "none", lead: true, tag: "q", i, val: c }); }
          });
          yy += 26;
        } else {
          items.push(rect(126, yy, 26, 11, { w: 0.8 }), txt(153.5, yy + 7.6, q.u, 4, { anchor: "start" }));
          keys.push({ ...key(139, yy + 8.4, q.a, 5.6), tag: "q", i, val: q.a });
          yy += 15;
        }
      });
      const H = yy + 1;
      return {
        key: `cal:${y}:${m}:${today}:${qs.map((q) => q.q).join("|")}`,
        softKey: `cal:${m}`,
        text: "カレンダーを みて こたえましょう。",
        noAnswerBox: true, paper: true, wide: true,
        figure: draw(172, H, items),
        answer: { display: "", figure: draw(172, H, [...items, ...keys]) },
        workspace: { type: "none" },
        meta: { y, m, today, qs: qs.map(({ t, q, a, choices }) => ({ t, q, a, choices })) }
      };
    },
    verify(pr) {
      const { y, m, today, qs } = pr.meta;
      if (qs.length !== 3) return "といが 3つ ない";
      const { first, days } = calMonth(y, m), dowOf = (d) => (first + d - 1) % 7;
      for (const q of qs) {
        let mm;
        if ((mm = /^(\d+)にちは なんようび/.exec(q.q)) && q.a !== DOW[dowOf(+mm[1])]) return "ようびが ちがう";
        if ((mm = /^(\d+)にちの (\d+)にち あと/.exec(q.q)) && (q.a !== +mm[1] + +mm[2] || q.a > days)) return "あとが ちがう";
        if ((mm = /^(\d+)にちの (\d+)にち まえ/.exec(q.q)) && (q.a !== +mm[1] - +mm[2] || q.a < 1)) return "まえが ちがう";
        if ((mm = /^らいしゅうの (.+)ようび/.exec(q.q)) && (q.a - today < 1 || q.a - today > 13 || DOW[dowOf(q.a)] !== mm[1] || Math.floor((first + q.a - 1) / 7) !== Math.floor((first + today - 1) / 7) + 1)) return "らいしゅうが ちがう";
        if ((mm = /^せんしゅうの (.+)ようび/.exec(q.q)) && (DOW[dowOf(q.a)] !== mm[1] || Math.floor((first + q.a - 1) / 7) !== Math.floor((first + today - 1) / 7) - 1)) return "せんしゅうが ちがう";
        if (q.t === "tomorrow" && q.a !== DOW[(dowOf(today) + 1) % 7]) return "あしたが ちがう";
        if (q.t === "yesterday" && q.a !== today - 1) return "きのうが ちがう";
        if (q.t === "yomi" && (!q.choices.includes(q.a) || new Set(q.choices).size !== 3)) return "よみかたの せんたくしが へん";
        if ((mm = /^この つきに (.+)ようびは/.exec(q.q))) { let c = 0; for (let d = 1; d <= days; d++) if (DOW[dowOf(d)] === mm[1]) c++; if (c !== q.a) return "かいすうが ちがう"; }
        if ((mm = /^(\d)ばんめの (.+)ようびは/.exec(q.q))) { const list = []; for (let d = 1; d <= days; d++) if (DOW[dowOf(d)] === mm[2]) list.push(d); if (list[+mm[1] - 1] !== q.a) return "なんばんめが ちがう"; }
      }
      const ks = pr.answer.figure.items.filter((it) => it.tag === "q");
      if (ks.length !== 3) return "こたえが 3つ ない";
      return null;
    }
  };

  tokushi.push(tExchange, tThermo, tClothes, tCalRead);

  // ===== 単元に 入れる =====
  const OPT = {
    money: { key: "money", label: "つかう お金", choices: [["auto", "おさつも"], ["coin", "こうか(コイン)だけ"]] },
    tbl: { key: "tbl", label: "ひょう", choices: [["auto", "あり(10まいまで の とき)"], ["off", "なし"]] },
    siki: { key: "siki", label: "しき", choices: [["auto", "なし"], ["on", "あり(÷・×)"]] },
    scale: { key: "scale", label: "1めもり", choices: [["auto", "★に合わせる"], ["basic", "1℃(0〜40℃)"], ["normal", "2℃(-10〜40℃)"], ["challenge", "1℃(-10〜40℃)"]] },
    minus: { key: "minus", label: "0℃より 下(マイナス)", choices: [["auto", "なし"], ["on", "あり"]] },
    calSet: { key: "set", label: "とい", choices: [["auto", "★に合わせる"], ["basic", "なんようび・あした・よみかた"], ["normal", "なんにち あと・らいしゅう"], ["challenge", "なんかい ある・なんばんめ"]] }
  };
  const exTopic = (lv, kinds = ["yoji"]) => ["t.exchange", lv, { label: "お金の りょうがえ", kinds, paper: true, options: [OPT.money, OPT.tbl, OPT.siki] }];
  const calTopic = (lv, kinds = ["yoji"]) => ["t.calRead", lv, { label: "カレンダーを よもう", kinds, paper: true, options: [OPT.calSet] }];
  const thTopic = (lv) => ["t.thermo", lv, { label: "おんどけいを よもう", kinds: ["figure"], options: [OPT.scale, OPT.minus] }];
  const clTopic = (lv, kinds = ["yoji"]) => ["t.clothes", lv, { label: "きおんで ふくを えらぼう", kinds, paper: true, onePage: true, options: [{ key: "rows", label: "1まいの かず", choices: [["auto", "5日ぶん"], ["4", "4日ぶん"], ["3", "3日ぶん"]] }] }];
  const S = (set) => ({ set });
  const stage = (k) => typeof tokushiStages !== "undefined" && tokushiStages.find((s) => s.key === k);
  const addFrom = (k, name, ...topics) => { const s = stage(k), u = s && s.units.find((x) => x.name === name); if (u) u.from.push(...topics); else console.warn("part8g: 単元が ない", k, name); };
  // お金
  addFrom(22, "お金", exTopic(L3(S("basic"), S("basic"), S("basic"))));
  addFrom(23, "お金", exTopic(L3(S("basic"), S("normal"), S("normal"))));
  addFrom(24, "お金と かいもの", exTopic(L3(S("basic"), S("normal"), S("challenge"))));
  addFrom(25, "かいもの", exTopic(L3({ set: "normal", siki: "on" }, { set: "challenge", siki: "on" }, { set: "challenge", siki: "on" })));
  // カレンダー:小学部3段階の とけい(s23-15)は 1年 g1-16 から 自動で 出る
  // 測定:おんど(あたらしい 単元)と とけいに カレンダー
  if (typeof sokuteiStage !== "undefined") {
    sokuteiStage.units.push({ name: "おんど", domain: "温度計", from: [thTopic(L3(S("basic"), S("normal"), S("challenge"))), clTopic(null)] });
    const u = sokuteiStage.units.find((x) => x.name === "とけい");
    if (u) u.from.push(calTopic(L3(S("basic"), S("normal"), S("challenge"))));
  }
  // 学年の 単元(kinds は figure)
  const G = (uid, ref, lv, o) => gradeTopicAdds.push([uid, { label: o.label, generator: ref, kinds: o.kinds || ["figure"], paper: o.paper, ...o.onePage ? { onePage: true } : {}, options: o.options, levels: lv }]);
  G("g2-05", "t.exchange", L3(S("basic"), S("normal"), S("normal")), { ...exTopic()[2], kinds: ["figure"] });
  G("g2-13", "t.exchange", L3(S("normal"), S("challenge"), S("challenge")), { ...exTopic()[2], kinds: ["figure"] });
  G("g1-16", "t.calRead", L3(S("basic"), S("basic"), S("normal")), { ...calTopic()[2], kinds: ["figure"] });
  G("g2-07", "t.calRead", L3(S("basic"), S("normal"), S("challenge")), { ...calTopic()[2], kinds: ["figure"] });
  G("g4-02", "t.thermo", L3(S("basic"), S("normal"), S("challenge")), { ...thTopic()[2], label: "温度計を読む" });
  G("g4-02", "t.clothes", null, { ...clTopic()[2], kinds: ["figure"] });
})();
