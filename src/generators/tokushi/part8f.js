// 特別支援と 1〜3年:週の アイデア(2026/12/11 先生 OK「1-7までやってみよう!」)。
//  - t.rulerDraw  ものさしで 線を ひこう(●から 6cm・4cm5mm の 線を ひく。図は 実寸=1mm が 紙の 1mm)
//  - t.calcColor  けいさん ぬりえ(こたえが きまった 数の ますを ぬると 絵が でる)
//  - t.share      わけっこ(おなじ かずずつ おさらに ○を かいて くばる)
// 学年の 単元に 足す 小単元([単元id, topic])。template の GRADES の あとで さいごに 足す(番号が ずれない ように)
var gradeTopicAdds = typeof gradeTopicAdds !== "undefined" ? gradeTopicAdds : [];
(() => {
  const RED = "#d7263d", GRAY = "#bdbdbd";
  const line = (x1, y1, x2, y2, o = {}) => ({ t: "line", x1, y1, x2, y2, w: 0.9, cap: "round", lead: true, ...o });
  const rect = (x, y, w, h, o = {}) => ({ t: "poly", pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], w: 0.5, fill: "none", lead: true, ...o });
  const txt = (x, y, s, size, o = {}) => ({ t: "text", x, y, s: String(s), size, halo: false, ...o });
  const dotI = (x, y, r = 1.3, o = {}) => ({ t: "circle", cx: x, cy: y, r, w: 0, fill: "black", lead: true, ...o });
  const ringI = (x, y, r, color = RED, w = 0.7) => ({ t: "circle", cx: x, cy: y, r, w, color, fill: "none", lead: true });
  const draw = (W, H, items, o = {}) => ({ type: "draw", w: W, h: H, items: items.filter(Boolean), scaleK: 1, ...o });
  const pick = (p, key, def) => p[key] && p[key] !== "auto" ? p[key] : def;

  // ===================== ものさしで 線を ひこう =====================
  // 図は scaleK 1(1 = 紙の 1mm)。exact: true で、ページの 図を 大きく/小さく する しかけから はずす(印刷で 本当の 長さ)。
  const cmText = (mm) => mm % 10 === 0 ? `${mm / 10}cm` : mm < 10 ? `${mm}mm` : `${Math.floor(mm / 10)}cm${mm % 10}mm`;
  const RD_X0 = 8, RD_W = 160, RD_MAX = 145;
  const tRulerDraw = {
    id: "t.rulerDraw",
    instruction: "ものさしを ●に あわせて、まっすぐな せんを ひきましょう。(いんさつは「じっさいの 大きさ(100%)」で)",
    defaults: { set: "basic" },
    levels: { basic: { set: "basic" }, normal: { set: "normal" }, challenge: { set: "challenge" } },
    generate(rng, p, ctx) {
      const lv = { basic: "cm", normal: "cmmm", challenge: "mix" }[p.set] || "cm";
      const unit = pick(p, "len", lv), guide = pick(p, "guide", p.set === "basic" ? "on" : "off");
      let mm, label;
      if (unit === "cm") mm = rng.int(2, 14) * 10;
      else if (unit === "cmmm") { do mm = rng.int(21, RD_MAX); while (mm % 10 === 0); }
      else if (unit === "mm") mm = rng.int(15, 120);
      else mm = rng.int(15, RD_MAX);
      // mix:「57mm」の ような mm だけの 書き方も まぜる
      label = unit === "mm" || unit === "mix" && rng.chance(0.4) && mm % 10 ? `${mm}mm` : cmText(mm);
      const Y = 9, H = 16, items = [];
      if (guide === "on") items.push(line(RD_X0, Y, RD_X0 + RD_MAX + 5, Y, { w: 0.3, color: "#c4c4c4", dash: "1.2 1.2", cap: "butt" }));
      items.push(dotI(RD_X0, Y, 1.5));
      const key = [line(RD_X0, Y, RD_X0 + mm, Y, { w: 0.8, color: RED, cap: "butt" }), line(RD_X0 + mm, Y - 3, RD_X0 + mm, Y + 3, { w: 0.5, color: RED, cap: "butt" }),
        txt(RD_X0 + mm + (mm > 120 ? -2 : 2), Y - 3.5, label, 3.6, { color: RED, anchor: mm > 120 ? "end" : "start", bold: true })];
      return {
        key: `rd:${mm}:${label}`,
        softKey: `rd:${Math.round(mm / 10)}`,
        text: `●から ${label}の せんを ひきましょう。`,
        noAnswerBox: true, paper: true, wide: true,
        figure: draw(RD_W, H, items, { exact: true }),
        answer: { display: "", figure: draw(RD_W, H, [...items, ...key], { exact: true }) },
        workspace: { type: "none" },
        meta: { mm, label }
      };
    },
    verify(pr) {
      const { mm, label } = pr.meta;
      const m = /^(?:(\d+)cm)?(?:(\d+)mm)?$/.exec(label);
      if (!m || (Number(m[1] || 0) * 10 + Number(m[2] || 0)) !== mm) return "ながさの 書き方が ちがう";
      if (mm > RD_MAX || mm < 15) return "ながさが はんいの 外";
      const k = pr.answer.figure.items.find((it) => it.t === "line" && it.color === RED && it.y1 === it.y2);
      if (!k || Math.abs(k.x2 - k.x1 - mm) > 1e-6) return "答えの 線の 長さが ちがう";
      if (!pr.figure.exact || pr.figure.scaleK !== 1) return "図が 実寸で ない";
      return null;
    }
  };

  // ===================== けいさん ぬりえ =====================
  // 8×8 の ます。# の ますを ぬると 絵に なる。
  const CC_PICS = [
    { name: "ハート", rows: [".##..##.", "########", "########", "########", ".######.", "..####..", "...##...", "........"] },
    { name: "ほし", rows: ["...##...", "...##...", "########", ".######.", "..####..", "..####..", ".##..##.", ".#....#."] },
    { name: "いえ", rows: ["...##...", "..####..", ".######.", "########", ".######.", ".##..##.", ".##..##.", ".##..##."] },
    { name: "やじるし", rows: ["....#...", "....##..", "#######.", "########", "#######.", "....##..", "....#...", "........"] },
    { name: "にこにこ", rows: ["..####..", ".######.", "##.##.##", "########", "#.####.#", "##....##", ".######.", "..####.."] },
    { name: "き", rows: ["...##...", "..####..", ".######.", "..####..", ".######.", "########", "...##...", "...##..."] },
    { name: "すうじの 7", rows: ["########", "########", ".....##.", "....##..", "...##...", "...##...", "..##....", "..##...."] },
    { name: "かさ", rows: ["...##...", ".######.", "########", "...#....", "...#....", "...#....", "...#.#..", "....#..."] }
  ];
  // しきの しゅるい:あてる こたえの 候補と、しきの つくりかた
  const CC_OPS = {
    add10: { targets: [5, 6, 7, 8, 9, 10], all: () => { const a = []; for (let x = 1; x <= 9; x++) for (let y = 1; x + y <= 10; y++) a.push([x, "＋", y, x + y]); return a; } },
    add20: { targets: [11, 12, 13, 14, 15], all: () => { const a = []; for (let x = 2; x <= 9; x++) for (let y = 2; y <= 9; y++) a.push([x, "＋", y, x + y]); return a; } },
    sub10: { targets: [2, 3, 4, 5, 6], all: () => { const a = []; for (let x = 2; x <= 10; x++) for (let y = 1; y < x; y++) a.push([x, "－", y, x - y]); return a; } },
    sub20: { targets: [4, 5, 6, 7, 8], all: () => { const a = []; for (let x = 11; x <= 18; x++) for (let y = 2; y <= 9; y++) if (x - y < 10) a.push([x, "－", y, x - y]); return a; } },
    kuku: { targets: [6, 8, 12, 16, 18, 24, 36], all: () => { const a = []; for (let x = 1; x <= 9; x++) for (let y = 1; y <= 9; y++) a.push([x, "×", y, x * y]); return a; } }
  };
  const CC_LV = { basic: { ops: "add10", rule: "one" }, normal: { ops: "add20", rule: "one" }, challenge: { ops: "kuku", rule: "two" } };
  const tCalcColor = {
    id: "t.calcColor",
    instruction: null,
    defaults: { set: "basic" },
    levels: { basic: { set: "basic" }, normal: { set: "normal" }, challenge: { set: "challenge" } },
    generate(rng, p) {
      const base = CC_LV[p.set] || CC_LV.basic;
      const opsKey = pick(p, "ops", base.ops), rule = pick(p, "rule", base.rule), op = CC_OPS[opsKey] || CC_OPS.add10;
      const all = op.all();
      const pic = pick(p, "pic", "") ? CC_PICS.find((x) => x.name === p.pic) || rng.pick(CC_PICS) : rng.pick(CC_PICS);
      // あてる こたえ(2つの ときは となりあわない 数)
      let targets = [rng.pick(op.targets)];
      if (rule === "two") {
        const rest = op.targets.filter((t) => Math.abs(t - targets[0]) >= 2);
        targets.push(rng.pick(rest.length ? rest : op.targets.filter((t) => t !== targets[0])));
        targets.sort((a, b) => a - b);
      }
      const hit = rng.shuffle(all.filter((e) => targets.includes(e[3])));
      // ぬらない ますは、こたえが ちかい(±1〜3)しきを おおめに
      const missAll = all.filter((e) => !targets.includes(e[3]));
      const near = missAll.filter((e) => targets.some((t) => Math.abs(e[3] - t) <= 3));
      const miss = rng.shuffle(near.length >= 10 ? near : missAll), miss2 = rng.shuffle(missAll);
      const N = 8, CW = 20.5, CH = 22, X0 = 3, Y0 = 2;
      const cells = [];
      let hi = 0, mi = 0;
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        const on = pic.rows[r][c] === "#";
        let e;
        if (on) e = hit[hi++ % hit.length];
        else { e = (mi % 3 === 2 ? miss2 : miss)[mi % (mi % 3 === 2 ? miss2 : miss).length]; mi++; }
        cells.push({ r, c, on, e });
      }
      // おなじ しきが となりあわない ように、ぬる ますの 中で すこし いれかえる
      for (let i = 0; i < cells.length; i++) {
        const a = cells[i], right = cells[i + 1];
        if (right && right.r === a.r && right.on === a.on && right.e === a.e) {
          const j = cells.findIndex((x, k) => k > i + 1 && x.on === a.on && x.e !== a.e && !(cells[k - 1] && cells[k - 1].e === a.e) && !(cells[k + 1] && cells[k + 1].e === a.e));
          if (j > 0) [cells[i + 1].e, cells[j].e] = [cells[j].e, cells[i + 1].e];
        }
      }
      const items = [], keys = [];
      const fs = 6;
      cells.forEach(({ r, c, on, e }) => {
        const x = X0 + c * CW, y = Y0 + r * CH;
        if (on) keys.push(rect(x, y, CW, CH, { w: 0, fill: GRAY }));
        items.push(txt(x + CW / 2, y + CH / 2 + fs * 0.36, `${e[0]}${e[1]}${e[2]}`, fs));
      });
      for (let i = 0; i <= N; i++) {
        const w = i === 0 || i === N ? 0.8 : 0.35;
        items.push(line(X0, Y0 + i * CH, X0 + N * CW, Y0 + i * CH, { w, cap: "butt" }), line(X0 + i * CW, Y0, X0 + i * CW, Y0 + N * CH, { w, cap: "butt" }));
      }
      const H = Y0 + N * CH + 10;
      keys.push(txt(X0 + N * CW / 2, H - 2.5, `(${pic.name})`, 5, { color: RED, bold: true }));
      const tt = targets.join(" か ");
      return {
        key: `cc:${opsKey}:${pic.name}:${targets.join(",")}`,
        softKey: `cc:${pic.name}`,
        text: `こたえが ${tt} に なる ますを ぬりましょう。なにが でて くるかな。`,
        noAnswerBox: true, paper: true, wide: true,
        figure: draw(172, H, items),
        // ぬった ますの 上に しきが みえる ように、灰色を さきに かく
        answer: { display: "", figure: draw(172, H, [...keys, ...items]) },
        workspace: { type: "none" },
        meta: { targets, cells: cells.map(({ on, e }) => [on ? 1 : 0, e[0], e[1], e[2]]), pic: pic.name }
      };
    },
    verify(pr) {
      const { targets, cells, pic } = pr.meta;
      const P = CC_PICS.find((x) => x.name === pic);
      if (!P || cells.length !== 64) return "絵が ない";
      for (let i = 0; i < 64; i++) {
        const [on, a, o, b] = cells[i];
        const v = o === "＋" ? a + b : o === "－" ? a - b : a * b;
        if (v < 0) return "こたえが マイナス";
        if ((targets.includes(v) ? 1 : 0) !== on) return `ぬる ますが ちがう ${a}${o}${b}`;
        if ((P.rows[Math.floor(i / 8)][i % 8] === "#" ? 1 : 0) !== on) return "絵と ちがう";
      }
      return null;
    }
  };

  // ===================== わけっこ =====================
  const SH_THINGS = [["cookie", "クッキー", "まい"], ["candy", "あめ", "こ"], ["apple", "りんご", "こ"], ["mikan", "みかん", "こ"], ["donut", "ドーナツ", "こ"], ["onigiri", "おにぎり", "こ"], ["egg", "たまご", "こ"], ["strawberry", "いちご", "こ"]];
  const SH_LV = {
    basic: { m: [2, 3], q: [2, 4], nMin: 6, nMax: 12 },
    normal: { m: [2, 4], q: [2, 5], nMin: 6, nMax: 16 },
    challenge: { m: [3, 5], q: [2, 6], nMin: 8, nMax: 24 }
  };
  const tShare = {
    id: "t.share",
    instruction: null,
    defaults: { set: "basic", siki: "off" },
    levels: { basic: { set: "basic" }, normal: { set: "normal" }, challenge: { set: "challenge" } },
    generate(rng, p) {
      const L = SH_LV[p.set] || SH_LV.basic, to = pick(p, "to", "plate"), siki = pick(p, "siki", "off") === "on";
      let m, q;
      do { m = rng.int(L.m[0], L.m[1]); q = rng.int(L.q[0], L.q[1]); } while (m * q < L.nMin || m * q > L.nMax);
      const n = m * q;
      const list = SH_THINGS.filter(([k]) => typeof ILLUST !== "undefined" && ILLUST[k]);
      const [k, nm, ctr0] = rng.pick(list.length ? list : SH_THINGS);
      const ctr = ctr0;
      const items = [], keys = [];
      // 上:わける もの(10こずつ ならべる)
      const rowsN = Math.ceil(n / 10), per = Math.ceil(n / rowsN), S = n > 16 ? 10 : 12, GX = S + 3;
      const bx = 86 - per * GX / 2;
      items.push({ ...frame(bx - 3, 2, per * GX + 6, rowsN * (S + 3) + 3, 3), w: 0.5 });
      for (let i = 0; i < n; i++) {
        const cx = bx + (i % per) * GX + GX / 2, cy = 2 + 3 + Math.floor(i / per) * (S + 3) + S / 2;
        const im = illust(k, cx, cy, S);
        items.push(im || ringI(cx, cy, S / 3, "#000", 0.6));
      }
      // 下:おさら(または 人と はこ)
      let y = 2 + rowsN * (S + 3) + 3 + 6;
      const slot = Math.min(40, 172 / m), PS = Math.min(36, slot - 4);
      const cxOf = (j) => 86 + (j - (m - 1) / 2) * slot;
      const where = to === "child" ? "人" : "まい";
      for (let j = 0; j < m; j++) {
        const cx = cxOf(j);
        if (to === "child") {
          const im = illust("child", cx, y + 9, 18);
          if (im) items.push(im);
          items.push({ ...frame(cx - PS / 2, y + 20, PS, PS * 0.8, 3), w: 0.6 });
        } else {
          const im = illust("plate_top", cx, y + PS / 2, PS);
          items.push(im || { t: "circle", cx, cy: y + PS / 2, r: PS / 2, w: 0.6, fill: "none", lead: true });
        }
      }
      // 答え:おさら(はこ)に 赤い ○を q こずつ
      const rr = q > 4 ? 2.2 : 2.8, cols = q <= 2 ? q : q <= 4 ? 2 : 3, rowsQ = Math.ceil(q / cols), gap = rr * 2 + 1.6;
      for (let j = 0; j < m; j++) {
        const cx = cxOf(j), cy = to === "child" ? y + 20 + PS * 0.4 : y + PS / 2;
        for (let i = 0; i < q; i++) {
          const c = i % cols, r = Math.floor(i / cols);
          keys.push({ ...ringI(cx + (c - (cols - 1) / 2) * gap, cy + (r - (rowsQ - 1) / 2) * gap, rr), g: `s${j}` });
        }
      }
      y += to === "child" ? 20 + PS * 0.8 + 6 : PS + 6;
      const qt = (no, s) => items.push(txt(4, y + 7, `(${no}) ${s}`, 4.4, { anchor: "start" }));
      const unitWord = to === "child" ? "1人" : "1まいの おさら";
      qt(1, to === "child" ? "はこに ○を かいて、おなじ かずずつ わけましょう。" : "おさらに ○を かいて、おなじ かずずつ わけましょう。");
      y += 13;
      qt(2, `${unitWord}${to === "child" ? "ぶんは" : "は"} なん${ctr}ですか。`);
      items.push(rect(122, y - 1, 30, 12, { w: 0.8 }), txt(154, y + 7.5, ctr, 4.4, { anchor: "start" }));
      keys.push(txt(137, y + 8, q, 6.5, { color: RED, bold: true }));
      if (siki) {
        y += 16;
        qt(3, "しきを かきましょう。");
        items.push(rect(70, y - 1, 82, 12, { w: 0.8 }));
        keys.push(txt(111, y + 8, `${n}÷${m}＝${q}`, 6, { color: RED, bold: true }));
      }
      const H = y + 14;
      return {
        key: `sh:${k}:${n}:${m}:${to}:${siki ? 1 : 0}`,
        softKey: `sh:${n}:${m}`,
        text: `${nm}が ${n}${ctr} あります。${m}${where}${to === "child" ? "に" : "の おさらに"} おなじ かずずつ わけます。`,
        noAnswerBox: true, paper: true, wide: true,
        figure: draw(176, H, items),
        answer: { display: "", figure: draw(176, H, [...items, ...keys]) },
        workspace: { type: "none" },
        meta: { n, m, q, siki }
      };
    },
    verify(pr) {
      const { n, m, q } = pr.meta;
      if (n !== m * q || q < 2) return "わりきれない";
      const rings = pr.answer.figure.items.filter((it) => it.t === "circle" && it.color === RED);
      if (rings.length !== n) return "○の かずが ちがう";
      for (let j = 0; j < m; j++) if (rings.filter((r) => r.g === `s${j}`).length !== q) return "おさらの ○の かずが ちがう";
      return null;
    }
  };

  tokushi.push(tRulerDraw, tCalcColor, tShare);

  // ===== 単元に 入れる(特別支援の 段階。1〜3年の 単元は template.html の topics に 入れて ある) =====
  const OPT = {
    len: { key: "len", label: "ながさ", choices: [["auto", "★に合わせる"], ["cm", "なんcm"], ["cmmm", "なんcmなんmm"], ["mm", "なんmm"], ["mix", "いろいろ"]] },
    guide: { key: "guide", label: "まっすぐの ガイド(うすい 点線)", choices: [["auto", "★に合わせる(★1は あり)"], ["on", "あり"], ["off", "なし"]] },
    ops: { key: "ops", label: "けいさん", choices: [["auto", "★に合わせる"], ["add10", "たしざん(10まで)"], ["add20", "たしざん(くりあがり)"], ["sub10", "ひきざん(10まで)"], ["sub20", "ひきざん(くりさがり)"], ["kuku", "かけざん(九九)"]] },
    rule: { key: "rule", label: "ぬる こたえ", choices: [["auto", "★に合わせる"], ["one", "1つの 数"], ["two", "2つの 数"]] },
    pic: { key: "pic", label: "でて くる 絵", choices: [["auto", "おまかせ"], ...CC_PICS.map((x) => [x.name, x.name])] },
    to: { key: "to", label: "わける ところ", choices: [["auto", "おさら"], ["child", "ひと(はこに ○)"]] },
    siki: { key: "siki", label: "しき(÷)", choices: [["auto", "★に合わせる"], ["on", "あり"], ["off", "なし"]] }
  };
  const rulerTopic = (lv) => ["t.rulerDraw", lv, { label: "ものさしで せんを ひこう", kinds: ["yoji"], paper: true, options: [OPT.len, OPT.guide] }];
  const ccTopic = (lv) => ["t.calcColor", lv, { label: "けいさん ぬりえ", kinds: ["yoji"], paper: true, onePage: true, options: [OPT.ops, OPT.rule, OPT.pic] }];
  const shTopic = (lv) => ["t.share", lv, { label: "わけっこ(おなじ かずずつ)", kinds: ["yoji"], paper: true, options: [OPT.to, OPT.siki] }];
  const L3 = (a, b, c) => ({ basic: a, normal: b, challenge: c });
  const stage = (key) => tokushiStages.find((s) => s.key === key);
  const addFrom = (key, name, ...topics) => { const s = stage(key), u = s && s.units.find((x) => x.name === name); if (u) u.from.push(...topics); else console.warn("part8f: 単元が ない", key, name); };
  // 段階の 単元は 学年の 単元(g1-03・g2-04・g2-12・g3-03 など)を まるごと つかうので、下の G(...) で 学年に 足すと 段階にも 出る。
  // 学年に ない ところだけ ここで 足す
  addFrom(23, "100までの かず", shTopic(L3({ set: "basic" }, { set: "basic" }, { set: "normal" })));
  if (typeof puzzleStage !== "undefined") {
    const u = puzzleStage.units.find((x) => x.name === "マス{計算|けいさん}");
    if (u) u.from.push(ccTopic(L3({ set: "basic" }, { set: "normal" }, { set: "challenge" })));
  }
  if (typeof sokuteiStage !== "undefined") {
    const u = sokuteiStage.units.find((x) => x.name === "{長|なが}さ");
    if (u) u.from.push(rulerTopic(L3({ set: "basic" }, { set: "normal" }, { set: "challenge" })));
  }
  // 学年の 単元(kinds は figure。1ページの 数は ふつうの 図の 問題と おなじ)
  const G = (uid, ref, lv, o) => gradeTopicAdds.push([uid, { label: o.label, generator: ref, kinds: ["figure"], paper: true, ...o.onePage ? { onePage: true } : {}, options: o.options, levels: lv }]);
  const gRuler = rulerTopic(null)[2], gCc = ccTopic(null)[2], gSh = shTopic(null)[2];
  G("g2-04", "t.rulerDraw", L3({ set: "basic", len: "cm" }, { set: "normal" }, { set: "challenge" }), { ...gRuler, label: "ものさしで線をひく" });
  G("g1-03", "t.calcColor", L3({ set: "basic", ops: "add10" }, { set: "normal", ops: "add10" }, { set: "challenge", ops: "add10", rule: "two" }), gCc);
  G("g1-04", "t.calcColor", L3({ set: "basic", ops: "sub10" }, { set: "normal", ops: "sub10" }, { set: "challenge", ops: "sub10", rule: "two" }), gCc);
  G("g1-11", "t.calcColor", L3({ set: "basic", ops: "add20" }, { set: "normal", ops: "add20" }, { set: "challenge", ops: "add20", rule: "two" }), gCc);
  G("g1-13", "t.calcColor", L3({ set: "basic", ops: "sub20" }, { set: "normal", ops: "sub20" }, { set: "challenge", ops: "sub20", rule: "two" }), gCc);
  G("g2-12", "t.calcColor", L3({ set: "basic", ops: "kuku", rule: "one" }, { set: "normal", ops: "kuku", rule: "two" }, { set: "challenge", ops: "kuku", rule: "two" }), { ...gCc, label: "九九の けいさん ぬりえ" });
  G("g2-11", "t.share", L3({ set: "basic" }, { set: "normal" }, { set: "challenge" }), gSh);
  G("g3-03", "t.share", L3({ set: "normal", siki: "on" }, { set: "challenge", siki: "on" }, { set: "challenge", siki: "on", to: "child" }), { ...gSh, label: "わけっこ(図で同じ数ずつ)" });
})();
