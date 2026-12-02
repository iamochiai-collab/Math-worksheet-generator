// 特別支援:おかねの しゅるい(はって むすぶ)。先生の 手づくりプリント(2026/12)を もとに。
// 左は わくに お金の 絵(先生の ねがいで ふつうは 絵 あり。「わくの 中」で からの わく(カードや 本物を はる)も えらべる)。
// 右は「10えん」などの 名前。左の ● から 右の ● へ せんで むすぶ。
// 答えの ページ:むすぶ 線(からの わくの ときは わくに 入れる お金も 赤で)。
// からの わくの ときは タブレットで とく には 出さない(pr.paper)。絵の ときは タブレットでも せんで むすべる。
(() => {
  const W = 172, RED = "#d7263d", GUIDE = "#9a9a9a";
  const SETS = {
    c3: [1, 10, 100],
    c6: [1, 5, 10, 50, 100, 500],
    bill: [1000, 5000, 10000],
    all: [1, 5, 10, 50, 100, 500, 1000, 5000, 10000]
  };
  // 出す お金:先生が えらんだもの(p.coins "1,10,100"。2つ いじょう)が あれば それ、なければ ★の しゅるい(p.set)
  const valsOf = (p) => {
    const c = String(p.coins || "").split(",").map(Number).filter((v) => COIN_D[v] || BILL[v]);
    return c.length >= 2 ? [...new Set(c)].sort((a, b) => a - b) : SETS[p.set] || SETS.c6;
  };
  const yenText = (v, style) => style === "kanji" ? `${v}円` : `${v}えん`;
  // お金の 絵(assets/money)。大きさは 本物と おなじ(こうか)・1/3(おさつ)を もとに、わくに 入るように そろえて ちぢめる
  const COIN_D = { 1: 20, 5: 22, 10: 23.5, 50: 21, 100: 22.6, 500: 26.5 };
  const BILL = { 1000: [50, 25.4], 5000: [52, 25.5], 10000: [53.3, 25.5] };
  const sizeOf = (v) => v >= 1000 ? BILL[v] : [COIN_D[v], COIN_D[v]];
  const hasImg = (v) => typeof MONEY_IMG !== "undefined" && MONEY_IMG[v] && !/^\{\{/.test(MONEY_IMG[v]);
  const box = (x, y, w, h) => ({ t: "poly", pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], w: 0.7, fill: "none", lead: true });
  const gen = {
    id: "t.moneyKind",
    instruction: null,
    defaults: { set: "c6", guide: "pic", yen: "hira" },
    levels: {
      basic: { set: "c3", guide: "pic", yen: "hira" },
      normal: { set: "c6", guide: "pic", yen: "hira" },
      challenge: { set: "all", guide: "pic", yen: "hira" }
    },
    generate(rng, p) {
      const vals = valsOf(p), n = vals.length;
      // 右(名前)も 左(わく)も ばらばらに。左と 右が おなじ じゅんに ならないように
      const right = rng.shuffle(vals.slice());
      let left = rng.shuffle(vals.slice());
      for (let t = 0; t < 20 && n > 1 && left.some((v, i) => v === right[i]); t++) left = rng.shuffle(vals.slice());
      // 1ぎょうの 高さ:少ない ときは 大きく(わくは 本物の 500円玉 26.5mm が 入る 大きさ)
      const RH = n <= 3 ? 66 : Math.min(52, Math.floor(236 / n));
      const pic = p.guide === "pic" && vals.every(hasImg);
      const bh = Math.min(RH - 6, 32), bw = vals.some((v) => v >= 1000) ? 58 : n > 6 ? 44 : 38, size = n > 7 ? 7.5 : 9;
      // こうか どうし・おさつ どうしは おなじ わりあいで ちぢめる(大きさの ちがいが わかるように)
      const kOf = (list) => Math.min(1, ...list.map((v) => Math.min((bw - 5) / sizeOf(v)[0], (bh - 4) / sizeOf(v)[1])));
      const kc = kOf(vals.filter((v) => v < 1000)), kb = kOf(vals.filter((v) => v >= 1000));
      const items = [], lDot = [], rDot = [];
      for (let i = 0; i < n; i++) {
        const cy = 3 + i * RH + RH / 2;
        items.push(box(14, cy - bh / 2, bw, bh));
        if (pic) {
          const v = left[i], k = v >= 1000 ? kb : kc, [w0, h0] = sizeOf(v), w = w0 * k, hh = h0 * k;
          items.push({ t: "image", href: MONEY_IMG[v], x: 14 + bw / 2 - w / 2, y: cy - hh / 2, w, h: hh });
        }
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
          ...pic ? [] : [{ t: "text", x: 14 + bw / 2, y: cy + 2.4, s: yenText(v, p.yen), size: n > 6 ? 5.5 : 6.5, color: c, bold: true, halo: false }],
          { t: "line", x1: lDot[i][0], y1: lDot[i][1], x2: rDot[j][0], y2: rDot[j][1], w: 1, color: c, lead: true, cap: "round", from: i, to: j }
        ];
      });
      const fig = (extra) => ({ type: "draw", w: W + 4, h, items: [...items, ...extra], scaleK: 1 });
      return {
        key: `mk:${left.join(",")}:${right.join(",")}`,
        softKey: `mk:${vals.join(",")}`,
        text: pic ? "おなじ おかねを せんで むすびましょう。" : "わくに はった おかねと おなじ ものを せんで むすびましょう。",
        figure: fig([]),
        answer: { display: "", figure: fig(ans(RED)) },
        workspace: { type: "none" },
        paper: !pic,
        meta: { left, right }
      };
    },
    verify(pr, p) {
      const { left, right } = pr.meta, vals = valsOf(p);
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
