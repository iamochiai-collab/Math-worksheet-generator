// 特別支援:おかねの しゅるい(はって むすぶ)。先生の 手づくりプリント(2026/12)を もとに。
// 左は 何も かいていない わく(お金の カードや 本物の お金を はる/おく。マジックテープを つける ところ)。
// 右は「10えん」などの 名前。左の ● から 右の ● へ せんで むすぶ。お金の 絵は つかわない(先生の ねがい)。
// 答えの ページ:わくに 入れる お金(つくった ときに きめた じゅんばん)と、むすぶ 線。
// タブレットで とく には 出さない(わくが からっぽ なので)。
(() => {
  const W = 172, RED = "#d7263d", GUIDE = "#9a9a9a";
  const SETS = {
    c3: [1, 10, 100],
    c6: [1, 5, 10, 50, 100, 500],
    bill: [1000, 5000, 10000],
    all: [1, 5, 10, 50, 100, 500, 1000, 5000, 10000]
  };
  const yenText = (v, style) => style === "kanji" ? `${v}円` : `${v}えん`;
  const box = (x, y, w, h) => ({ t: "poly", pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], w: 0.7, fill: "none", lead: true });
  const gen = {
    id: "t.moneyKind",
    instruction: null,
    defaults: { set: "c6", guide: "none", yen: "hira" },
    levels: {
      basic: { set: "c3", guide: "none", yen: "hira" },
      normal: { set: "c6", guide: "none", yen: "hira" },
      challenge: { set: "all", guide: "none", yen: "hira" }
    },
    generate(rng, p) {
      const vals = SETS[p.set] || SETS.c6, n = vals.length;
      // 右(名前)も 左(わく)も ばらばらに。左と 右が おなじ じゅんに ならないように
      const right = rng.shuffle(vals.slice());
      let left = rng.shuffle(vals.slice());
      for (let t = 0; t < 20 && n > 1 && left.some((v, i) => v === right[i]); t++) left = rng.shuffle(vals.slice());
      // 1ぎょうの 高さ:少ない ときは 大きく(わくは 本物の 500円玉 26.5mm が 入る 大きさ)
      const RH = n <= 3 ? 66 : n <= 6 ? 38 : 27;
      const bh = Math.min(RH - 6, 32), bw = n > 6 ? 44 : 38, size = n > 6 ? 7.5 : 9;
      const items = [], lDot = [], rDot = [];
      for (let i = 0; i < n; i++) {
        const cy = 3 + i * RH + RH / 2;
        items.push(box(14, cy - bh / 2, bw, bh));
        items.push({ t: "dot", x: 14 + bw + 12, y: cy, r: 1.9 });
        lDot.push([14 + bw + 12, cy]);
        if (p.guide === "show") items.push({ t: "text", x: 14 + bw - 1.5, y: cy + bh / 2 - 1.5, s: yenText(left[i], p.yen), size: 3.2, anchor: "end", color: GUIDE, halo: false });
        items.push({ t: "dot", x: W - 50, y: cy, r: 1.9, color: RED });
        items.push({ t: "text", x: W - 43, y: cy + size * 0.36, s: yenText(right[i], p.yen), size, anchor: "start", bold: true, halo: false });
        rDot.push([W - 50, cy]);
      }
      const h = n * RH + 6;
      const ans = (c) => left.flatMap((v, i) => {
        const j = right.indexOf(v), cy = lDot[i][1];
        return [
          { t: "text", x: 14 + bw / 2, y: cy + 2.4, s: yenText(v, p.yen), size: n > 6 ? 5.5 : 6.5, color: c, bold: true, halo: false },
          { t: "line", x1: lDot[i][0], y1: lDot[i][1], x2: rDot[j][0], y2: rDot[j][1], w: 1, color: c, lead: true, cap: "round", from: i, to: j }
        ];
      });
      const fig = (extra) => ({ type: "draw", w: W + 4, h, items: [...items, ...extra], scaleK: 1 });
      return {
        key: `mk:${left.join(",")}:${right.join(",")}`,
        softKey: `mk:${vals.join(",")}`,
        text: "わくに はった おかねと おなじ ものを せんで むすびましょう。",
        figure: fig([]),
        answer: { display: "", figure: fig(ans(RED)) },
        workspace: { type: "none" },
        paper: true,
        meta: { left, right }
      };
    },
    verify(pr, p) {
      const { left, right } = pr.meta, vals = SETS[p.set] || SETS.c6;
      if (left.slice().sort((a, b) => a - b).join() !== vals.slice().sort((a, b) => a - b).join()) return "わくの お金が ちがう";
      if (right.slice().sort((a, b) => a - b).join() !== left.slice().sort((a, b) => a - b).join()) return "名前と わくの 数が ちがう";
      const lines = pr.answer.figure.items.filter((it) => it.t === "line" && it.color === RED);
      if (lines.length !== left.length) return "線の数が違う";
      for (const ln of lines) if (left[ln.from] !== right[ln.to]) return "ちがう 名前に むすんでいる";
      if (pr.figure.items.some((it) => it.color === RED && it.t !== "dot")) return "問題に 答えが 出ている";
      return null;
    }
  };
  tokushi.push(gen);
})();
