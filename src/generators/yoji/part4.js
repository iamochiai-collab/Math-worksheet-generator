// すうじと よみかた(いち・に…、よん/し・なな/しち・きゅう/く)(26/12/24 先生。ようじ・小学部1段階むけ)
//  y.numYomi       せんで むすぶ(★3 は 20まで。かんすうじ ― すうじ ― よみかた)
//  y.numYomiWrite  ますに かく(★1 なぞる・★2 1字めだけ・★3 20までと かんすうじ)
(() => {
  const W = 172, RED = "#d7263d", GRAY = "#c2c2c2";
  const MAIN = ["", "いち", "に", "さん", "よん", "ご", "ろく", "なな", "はち", "きゅう"], ALT = { 4: "し", 7: "しち", 9: "く" }, KAN = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
  const compose = (n, one) => n === 20 ? "にじゅう" : n === 10 ? "じゅう" : (n > 10 ? "じゅう" : "") + one(n % 10);
  const mainOf = (n) => compose(n, (d) => MAIN[d]), hasAlt = (n) => !!ALT[n % 10], altOf = (n) => compose(n, (d) => ALT[d] || MAIN[d]);
  const kanOf = (n) => n === 20 ? "二十" : (n >= 10 ? "十" : "") + KAN[n % 10];
  // その 数の よみかた(yomi:both どちらも/main よん・なな・きゅう/alt し・しち・く)
  const yomis = (n, yomi) => !hasAlt(n) ? [mainOf(n)] : yomi === "main" ? [mainOf(n)] : yomi === "alt" ? [altOf(n)] : [mainOf(n), altOf(n)];
  const rect = (x, y, w, h, o = {}) => ({ t: "poly", pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], w: 0.6, fill: "white", lead: true, ...o });
  const txt = (x, y, s, size, o = {}) => ({ t: "text", x, y, s: String(s), size, halo: false, ...o });
  const circ = (cx, cy, r) => ({ t: "circle", cx, cy, r, w: 0.7, fill: "white", lead: true });
  const draw = (h, items) => ({ type: "draw", w: W + 4, h, items, scaleK: 1 });
  const kanOn = (p) => p.kan === "on" || (p.kan !== "off" && !!p.kanDef);
  const maxOf = (p) => Number(p.max) || p.maxDef;

  const numYomi = {
    id: "y.numYomi",
    instruction: null,
    defaults: { maxDef: 5, k: 4, kanDef: false, example: true },
    levels: { basic: { maxDef: 5, k: 4, example: true }, normal: { maxDef: 10, k: 5, example: true }, challenge: { maxDef: 20, k: 5, kanDef: true, example: false } },
    generate(rng, p, ctx) {
      const max = maxOf(p), k = Math.min(p.k, max), kan = kanOn(p), all = Array.from({ length: max }, (_, i) => i + 1);
      // 20までの ときは 11〜20 を 3つ
      const nums = max > 10 ? rng.shuffle([...rng.shuffle(all.slice(10)).slice(0, 3), ...rng.shuffle(all.slice(0, 10)).slice(0, k - 3)]) : rng.shuffle(all).slice(0, k);
      const mix = () => { const o = rng.shuffle(nums); if (o.every((v, i) => v === nums[i])) o.push(o.shift()); return o; };
      const right = mix(), left = kan ? mix() : null;
      const RH = k <= 4 ? 25 : 20.5, H = k * RH, items = [], keys = [], shown = [];
      const NX = kan ? 73 : 34, CW = kan ? 58 : 66, CX = W - CW, rn = Math.min(10, RH / 2 - 1.2);
      const yOf = (i) => 1 + (i + 0.5) * RH;
      const dot = (x, y) => items.push({ t: "dot", x, y, r: 1.7 });
      nums.forEach((n, i) => { items.push(circ(NX, yOf(i), rn), txt(NX, yOf(i) + 4.3, n, 12, { num: i })); dot(NX + rn + 5, yOf(i)); if (kan) dot(NX - rn - 5, yOf(i)); });
      right.forEach((n, j) => {
        const y = yOf(j), h = RH - 4, ys = yomis(n, p.yomi);
        items.push({ ...frame(CX, y - h / 2, CW, h, 3), w: 0.5 });
        if (ys.length === 1) items.push(txt(CX + CW / 2, y + 2.7, ys[0], 7.6, { yomi: j }));
        else if (n < 10) items.push(txt(CX + CW / 2, y + 2.7, ys.join("・"), 7.6, { yomi: j }));
        else items.push(txt(CX + CW / 2, y - 0.5, ys[0], 6.4, { yomi: j }), txt(CX + CW / 2, y + 6.2, ys[1], 6.4, { yomi: j }));
        dot(CX - 5, y);
      });
      if (kan) left.forEach((n, j) => { items.push(rect(2, yOf(j) - 8, 22, 16, { w: 0.5 }), txt(13, yOf(j) + 3.4, kanOf(n), 9.4, { kan: j })); dot(29, yOf(j)); });
      const line = (x1, i, x2, j, color, o) => ({ t: "line", x1, y1: yOf(i), x2, y2: yOf(j), w: 1, color, lead: true, cap: "round", from: i, to: j, ...o });
      const lines = (i, c) => [line(NX + rn + 5, i, CX - 5, right.indexOf(nums[i]), c, { side: "r" }), ...kan ? [line(NX - rn - 5, i, 29, left.indexOf(nums[i]), c, { side: "l" })] : []];
      nums.forEach((_, i) => keys.push(...lines(i, RED)));
      const example = p.example && ctx && ctx.index === 0;
      if (example) shown.push(...lines(0, GRAY));
      return {
        key: `nym:${example ? "ex:" : ""}${nums.join(",")}:${right.join(",")}`,
        softKey: `nym:${[...nums].sort((a, b) => a - b).join(",")}`,
        text: kan ? "かんすうじ・すうじ・よみかたを せんで むすびましょう。" : "すうじと よみかたを せんで むすびましょう。",
        figure: draw(H + 2, [...items, ...shown]),
        answer: { display: "", figure: draw(H + 2, [...items, ...keys]) },
        workspace: { type: "none" },
        example,
        meta: { nums, right, left, max, yomi: p.yomi }
      };
    },
    verify(pr) {
      const { nums, right, left, max, yomi } = pr.meta, it0 = pr.answer.figure.items;
      if (new Set(nums).size !== nums.length || nums.some((n) => n < 1 || n > max)) return "数が おかしい";
      const lines = it0.filter((it) => it.t === "line" && it.color === RED);
      if (lines.length !== nums.length * (left ? 2 : 1)) return "線の 数が ちがう";
      for (const l of lines) {
        const n = Number(it0.find((it) => it.num === l.from).s);
        if (l.side === "l" ? it0.find((it) => it.kan === l.to).s !== kanOf(n) : it0.filter((it) => it.yomi === l.to).map((it) => it.s).join("・") !== yomis(n, yomi).join("・")) return "むすぶ あいてが ちがう";
      }
      return right.length === nums.length ? null : "カードの 数が ちがう";
    }
  };

  const numYomiWrite = {
    id: "y.numYomiWrite",
    instruction: null,
    defaults: { maxDef: 5, hintDef: "trace", kanDef: false },
    levels: { basic: { maxDef: 5, hintDef: "trace" }, normal: { maxDef: 10, hintDef: "first" }, challenge: { maxDef: 20, hintDef: "none", kanDef: true } },
    generate(rng, p, ctx) {
      const max = maxOf(p), kan = kanOn(p), idx = ctx?.index || 0;
      // 5まで:ぜんぶ。10まで・20まで:1問めと 2問めで ちがう 数に なる ように、1つおきに わける(2問で 1〜10/11〜20 が そろう)
      const nums = (max <= 5 && idx === 0 ? (a) => a : rng.shuffle)(max <= 5 ? [1, 2, 3, 4, 5] : Array.from({ length: 5 }, (_, i) => (max > 10 ? 11 : 1) + 2 * i + idx % 2));
      // ★1 の 2問めは 1字めだけの ヒント(1問めで なぞった ことを じぶんで 書く)
      const hint = p.hint || (p.hintDef === "trace" && idx % 2 ? "first" : p.hintDef);
      const S = kan ? 13 : 15, RH = 21, items = [], keys = [];
      nums.forEach((n, i) => {
        const y = 1 + i * RH, cy = y + RH / 2 - 1.5;
        items.push(circ(11, cy, 9), txt(11, cy + 4, n, 11, { num: i }));
        let x = 25;
        const put = (word, trace) => {
          [...word].forEach((c, j) => {
            const small = /[ゃゅょっ]/.test(c), fs = S * (small ? 0.54 : 0.72), cx = x + S / 2 - (small ? S * 0.1 : 0), ty = cy + fs * 0.37 + (small ? S * 0.1 : 0);
            items.push(rect(x, cy - S / 2, S, S), { t: "line", x1: x + S / 2, y1: cy - S / 2 + 1, x2: x + S / 2, y2: cy + S / 2 - 1, w: 0.25, dash: "dot", color: "#999", lead: true }, { t: "line", x1: x + 1, y1: cy, x2: x + S - 1, y2: cy, w: 0.25, dash: "dot", color: "#999", lead: true });
            if (trace || hint === "trace" || (hint === "first" && j === 0)) items.push(txt(cx, ty, c, fs, { color: GRAY }));
            keys.push(txt(cx, ty, c, fs, { color: RED, cell: i }));
            x += S;
          });
        };
        if (kan) { put(kanOf(n), true); x = 25 + 2 * S + 5; }
        const ys = yomis(n, p.yomi), two = ys.length === 2;
        put(ys[0]);
        if (two && n < 10) { items.push(txt(x + 4, cy + 2, "・", 6)); x += 8; put(ys[1]); }
        else if (two) keys.push(txt(W + 2, cy + 1.6, `(${ys[1]})`, 4.2, { color: RED, anchor: "end" }));
        // かずだけ ○(10まで。よみかたと かずを むすびつける)
        if (!kan && n <= 10) for (let j = 0; j < n; j++) items.push({ t: "circle", cx: 126 + (j % 5) * 10, cy: cy + (n > 5 ? (j < 5 ? -4.6 : 4.6) : 0), r: 3.4, w: 0.4, fill: "#d9d9d9", lead: true, cnt: i });
      });
      const H = nums.length * RH;
      return {
        key: `nyw:${idx}:${nums.join(",")}`,
        text: kan ? "かんすうじを なぞって、よみかたを かきましょう。" : hint === "trace" ? "すうじの よみかたを なぞりましょう。" : "すうじの よみかたを かきましょう。",
        figure: draw(H, items),
        answer: { display: "", figure: draw(H, [...items, ...keys]) },
        workspace: { type: "none" },
        meta: { nums, max, kan, yomi: p.yomi, right: Math.max(...items.filter((it) => it.pts).flatMap((it) => it.pts.map((q) => q[0]))) }
      };
    },
    verify(pr) {
      const { nums, max, kan, yomi, right } = pr.meta;
      if (nums.some((n) => n < 1 || n > max)) return "数が はんいの そと";
      if (right > W + 1) return "ますが はみ出す";
      for (let i = 0; i < nums.length; i++) {
        if (!kan && nums[i] <= 10 && pr.figure.items.filter((it) => it.cnt === i).length !== nums[i]) return "○の 数が ちがう";
        const got = pr.answer.figure.items.filter((it) => it.cell === i).map((it) => it.s).join(""), ys = yomis(nums[i], yomi);
        if (got !== (kan ? kanOf(nums[i]) : "") + ys[0] + (ys.length === 2 && nums[i] < 10 ? ys[1] : "")) return "よみかたが ちがう";
      }
      return null;
    }
  };
  yoji.push(numYomi, numYomiWrite);

  const O = {
    max: { key: "max", label: "かずの はんい", num: true, choices: [["auto", "★に合わせる"], ["5", "5まで"], ["10", "10まで"], ["20", "20まで"]] },
    yomi: { key: "yomi", label: "4・7・9の よみかた", choices: [["auto", "どちらも(よん・し)"], ["main", "よん・なな・きゅう"], ["alt", "し・しち・く"]] },
    kan: { key: "kan", label: "かんすうじ(一・二…)", choices: [["auto", "★に合わせる(★3 だけ)"], ["on", "あり"], ["off", "なし"]] },
    hint: { key: "hint", label: "ヒント", choices: [["auto", "★に合わせる"], ["trace", "ぜんぶ なぞる"], ["first", "1字めだけ なぞる"], ["none", "なし"]] }
  };
  yojiGrade.units.push({
    id: "y-16", order: yojiGrade.units.length + 1, name: "すうじと よみかた", domain: "かず",
    topics: [
      { label: "せんで むすぶ", generator: "y.numYomi", kinds: ["yoji"], defCount: 2, options: [O.max, O.yomi, O.kan] },
      { label: "よみかたを かく", generator: "y.numYomiWrite", kinds: ["yoji"], defCount: 2, options: [O.max, O.yomi, O.kan, O.hint] }
    ]
  });
  // 小学部1段階(いちばん うしろ)
  tokushiStages.find((s) => s.key === 21).units.push({ name: "すうじと よみかた", domain: "B 数と計算", from: [["y-16"]] });
})();
