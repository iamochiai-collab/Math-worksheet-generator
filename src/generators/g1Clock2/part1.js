// 1年 とけい(「なんじなんじはん」「なんじなんぷん」)を ふやした 生成器(2026/12)。
//  - g1.clockPickTime  とけいを 見て、ア・イ・ウ から ただしい じかんを えらぶ
//  - g1.clockPickClock じかんを 見て、4つの とけいから ただしい ものを えらぶ
//  - g1.clockTicks     大きな とけいの めもりは なんぷん(やじるしの さきの めもりを よむ)
// テンプレートの clockItems・hand・hourDeg・minuteDeg・timeText・fun2・at・TK_OK・tkOn・CLOCK_OPTS を つかう。
// 答えは 赤い まる(タブレットでは まるを タップ)・赤い 数字(数字ボタン)。
var g1Clock2 = (() => {
  const RED = "#d7263d", KANA = ["ア", "イ", "ウ"];
  // tk(時こくの むずかしさ)で 時こくを えらぶ
  function pickTime(rng, tk) {
    const ok = TK_OK[tk] || TK_OK[0];
    for (let t = 0; t < 500; t++) {
      const h = rng.int(1, 12), m = tk === "30" ? rng.pick([0, 30]) : tk === "0" ? 0 : rng.int(0, 59);
      if (tk !== "30" && !ok(m)) continue;
      return h * 60 + m;
    }
    return 3 * 60;
  }
  const tkOf = (p) => tkOn(p) ? p.tk : p.tkDef;
  const wrapH = (h) => ((h - 1 + 12) % 12) + 1;
  const label = (t, tk) => timeText(t, { han: tk === "0" || tk === "30" });

  // まちがえやすい じかん(じが 1つ ちがう・ふんの よみまちがい など)
  function distractors(rng, t, tk) {
    const h = Math.floor(t / 60), m = t % 60, out = new Set();
    const add = (hh, mm) => { const v = wrapH(hh) * 60 + ((mm % 60) + 60) % 60; if (v !== t) out.add(v); };
    if (tk === "0") { add(h + 1, 0); add(h - 1, 0); add(h + rng.pick([2, 3, 6]), 0); }
    else if (tk === "30") { add(h + 1, m); add(h - 1, m); add(h, m === 30 ? 0 : 30); add(h + 1, m === 30 ? 0 : 30); }
    else {
      add(h + 1, m); add(h - 1, m);
      if (m % 5 === 0 && m > 0) add(h, m / 5);      // はりの さす 数字を そのまま ふんに
      add(h, m + rng.pick(tk === "1" ? [-1, 1, 2, -2] : [-5, 5]));
      add(h + 1, m + rng.pick([-5, 5]));
    }
    return rng.shuffle([...out]);
  }

  // ===== じかんを えらぶ =====
  const clockPickTime = {
    id: "g1.clockPickTime",
    grade: 1,
    instruction: "ただしい　じかんに　○を　つけましょう。",
    defaults: { tkDef: "0" },
    levels: { basic: { tkDef: "0" }, normal: { tkDef: "30" }, challenge: { tkDef: "5" } },
    generate(rng, p) {
      clockColor(p);
      const tk = tkOf(p), t = pickTime(rng, tk), ds = distractors(rng, t, tk).slice(0, 2);
      if (ds.length < 2) return clockPickTime.generate(rng, { ...p, tk: tk === "0" ? "30" : tk });
      const opts = rng.shuffle([t, ...ds]), k = opts.indexOf(t);
      const R = 15, cx = R + 2, cy = R + 2, items = clockItems(cx, cy, R, t);
      const bx = cx + R + 6, bw = 42, bh = 9.4, gap = 1.6, y0 = cy - (3 * bh + 2 * gap) / 2;
      opts.forEach((v, i) => {
        const y = y0 + i * (bh + gap);
        items.push({ t: "poly", pts: [[bx, y], [bx + bw, y], [bx + bw, y + bh], [bx, y + bh]], w: 0.4, fill: "white", lead: true });
        items.push({ t: "text", x: bx + 2.5, y: y + bh / 2 + 1.5, s: `${KANA[i]}．`, size: 4.2, anchor: "start" });
        items.push({ t: "text", x: bx + bw - 2.5, y: y + bh / 2 + 1.5, s: label(v, tk), size: 4.2, anchor: "end" });
      });
      const fig = { type: "draw", w: bx + bw + 2, h: cy + R + 2, items };
      const ring = { t: "circle", cx: bx + bw / 2, cy: y0 + k * (bh + gap) + bh / 2, r: bw / 2 + 0.6, w: 0.7, color: RED, fill: "none" };
      return {
        key: `cpt:${t}:${opts.join(",")}`,
        softKey: `t${t}`,
        text: "", cols: 2, noAnswerBox: true,
        figure: fig,
        answer: { display: `${KANA[k]}　${label(t, tk)}`, value: t, figure: { ...fig, items: [...items, ring] } },
        workspace: { type: "none" },
        meta: { t, opts, tk }
      };
    },
    verify(pr) {
      const { t, opts, tk } = pr.meta;
      const r = readClock(pr.figure);
      const m = Math.round(r.minute / 6) % 60, h = Math.floor((r.hour + 0.01) / 30) || 12;
      if (h * 60 + m !== t) return "はりと じかんが あわない";
      if (opts.filter((v) => v === t).length !== 1 || new Set(opts.map((v) => label(v, tk))).size !== 3) return "えらぶ じかんが おかしい";
      if (tk !== "30" && !TK_OK[tk](m)) return "むずかしさが ちがう";
      return null;
    }
  };

  // ===== とけいを えらぶ =====
  // 時計を 針の 角度で かく(まちがいの 時計は 針を すこし ずらす)
  function clockAt(cx, cy, R, hd, md) {
    const items = clockItems(cx, cy, R, 0, { hour: false, minute: false });
    const fs = 2.7, bigL = R * 0.12, numR = R - 0.4 - bigL - 0.5 - fs * 0.5, lenM = numR - fs * 0.62 - 0.3;
    const center = items.pop();
    items.push(hand(cx, cy, hd, lenM * 0.64, 1, "hour"), hand(cx, cy, md, lenM, 0.45, "minute"), center);
    return items;
  }
  function wrongClocks(rng, t, tk) {
    const h = Math.floor(t / 60) % 12, m = t % 60, hd = hourDeg(t), md = minuteDeg(t), out = [];
    const add = (a, b) => { const k = `${Math.round(a) % 360}:${Math.round(b) % 360}`; if (k !== `${Math.round(hd) % 360}:${Math.round(md) % 360}` && !out.some((o) => o.k === k)) out.push({ hd: (a + 360) % 360, md: (b + 360) % 360, k }); };
    add(md, hd);                                   // ながい はりと みじかい はりが 反対
    add(hd + 30, md); add(hd - 30, md);            // みじかい はりが 1つ ずれる
    if (m > 0) add(h * 30, md);                    // みじかい はりが 数字に ぴったり(はんの とき など)
    if (tk === "0") add(hd, 180);                  // ○じはん
    else add(hd, (md + rng.pick([30, -30, 60])) % 360);
    if (tk !== "0" && tk !== "30" && m % 5 === 0 && m > 0) add(hd, (m / 5) * 6);   // 「45ふん → 9ふん」の とけい
    return rng.shuffle(out);
  }
  const clockPickClock = {
    id: "g1.clockPickClock",
    grade: 1,
    instruction: "ただしい　じかんを　さした　とけいに　○を　つけましょう。",
    defaults: { tkDef: "0" },
    levels: { basic: { tkDef: "0" }, normal: { tkDef: "30" }, challenge: { tkDef: "5" } },
    generate(rng, p) {
      clockColor(p);
      const tk = tkOf(p), t = pickTime(rng, tk), ws = wrongClocks(rng, t, tk).slice(0, 3);
      if (ws.length < 3) return clockPickClock.generate(rng, p);
      const all = rng.shuffle([{ hd: hourDeg(t), md: minuteDeg(t), ok: true }, ...ws]), k = all.findIndex((c) => c.ok);
      const R = 13.5, lw = 28, gap = 6, items = [];
      items.push({ t: "text", x: 2, y: R + 3.5, s: label(t, tk), size: 5.2, anchor: "start", bold: true });
      all.forEach((c, i) => items.push(...clockAt(lw + i * (2 * R + gap) + R, R + 1.5, R, c.hd, c.md)));
      const fig = { type: "draw", w: lw + 4 * (2 * R + gap), h: 2 * R + 3, items };
      const ring = { t: "circle", cx: lw + k * (2 * R + gap) + R, cy: R + 1.5, r: R + 1.6, w: 0.8, color: RED, fill: "none" };
      return {
        key: `cpc:${t}:${all.map((c) => c.k || "ok").join(",")}`,
        softKey: `t${t}`,
        text: "", cols: 1, noAnswerBox: true,
        figure: fig,
        answer: { display: `${k + 1}ばんめ`, value: k, figure: { ...fig, items: [...items, ring] } },
        workspace: { type: "none" },
        meta: { t, tk, all: all.map((c) => [c.hd, c.md]), k }
      };
    },
    verify(pr) {
      const { t, all, k } = pr.meta;
      const ok = all.filter(([a, b]) => Math.abs(a - hourDeg(t)) < 0.01 && Math.abs(b - minuteDeg(t)) < 0.01);
      if (ok.length !== 1 || Math.abs(all[k][0] - hourDeg(t)) > 0.01) return "ただしい とけいが 1つで ない";
      const keys = all.map(([a, b]) => `${Math.round(a)}:${Math.round(b)}`);
      if (new Set(keys).size !== 4) return "おなじ とけいが ある";
      return null;
    }
  };

  // ===== めもりは なんぷん =====
  const clockTicks = {
    id: "g1.clockTicks",
    grade: 1,
    instruction: "やじるしの　さきの　めもりは　なんぷんでしょう。",
    defaults: { mode: "5", n: 8 },
    levels: { basic: { mode: "5", n: 8 }, normal: { mode: "mix", n: 10 }, challenge: { mode: "1", n: 10 } },
    generate(rng, p) {
      for (let t = 0; t < 400; t++) {
        const pool = p.mode === "5" ? [...Array(12).keys()].map((i) => i * 5) : p.mode === "1" ? [...Array(60).keys()].filter((m) => m % 5) : [...Array(60).keys()];
        // となりの やじるしと 4めもり いじょう はなす
        const picks = [];
        for (const m of rng.shuffle(pool)) {
          if (picks.every((q) => Math.min(Math.abs(q - m), 60 - Math.abs(q - m)) >= (p.mode === "5" ? 5 : 4))) picks.push(m);
          if (picks.length === p.n) break;
        }
        if (picks.length < p.n) continue;
        if (p.mode === "mix" && picks.filter((m) => m % 5).length < 4) continue;
        picks.sort((a, b) => a - b);
        // 答えの 四角は 1年生が 2けたを 書ける 大きさ(29×13)。やじるしの しっぽの すぐ 外に 四角の ふちが くるように おく
        const R = 48, cx = 86, cy = 72, items = clockItems(cx, cy, R, 0, { hour: false, minute: false }), keys = [];
        const bw = 29, bh = 13, tail = R + 9, rects = [];
        for (const m of picks) {
          const [x1, y1] = at(cx, cy, m * 6, R + 1.2), [x2, y2] = at(cx, cy, m * 6, tail);
          items.push({ t: "line", x1: x2, y1: y2, x2: x1, y2: y1, w: 0.6, lead: true });
          const ang = m * 6 * Math.PI / 180, ux = Math.sin(ang), uy = -Math.cos(ang);
          items.push({ t: "poly", pts: [[x1, y1], [x1 + ux * 2.6 - uy * 1.3, y1 + uy * 2.6 + ux * 1.3], [x1 + ux * 2.6 + uy * 1.3, y1 + uy * 2.6 - ux * 1.3]], w: 0, fill: "black", lead: true });
          const half = Math.min(Math.abs(ux) > 1e-6 ? bw / 2 / Math.abs(ux) : 1e9, Math.abs(uy) > 1e-6 ? bh / 2 / Math.abs(uy) : 1e9);
          const [bx, by] = at(cx, cy, m * 6, tail + 0.6 + half);
          rects.push([bx, by]);
          items.push({ t: "poly", pts: [[bx - bw / 2, by - bh / 2], [bx + bw / 2, by - bh / 2], [bx + bw / 2, by + bh / 2], [bx - bw / 2, by + bh / 2]], w: 0.5, fill: "white", lead: true });
          items.push({ t: "text", x: bx + bw / 2 - 1.3, y: by + bh / 2 - 1.6, s: fun2(m), size: 3.4, anchor: "end" });
          keys.push({ t: "text", x: bx - 4, y: by + 2.2, s: String(m), size: 6.4, color: RED, bold: true, anchor: "middle" });
        }
        // 四角どうしが かさならない(1.5mm あける)
        if (rects.some(([ax, ay], i) => rects.some(([bx2, by2], j) => j > i && Math.abs(ax - bx2) < bw + 1.5 && Math.abs(ay - by2) < bh + 1.5))) continue;
        const fig = { type: "draw", w: 172, h: 144, items, scaleK: 1 };
        return {
          key: `ctk:${p.mode}:${picks.join(",")}`,
          softKey: picks.join(","),
          text: "", noAnswerBox: true, wide: true, figCenter: true,
          figure: fig,
          answer: { display: picks.map((m) => `${m}${fun2(m)}`).join("　"), value: picks, figure: { ...fig, items: [...items, ...keys] } },
          workspace: { type: "none" },
          meta: { picks }
        };
      }
      throw new Error("めもりの 問題が つくれない");
    },
    verify(pr, p) {
      const { picks } = pr.meta;
      if (picks.length !== p.n) return "やじるしの 数が ちがう";
      if (p.mode === "5" && picks.some((m) => m % 5)) return "5ふんごとで ない";
      if (p.mode === "1" && picks.some((m) => m % 5 === 0)) return "1ぷんごとで ない";
      for (let i = 0; i < picks.length; i++) for (let j = i + 1; j < picks.length; j++) {
        const d = Math.abs(picks[i] - picks[j]);
        if (Math.min(d, 60 - d) < 4) return "やじるしが ちかすぎる";
      }
      return null;
    }
  };

  // ===== どちらが はやい・はやい じゅん(2026/12/19、ほかの 算数プリントを 参考に。絵と 文は オリジナル)=====
  //  あさの じかん(6じ〜11じ)の とけいを くらべる。2つ:はやい ほうに ○、3つ:はやい じゅんに 1・2・3
  const clockOrder = {
    id: "g1.clockOrder",
    grade: 1,
    instruction: "あさの　じかんを　くらべましょう。",
    defaults: { tkDef: "0", n: 2 },
    levels: { basic: { tkDef: "0", n: 2 }, normal: { tkDef: "30", n: 2 }, challenge: { tkDef: "30", n: 3 } },
    generate(rng, p) {
      clockColor(p);
      const tk = tkOf(p), n = p.n || 2, ts = [];
      for (let g = 0; ts.length < n && g < 400; g++) {
        const t0 = pickTime(rng, tk), t = rng.int(6, 11) * 60 + (t0 % 60);
        if (!ts.includes(t)) ts.push(t);
      }
      const R = 13, cw = 2 * R + 10, items = [], keys = [];
      ts.forEach((t, i) => {
        const cx = 5 + i * cw + cw / 2, cy = 8 + R;
        items.push({ t: "text", x: cx, y: 5, s: KANA[i], size: 4.6, bold: true });
        items.push(...clockItems(cx, cy, R, t));
        const rank = ts.filter((u) => u < t).length;
        if (n === 2) { if (rank === 0) keys.push({ t: "circle", cx, cy, r: R + 2.6, w: 0.8, color: RED, fill: "none" }); }
        else {
          const by = cy + R + 3;
          items.push({ t: "poly", pts: [[cx - 5, by], [cx + 5, by], [cx + 5, by + 9], [cx - 5, by + 9]], w: 0.5, fill: "white", lead: true });
          keys.push({ t: "text", x: cx, y: by + 6.8, s: String(rank + 1), size: 5.4, bold: true, color: RED });
        }
      });
      const W = 10 + n * cw, H = n === 2 ? 8 + 2 * R + 4 : 8 + 2 * R + 14;
      const fig = { type: "draw", w: W, h: H, items };
      const order = [...ts].sort((a2, b2) => a2 - b2).map((t) => KANA[ts.indexOf(t)]);
      return {
        key: `cor:${n}:${ts.join(",")}`,
        softKey: `cor:${n}`,
        text: n === 2 ? "はやい ほうに ○" : "はやい じゅんに 1・2・3",
        cols: n === 2 ? 2 : 1, noAnswerBox: true,
        figure: fig,
        answer: { display: n === 2 ? `${order[0]}(${label(Math.min(...ts), tk)})` : order.join("→"), figure: { ...fig, items: [...items, ...keys] } },
        workspace: { type: "none" },
        meta: { ts, n }
      };
    },
    verify(pr) {
      const { ts, n } = pr.meta;
      if (ts.length !== n || new Set(ts).size !== n) return "じかんが たりない・おなじ";
      if (ts.some((t) => t < 360 || t >= 720)) return "あさの じかんで ない";
      return null;
    }
  };
  // 1年「なんじなんじはん」「なんじなんぷん」の さいごに 足す(さいごなので 番号は かわらない)
  var gTA = typeof gradeTopicAdds !== "undefined" ? gradeTopicAdds : (gradeTopicAdds = []);
  const tkOpt = (cs) => [{ key: "tk", label: "時こく", choices: cs }, CLOCK_ROOM_OPT];
  gTA.push(["g1-08", { label: "どちらが はやい", generator: "g1.clockOrder", kinds: ["figure", "test"], defCount: 4, options: tkOpt([["auto", "★に合わせる"], ["0", "ちょうど"], ["30", "なんじはん まで"]]), levels: { basic: { tkDef: "0", n: 2 }, normal: { tkDef: "30", n: 2 }, challenge: { tkDef: "30", n: 3 } } }]);
  gTA.push(["g1-16", { label: "どちらが はやい", generator: "g1.clockOrder", kinds: ["figure", "test"], defCount: 4, options: tkOpt([["auto", "★に合わせる"], ["15", "15ふんごと"], ["5", "5ふんごと"], ["1", "1ぷんごと"]]), levels: { basic: { tkDef: "15", n: 2 }, normal: { tkDef: "5", n: 2 }, challenge: { tkDef: "5", n: 3 } } }]);
  return [clockPickTime, clockPickClock, clockTicks, clockOrder];
})();
