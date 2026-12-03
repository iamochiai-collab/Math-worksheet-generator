// 6年「データの調べ方」を ふやした 生成器(中1「データの活用」でも つかう)。
// テンプレートの THEMES5・bell・meanText・medianText・modeOf・kthByCount・decEq・dotPlotFigure・dataTables・classAns・classRow・MEAN/MEDIAN/MODE を つかう。
var g6DataStudy = (() => {
  const RED = "#d7263d", PINK = "#f7c6cd";
  const HTHEMES = () => THEMES5.filter((t) => t.hist);
  const DTHEMES = () => THEMES5.filter((t) => t.dot && t.range[1] - t.range[0] <= 12);
  const thOf = (id) => THEMES5.find((t) => t.id === id);
  const numberQs = (qs) => qs.map((q, i) => `(${i + 1}) ${q}`);
  const linesWs = (n) => ({ type: "lines", labels: Array.from({ length: n }, (_, i) => `(${i + 1})`) });
  const ansJoin = (a) => a.map((x, i) => `(${i + 1}) ${x}`).join("　");

  // ===== 度数分布の データ =====
  function makeHist(rng, th, N) {
    const { w, from, k } = th.hist;
    const lo = Math.max(th.range[0], from), hi = Math.min(th.range[1], from + k * w - 1);
    for (let t = 0; t < 200; t++) {
      const vals = Array.from({ length: N }, () => bell(rng, lo, hi, th.center, Math.ceil((hi - lo) / 2)));
      const counts = Array(k).fill(0);
      for (const v of vals) counts[Math.floor((v - from) / w)]++;
      if (counts[0] === 0 || counts[k - 1] === 0) continue;
      const max = Math.max(...counts);
      if (max > 10 || counts.filter((c) => c === max).length !== 1) continue;
      return { vals, counts };
    }
    return null;
  }
  const freqTable = (th, counts, { total = true, blank = false } = {}) => {
    const { w, from } = th.hist;
    const rows = counts.map((c, i) => [classRow(from + i * w, from + (i + 1) * w), blank ? "" : String(c)]);
    if (total) rows.push(["{合計|ごうけい}", blank ? "" : String(counts.reduce((a, b) => a + b, 0))]);
    return { type: "table", head: [`{階級|かいきゅう}(${th.unit})`, "{度数|どすう}({人|にん})"], rows };
  };
  const tableCounts = (tb) => tb.rows.filter((r) => !/合計/.test(r[0])).map((r) => Number(r[1]));

  // ===== ヒストグラム(かきこみ用の 方眼 と 答え) =====
  // counts が null なら 柱を かかない
  function histChart(th, counts, top) {
    const { w, from, k } = th.hist;
    const bw = Math.min(16, 112 / k), uy = Math.min(5, 60 / top);
    const left = 15, topPad = 9, axisY = topPad + top * uy;
    const X = (i) => left + i * bw, Y = (c) => axisY - c * uy;
    const items = [];
    for (let c = 1; c <= top; c++) items.push({ t: "line", x1: X(0), y1: Y(c), x2: X(k), y2: Y(c), w: 0.15, lead: true });
    for (let i = 1; i <= k; i++) items.push({ t: "line", x1: X(i), y1: Y(0), x2: X(i), y2: Y(top), w: 0.1, lead: true, dash: "dot" });
    for (let c = 0; c <= top; c++) items.push({ t: "text", x: X(0) - 2, y: Y(c) + 1.4, s: String(c), size: 3.6, anchor: "end", halo: false });
    items.push({ t: "text", x: X(0) - 2, y: topPad - 3.6, s: "({人|にん})", size: 3.6, halo: false });
    if (counts) counts.forEach((c, i) => {
      if (c > 0) items.push({ t: "poly", pts: [[X(i), Y(0)], [X(i), Y(c)], [X(i + 1), Y(c)], [X(i + 1), Y(0)]], fill: PINK, color: RED, w: 0.5, bar: i });
    });
    items.push({ t: "line", x1: X(0), y1: Y(0), x2: X(k) + 3, y2: Y(0), w: 0.5 });
    items.push({ t: "line", x1: X(0), y1: Y(0), x2: X(0), y2: Y(top) - 2, w: 0.5 });
    for (let i = 0; i <= k; i++) items.push({ t: "text", x: X(i), y: Y(0) + 5.4, s: String(from + i * w), size: 3.6, halo: false });
    items.push({ t: "text", x: X(k) + 5, y: Y(0) + 5.4, s: `(${th.unit})`, size: 3.6, anchor: "start", halo: false });
    return { type: "draw", w: X(k) + 20, h: axisY + 9, items, meta: { left, bw, uy, axisY } };
  }
  function readBarsH(fig, k) {
    const c = Array(k).fill(0), { uy } = fig.meta;
    for (const it of fig.items) if (it.t === "poly" && it.bar !== undefined) {
      const ys = it.pts.map((p) => p[1]);
      c[it.bar] = Math.round((Math.max(...ys) - Math.min(...ys)) / uy);
    }
    return c;
  }

  // ===== 2つの ドットプロット =====
  // dotPlotFigure の 上に 題(1組 など)を 足す
  function titledDot(vals, o, title) {
    const f = dotPlotFigure(vals, o), dy = 7;
    for (const it of f.items) {
      if ("y" in it) it.y += dy;
      if ("y1" in it) { it.y1 += dy; it.y2 += dy; }
    }
    f.items.unshift({ t: "text", x: 4, y: 5, s: title, size: 4.2, bold: true, anchor: "start", halo: false });
    f.h += dy;
    f.meta = { ...f.meta, axisY: f.meta.axisY + dy };
    return f;
  }
  const readDotsT = (fig) => {
    const { lo, sp, left } = fig.meta;
    return fig.items.filter((it) => it.t === "dot").map((it) => lo + Math.round((it.x - left) / sp)).sort((a, b) => a - b);
  };
