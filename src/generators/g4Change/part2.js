  // ===== 生成器 =====
  // 表を 見て きまりを 見つける
  function incText(scene, k) {
    if (scene.rel === "sum") return "1ずつへる";
    if (scene.rel === "diff") return "1ずつふえる";
    return `${k}ずつふえる`;
  }
  function invQ(scene) {
    if (scene.rel === "sum") return ["□と○をたした{数|かず}は、いつもいくつですか。", (k) => String(k)];
    if (scene.rel === "diff") return ["○から□をひいた{数|かず}は、いつもいくつですか。", (k) => String(k)];
    return ["○は、いつも□の{何倍|なんばい}ですか。", (k) => `${k}{倍|ばい}`];
  }
  const chRule = {
    id: "g4.chRule",
    grade: 4,
    instruction: null,
    defaults: { asks: ["inc", "inv"] },
    levels: {
      basic: { asks: ["inc", "inv"] },
      normal: { asks: ["inc", "inv", "expr"] },
      challenge: { asks: ["inv", "expr", "far"] }
    },
    generate(rng, p) {
      for (let t = 0; t < 200; t++) {
        const scene = rng.pick(SC4()), k = pickK(rng, scene);
        const ys = XS6.map((x) => yOf(scene.rel, k, x));
        if (ys.some((y) => y <= 0)) continue;
        const qs = [], ans = [], meta = { id: scene.id, k };
        for (const a of p.asks) {
          if (a === "inc") { qs.push("□が1ふえると、○はどのように{変|か}わりますか。"); ans.push(incText(scene, k)); }
          else if (a === "inv") { const [q, f] = invQ(scene); qs.push(q); ans.push(f(k)); }
          else if (a === "expr") { qs.push("□と○の{関係|かんけい}を{式|しき}に{表|あらわ}しましょう。"); ans.push(`${exprOf(scene, k)} など`); }
          else if (a === "far") {
            const x = farX(rng, scene, k, XS6);
            if (x === null) { meta.bad = true; break; }
            qs.push(`□が${x}のとき、○はいくつですか。`); ans.push(String(yOf(scene.rel, k, x))); meta.far = x;
          }
        }
        if (meta.bad) continue;
        return {
          key: `chr:${scene.id}:${k}:${meta.far ?? ""}`,
          softKey: scene.id,
          text: `${fill(scene.text, { k, p: k * 2 })}[[br]]{下|した}の{表|ひょう}を{見|み}て{答|こた}えましょう。[[br]]${numberQs(qs).join("[[br]]")}`,
          figure: { type: "table", head: [scene.x, ...XS6.map(String)], rows: [[scene.y, ...ys.map(String)]] },
          answer: { display: ansJoin(ans), value: { ys } },
          workspace: linesWs(qs.length),
          meta
        };
      }
      throw new Error("きまりを 見つける 問題が 作れない");
    },
    verify(pr, p) {
      const m = pr.meta, scene = sceneById(m.id), tb = pr.figure;
      const xs = tb.head.slice(1).map(Number), ys = tb.rows[0].slice(1).map(Number);
      const expr = exprOf(scene, m.k);
      for (let i = 0; i < xs.length; i++) if (!holds(expr, xs[i], ys[i]) || ys[i] <= 0) return "表が 式に あわない";
      const d = ys[1] - ys[0];
      if (ys.some((y, i) => i && y - ys[i - 1] !== d)) return "ふえかたが 一定でない";
      const want = p.asks.map((a) => a === "inc" ? (d > 0 ? `${d}ずつふえる` : `${-d}ずつへる`)
        : a === "inv" ? invQ(scene)[1](scene.rel === "sum" ? xs[0] + ys[0] : scene.rel === "diff" ? ys[0] - xs[0] : ys[0] / xs[0])
        : a === "expr" ? `${expr} など` : String(yOf(scene.rel, m.k, m.far)));
      if (ansJoin(want) !== pr.answer.display) return "答えが 表と あわない";
      if (m.far !== undefined && (xs.includes(m.far) || !holds(expr, m.far, yOf(scene.rel, m.k, m.far)))) return "(far)が ちがう";
      return null;
    }
  };

  // 表を グラフに 表す / グラフを 読む
  const chGraph = {
    id: "g4.chGraph",
    grade: 4,
    instruction: null,
    defaults: { mode: "draw", far: false },
    levels: {
      basic: { mode: "draw", far: false },
      normal: { mode: "draw", far: true },
      challenge: { mode: "read", far: false }
    },
    generate(rng, p) {
      for (let t = 0; t < 300; t++) {
        const scene = rng.pick(SC4()), k = pickK(rng, scene);
        const fr = graphFrame(scene, k);
        if (scene.rel === "sum" && k > 14 || scene.rel === "diff" && k > 10) continue;
        const ys = XS6.map((x) => yOf(scene.rel, k, x));
        if (ys.some((y) => y <= 0)) continue;
        const pts = XS6.map((x, i) => [x, ys[i]]);
        const base = { ...fr, scene };
        let far = null;
        if (p.far) {
          const cand = [];
          for (let x = 7; x <= fr.xMax; x++) { const y = yOf(scene.rel, k, x); if (y > 0 && y <= fr.yMax) cand.push(x); }
          if (!cand.length) continue;
          far = rng.pick(cand);
        }
        const expr = exprOf(scene, k);
        if (p.mode === "draw") {
          const qs = ["{表|ひょう}の□と○の{数|かず}の{組|く}を{点|てん}で{表|あらわ}し、{点|てん}を{直線|ちょくせん}でつなぎましょう。"];
          const ans = ["{下|した}のグラフ"];
          if (far !== null) { qs.push(`グラフをのばして、□が${far}のときの○を{読|よ}みましょう。`); ans.push(String(yOf(scene.rel, k, far))); }
          const tb = { type: "table", head: [scene.x, ...XS6.map(String)], rows: [[scene.y, ...ys.map(String)]] };
          return {
            key: `chg:${scene.id}:${k}:${far ?? ""}`,
            softKey: scene.id,
            text: `${fill(scene.text, { k, p: k * 2 })}[[br]]${numberQs(qs).join("[[br]]")}`,
            figure: { type: "multi", items: [tb, relGraph(base)] },
            answer: { display: ansJoin(ans), value: { ys }, figure: { type: "multi", items: [tb, relGraph({ ...base, pts, line: true, color: RED, ...far !== null ? { ext: [far, yOf(scene.rel, k, far)] } : {} })] } },
            workspace: far !== null ? linesWs(1, 2) : { type: "none" },
            meta: { id: scene.id, k, far, mode: "draw" }
          };
        }
        const qs = ["グラフを{見|み}て、{表|ひょう}のあいているところに{数|かず}を{書|か}きましょう。", "□と○の{関係|かんけい}を{式|しき}に{表|あらわ}しましょう。"];
        const ans = [ys.join("、"), `${expr} など`];
        return {
          key: `chg:r:${scene.id}:${k}`,
          softKey: scene.id,
          text: `${fill(scene.text, { k, p: k * 2 })}{下|した}のグラフは、□と○の{関係|かんけい}を{表|あらわ}したものです。[[br]]${numberQs(qs).join("[[br]]")}`,
          figure: { type: "multi", items: [relGraph({ ...base, pts, line: true }), { type: "table", head: [scene.x, ...XS6.map(String)], rows: [[scene.y, ...ys.map(() => "")]] }] },
          answer: { display: ansJoin(ans), value: { ys } },
          workspace: linesWs(1, 2),
          meta: { id: scene.id, k, mode: "read" }
        };
      }
      throw new Error("変わり方の グラフの 問題が 作れない");
    },
    verify(pr, p) {
      const m = pr.meta, scene = sceneById(m.id), expr = exprOf(scene, m.k);
      if (m.mode !== p.mode) return "かたちが ちがう";
      const g = m.mode === "draw" ? pr.answer.figure.items[1] : pr.figure.items[0];
      const pts = readPts(g);
      if (pts.length !== 6) return "点の 数が ちがう";
      for (const [x, y] of pts) if (!holds(expr, x, y)) return `点が 式に あわない ${x},${y}`;
      if (m.mode === "draw") {
        if (pr.figure.items[1].items.some((it) => it.t === "dot")) return "かきこみ用の グラフに 点が ある";
        const ys = pr.figure.items[0].rows[0].slice(1).map(Number);
        if (ys.join() !== pts.map((q) => q[1]).join()) return "表と グラフが あわない";
        if (m.far !== null && !pr.answer.display.endsWith(`(2) ${yOf(scene.rel, m.k, m.far)}`)) return "のばした 答えが ちがう";
      } else {
        if (pr.figure.items[1].rows[0].slice(1).some((c) => c !== "")) return "表に 答えが 入っている";
        if (!pr.answer.display.startsWith(`(1) ${pts.map((q) => q[1]).join("、")}`)) return "表の 答えが ちがう";
      }
      return null;
    }
  };
