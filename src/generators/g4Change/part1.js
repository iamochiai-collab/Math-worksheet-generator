// 4年「変わり方調べ」(と 5年「変わり方調べ」)を ふやした 生成器。
// テンプレートの SCENES3・sceneById・yOf・exprOf・pickK・fill・evalText を つかう。
var g4Change = (() => {
  const RED = "#d7263d";
  const numberQs = (qs) => qs.map((q, i) => `(${i + 1}) ${q}`);
  const ansJoin = (a) => a.map((x, i) => `(${i + 1}) ${x}`).join("　");
  const linesWs = (n, from = 1) => ({ type: "lines", labels: Array.from({ length: n }, (_, i) => `(${i + from})`) });
  const XS6 = [1, 2, 3, 4, 5, 6];
  const SC4 = () => SCENES3.filter((s) => !s.stairs);
  const unitOf = (lab) => (/\(([^()]*)\)\s*$/.exec(lab.replace(/\{([^{}|]+)\|[^{}]*\}/g, "$1")) || [])[1] || "";
  const holds = (expr, x, y) => {
    const [l, r] = expr.replace("□", String(x)).replace("○", String(y)).split("＝").map((s) => evalText(s));
    return !l.error && !r.error && l.value === r.value;
  };

  // ===== □と○の グラフ(方眼・点・線) =====
  // o: xMax, yMax, step, pts:[[x,y]…](点), line(点を むすぶ), ext:[x,y](点線で のばした 先), color, scene
  function relGraph(o) {
    const rows = Math.round(o.yMax / o.step), ux = Math.min(9, 112 / o.xMax), uy = Math.min(6, 72 / rows);
    const left = 15, top = 11, X = (x) => left + x * ux, Y = (y) => top + (rows - y / o.step) * uy;
    const items = [], col = o.color || "#000";
    for (let i = 1; i <= o.xMax; i++) items.push({ t: "line", x1: X(i), y1: Y(0), x2: X(i), y2: Y(o.yMax), w: 0.12, lead: true });
    for (let r = 1; r <= rows; r++) items.push({ t: "line", x1: X(0), y1: Y(r * o.step), x2: X(o.xMax), y2: Y(r * o.step), w: 0.12, lead: true });
    items.push({ t: "line", x1: X(0), y1: Y(0), x2: X(o.xMax) + 2, y2: Y(0), w: 0.5, lead: true });
    items.push({ t: "line", x1: X(0), y1: Y(0), x2: X(0), y2: Y(o.yMax) - 2, w: 0.5, lead: true });
    const xe = ux >= 6 ? 1 : 2, ye = uy >= 4.4 ? 1 : 2;
    for (let i = 0; i <= o.xMax; i += xe) items.push({ t: "text", x: X(i), y: Y(0) + 5, s: String(i), size: 3.5, halo: false });
    for (let r = 0; r <= rows; r += ye) items.push({ t: "text", x: X(0) - 1.8, y: Y(r * o.step) + 1.3, s: String(r * o.step), size: 3.5, anchor: "end", halo: false });
    items.push({ t: "text", x: X(0) - 1, y: top - 5, s: `○(${unitOf(o.scene.y)})`, size: 3.6, anchor: "middle", halo: false });
    items.push({ t: "text", x: X(o.xMax) + 3, y: Y(0) + 5, s: `□(${unitOf(o.scene.x)})`, size: 3.6, anchor: "start", halo: false });
    if (o.pts) {
      if (o.line) for (let i = 1; i < o.pts.length; i++) items.push({ t: "line", x1: X(o.pts[i - 1][0]), y1: Y(o.pts[i - 1][1]), x2: X(o.pts[i][0]), y2: Y(o.pts[i][1]), w: 0.6, color: col });
      if (o.ext) {
        const p = o.pts[o.pts.length - 1];
        items.push({ t: "line", x1: X(p[0]), y1: Y(p[1]), x2: X(o.ext[0]), y2: Y(o.ext[1]), w: 0.45, color: col, dash: "dash" });
        items.push({ t: "dot", x: X(o.ext[0]), y: Y(o.ext[1]), r: 1.1, color: col, ext: true });
      }
      for (const [x, y] of o.pts) items.push({ t: "dot", x: X(x), y: Y(y), r: 1.1, color: col });
    }
    return { type: "draw", w: X(o.xMax) + 22, h: Y(0) + 8, items, meta: { left, top, ux, uy, step: o.step, rows } };
  }
  const readPts = (fig) => {
    const { left, top, ux, uy, step, rows } = fig.meta;
    return fig.items.filter((it) => it.t === "dot" && !it.ext).map((it) => [Math.round((it.x - left) / ux), Math.round((rows - (it.y - top) / uy) * step)]).sort((a, b) => a[0] - b[0]);
  };
  // グラフの 大きさ:sum は ○が 0に なる ところまで。mul は 1目もり=k
  function graphFrame(scene, k) {
    if (scene.rel === "sum") return { xMax: k, yMax: k, step: 1 };
    if (scene.rel === "diff") return { xMax: 10, yMax: k + 10, step: 1 };
    return { xMax: 10, yMax: k * 10, step: k };
  }
