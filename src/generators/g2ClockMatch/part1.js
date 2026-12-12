// 2年「時こくと時間」:何分前・何分後(線で むすぶ)(2026/12、先生の ねがい)。
//  - g2.clockMatchRel  今の 時こくと「1時間後」「30分前」などを 見て、その 時こくの とけいと 線で むすぶ
// 絵は 自分で かいた もの(テンプレートの clockItems)。答えは 赤い 線(タブレットでは 線で むすぶ)。
var g2ClockMatch = (() => {
  const RED = "#d7263d";
  // 2年で ならう 漢字には ふりがな(テンプレートの fun:ふん/ぷん)
  const fmt = (t) => {
    const h = Math.floor(((t % 720) + 720) % 720 / 60) || 12, m = ((t % 60) + 60) % 60;
    return m ? `${h}{時|じ}${m}${fun(m)}` : `${h}{時|じ}`;
  };
  const relLabel = (d) => {
    const a = Math.abs(d), h = Math.floor(a / 60), m = a % 60;
    return `${h ? `${h}{時間|じかん}` : ""}${m ? `${m}${fun(m)}` : ""}${d > 0 ? "{後|ご}" : "{前|まえ}"}`;
  };
  // 1まいに 1問。紙いっぱいに 大きく(scaleK 1 なので mm の まま)
  const W = 170, Y0 = 42, ROW = 32, RC = 13, LX = 17, LD = 76, RD = 128, CX = 154;

  const clockMatchRel = {
    id: "g2.clockMatchRel",
    grade: 2,
    instruction: null,
    defaults: { now: "30", deltas: [60, -60, 30, -30], n: 4, example: true },
    levels: {
      // ★ 今は ○時・○時30分。1時間・30分・2時間
      basic: { now: "30", deltas: [60, -60, 30, -30, 120, -120], n: 4, example: true },
      // ★★ 今は 5分ごと。15分・10分・20分 も
      normal: { now: "5", deltas: [60, -60, 30, -30, 15, -15, 10, -10, 20, -20, 120], n: 5, example: true },
      // ★★★ 40分・45分・1時間30分 なども。れい なし
      challenge: { now: "5", deltas: [60, -60, 30, -30, 15, -15, 20, -20, 25, -25, 40, -40, 45, -45, 50, -50, 90, -90], n: 5, example: false }
    },
    generate(rng, p) {
      clockColor(p);
      const n = Math.max(3, Math.min(5, Number(p.n) || 4));
      for (let tries = 0; tries < 400; tries++) {
        const h0 = rng.int(1, 12), m0 = p.now === "30" ? rng.pick([0, 30]) : rng.int(0, 11) * 5;
        const t0 = h0 * 60 + m0;
        const ds = rng.shuffle([...p.deltas]).slice(0, n);
        if (ds.length < n) continue;
        const res = ds.map((d) => (((t0 + d) % 720) + 720) % 720);
        // おなじ とけいに なる ものや 今と おなじ ものは だめ
        if (new Set(res).size !== n || res.includes(t0 % 720)) continue;
        // 右の とけいの ならび(左と おなじ じゅんには しない)
        const order = rng.shuffle(ds.map((_, i) => i));
        if (order.every((v, i) => v === i)) order.push(order.shift());
        // れいは 1ばん。1ばんが 右でも 1ばん上だと れいに ならないので ずらす
        if (p.example && order[0] === 0) { const k = order.indexOf(1); [order[0], order[k]] = [order[k], order[0]]; }
        const items = [];
        // 今の とけい(上の まん中)
        items.push({ t: "text", x: W / 2 - 21, y: 20.5, s: "{今|いま}", size: 7, anchor: "end", bold: true });
        items.push(...clockItems(W / 2, 19, 16.5, t0).map((it) => ({ ...it, g: "now" })));
        const lDot = [], rDot = [];
        ds.forEach((d, i) => {
          const y = Y0 + i * ROW + RC;
          items.push({ t: "text", x: 3, y: y + 2.2, s: `(${i + 1})`, size: 5.2, anchor: "start" });
          items.push({ t: "text", x: LX, y: y + 2.7, s: relLabel(d), size: 7.6, anchor: "start" });
          items.push({ t: "dot", x: LD, y, r: 2.4 });
          lDot.push([LD, y]);
        });
        order.forEach((di, j) => {
          const y = Y0 + j * ROW + RC;
          items.push({ t: "dot", x: RD, y, r: 2.4 });
          rDot.push([RD, y]);
          items.push(...clockItems(CX, y, RC, res[di]).map((it) => ({ ...it, g: `c${j}` })));
        });
        const line = (i, c) => {
          const j = order.indexOf(i);
          return { t: "line", x1: lDot[i][0], y1: lDot[i][1], x2: rDot[j][0], y2: rDot[j][1], w: 1.2, color: c, lead: true, cap: "round", from: i, to: j };
        };
        if (p.example) items.push({ t: "text", x: LD, y: lDot[0][1] - 4.4, s: "れい", size: 4.6, color: "#888", halo: false });
        const fig = (extra) => ({ type: "draw", w: W, h: Y0 + n * ROW + 1, items: [...items, ...extra], scaleK: 1 });
        return {
          key: `cmr:${t0}:${ds.join(",")}`,
          softKey: `cmr:${t0}`,
          text: `{今|いま}の　{時|じ}こくは　${fmt(t0)}です。[[br]]{下|した}の　{時|じ}こくの　とけいと　{線|せん}で　むすびましょう。`,
          figure: fig(p.example ? [line(0, "#c2c2c2")] : []),
          figCenter: true,
          noAnswerBox: true,
          answer: { display: ds.map((d, i) => `(${i + 1}) ${fmt(res[i])}`).join("　"), figure: fig(ds.map((_, i) => line(i, RED))) },
          workspace: { type: "none" },
          meta: { t0, ds, res, order }
        };
      }
      throw new Error("時こくが えらべない");
    },
    verify(pr, p) {
      const { t0, ds, res, order } = pr.meta;
      if (p.now === "30" && t0 % 30) return "今の 時こくが むずかしすぎる";
      if (t0 % 5) return "今の 時こくが 5分ごとで ない";
      for (const d of ds) if (!p.deltas.includes(d)) return "前・後の 時間が はんいの そと";
      const items = pr.answer.figure.items;
      const read = (g) => {
        const r = readClock({ items: items.filter((it) => it.g === g) });
        const m2 = Math.round(r.minute / 6) % 60, h = Math.floor((r.hour + 0.01) / 30) || 12;
        return (h % 12) * 60 + m2;
      };
      if (read("now") !== t0 % 720) return "今の とけいが ちがう";
      const lines = items.filter((it) => it.t === "line" && it.color === RED);
      if (lines.length !== ds.length) return "線の 数が ちがう";
      for (const ln of lines) {
        const want = (((t0 + ds[ln.from]) % 720) + 720) % 720;
        if (read(`c${ln.to}`) !== want % 720) return `むすぶ さきの とけいが ちがう (${ln.from + 1})`;
        if (res[order[ln.to]] !== want) return "ならびが ちがう";
      }
      if (new Set(res).size !== res.length) return "おなじ とけいが ある";
      return null;
    }
  };

  return [clockMatchRel];
})();
