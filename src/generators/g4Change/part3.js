  // 場面に あう 式を えらぶ
  // f: sum=□＋○＝k / diff=□＋k＝○ / mul=k×□＝○ / lin=b＋a×□＝○ / dec=b－a×□＝○
  const PICK = [
    { f: "sum", k: [10, 20], s: "{{k}}まいのカードを、{兄|あに}と{弟|おとうと}で{分|わ}けます。{兄|あに}のまい{数|すう}を□まい、{弟|おとうと}のまい{数|すう}を○まいとします。" },
    { f: "sum", k: [10, 18], s: "あめが{{k}}こあります。{食|た}べた{数|かず}を□こ、{残|のこ}りの{数|かず}を○ことします。" },
    { f: "sum", k: [8, 15], s: "まわりの{長|なが}さが{{p}}cmの{長方形|ちょうほうけい}の、たての{長|なが}さを□cm、{横|よこ}の{長|なが}さを○cmとします。" },
    { f: "diff", k: [2, 6], s: "{姉|あね}は{妹|いもうと}より{{k}}{才|さい}{年上|としうえ}です。{妹|いもうと}の{年|ねん}れいを□{才|さい}、{姉|あね}の{年|ねん}れいを○{才|さい}とします。" },
    { f: "diff", k: [5, 15], s: "シールを{{k}}まい{持|も}っています。{友|とも}だちから□まいもらうと、{全部|ぜんぶ}で○まいになります。" },
    { f: "diff", k: [10, 30], s: "{高|たか}さ{{k}}cmの{台|だい}の{上|うえ}に、{高|たか}さ□cmの{箱|はこ}をのせると、{全体|ぜんたい}の{高|たか}さは○cmになります。" },
    { f: "mul", k: [20, 90, 10], s: "1こ{{k}}{円|えん}のおかしを□こ{買|か}ったときの{代金|だいきん}を○{円|えん}とします。" },
    { f: "mul", k: [4, 4], s: "1{辺|ぺん}の{長|なが}さが□cmの{正方形|せいほうけい}のまわりの{長|なが}さを○cmとします。" },
    { f: "mul", k: [3, 3], s: "1{辺|ぺん}の{長|なが}さが□cmの{正三角形|せいさんかくけい}のまわりの{長|なが}さを○cmとします。" },
    { f: "mul", k: [5, 9], s: "1{人|にん}に{{k}}まいずつ{色紙|いろがみ}を□{人|にん}に{配|くば}ると、{配|くば}った{色紙|いろがみ}は○まいです。" },
    { f: "lin", a: [80, 90, 120, 150], b: [100, 150, 200], s: "{{b}}{円|えん}のかごに、1こ{{a}}{円|えん}のりんごを□こ{入|い}れて{買|か}うと、{代金|だいきん}は○{円|えん}です。" },
    { f: "lin", a: [8, 10, 12], b: [10, 20, 30], s: "{水|みず}が{{b}}L{入|はい}った{水|みず}そうに、1{分間|ぷんかん}に{{a}}Lずつ{水|みず}を{入|い}れます。□{分後|ふんご}の{水|みず}の{量|りょう}を○Lとします。" },
    { f: "lin", a: [3], b: [1], s: "{同|おな}じ{長|なが}さのぼうで、{正方形|せいほうけい}を{横|よこ}に1{列|れつ}にならべていきます。{正方形|せいほうけい}を□こ{作|つく}るとき、ぼうは○{本|ほん}いります。" },
    { f: "lin", a: [2], b: [1], s: "{同|おな}じ{長|なが}さのぼうで、{正三角形|せいさんかくけい}を{横|よこ}に1{列|れつ}にならべていきます。{正三角形|せいさんかくけい}を□こ{作|つく}るとき、ぼうは○{本|ほん}いります。" },
    { f: "dec", a: [6, 8, 10, 12], b: [120, 150, 200], s: "{全部|ぜんぶ}で{{b}}ページの{本|ほん}を、1{日|にち}に{{a}}ページずつ{読|よ}みます。□{日|にち}{読|よ}んだときの{残|のこ}りを○ページとします。" },
    { f: "dec", a: [3, 4, 5], b: [100, 120, 150], s: "{色紙|いろがみ}が{{b}}まいあります。1{人|にん}に{{a}}まいずつ□{人|にん}に{配|くば}ると、{残|のこ}りは○まいです。" }
  ];
  function exprPick(f, n) {
    if (f === "sum") return `□＋○＝${n.k}`;
    if (f === "diff") return `□＋${n.k}＝○`;
    if (f === "mul") return `${n.k}×□＝○`;
    if (f === "lin") return `${n.b}＋${n.a}×□＝○`;
    return `${n.b}－${n.a}×□＝○`;
  }
  // まちがえやすい 式(ほかの 場面に ない もの)
  function decoy(f, n) {
    if (f === "sum") return `□－○＝${n.k}`;
    if (f === "diff") return `□×${n.k}＝○`;
    if (f === "mul") return `□＋${n.k}＝○`;
    if (f === "lin") return `${n.a}＋${n.b}×□＝○`;
    return `${n.b}＋${n.a}×□＝○`;
  }
  const yvOf = (q) => (x) => q.f === "sum" ? q.n.k - x : q.f === "diff" ? x + q.n.k : q.f === "mul" ? q.n.k * x : q.f === "lin" ? q.n.b + q.n.a * x : q.n.b - q.n.a * x;
  const fits = (opts, q) => opts.filter((e) => [1, 2, 3].every((x) => holds(e, x, yvOf(q)(x))));
  const KANA = ["ア", "イ", "ウ", "エ", "オ", "カ"];
  const chExprPick = {
    id: "g4.chExprPick",
    grade: 4,
    instruction: null,
    defaults: { forms: ["sum", "diff", "mul"], n: 3, decoy: 0 },
    levels: {
      basic: { forms: ["sum", "diff", "mul"], n: 3, decoy: 0 },
      normal: { forms: ["sum", "diff", "mul"], n: 4, decoy: 1 },
      challenge: { forms: ["sum", "diff", "mul"], n: 4, decoy: 2 }
    },
    generate(rng, p) {
      for (let t = 0; t < 300; t++) {
        // どの 形も 1つは 出す
        const forms = [...p.forms, ...Array.from({ length: Math.max(0, p.n - p.forms.length) }, () => rng.pick(p.forms))].slice(0, p.n);
        const used = new Set(), picks = [];
        for (const f of forms) {
          const c = rng.shuffle(PICK.map((x, i) => [x, i]).filter(([x, i]) => x.f === f && !used.has(i)));
          if (!c.length) break;
          const [sc, i] = c[0];
          used.add(i);
          const n = sc.k ? { k: sc.k[0] + (sc.k[2] || 1) * rng.int(0, Math.floor((sc.k[1] - sc.k[0]) / (sc.k[2] || 1))) } : { a: rng.pick(sc.a), b: rng.pick(sc.b) };
          picks.push({ i, f, n });
        }
        if (picks.length !== p.n) continue;
        const exprs = picks.map((q) => exprPick(q.f, q.n));
        const decs = rng.shuffle(picks.map((q) => decoy(q.f, q.n))).filter((d) => !exprs.includes(d)).slice(0, p.decoy);
        const opts = rng.shuffle([...exprs, ...decs]);
        if (new Set(opts).size !== opts.length || decs.length !== p.decoy) continue;
        if (picks.some((q) => fits(opts, q).length !== 1)) continue;
        const order = rng.shuffle(picks);
        const letters = order.map((q) => KANA[opts.indexOf(exprPick(q.f, q.n))]);
        return {
          key: `chx:${order.map((q) => `${q.i}/${JSON.stringify(q.n)}`).join(",")}:${opts.join(",")}`,
          softKey: String(order[0].i),
          text: `{次|つぎ}の□と○の{関係|かんけい}を{表|あらわ}す{式|しき}を、{下|した}の${KANA[0]}〜${KANA[opts.length - 1]}からえらびましょう。[[br]]${numberQs(order.map((q) => fill(PICK[q.i].s, { ...q.n, p: (q.n.k || 0) * 2 }))).join("[[br]]")}`,
          figure: { type: "table", head: opts.map((_, i) => KANA[i]), rows: [opts] },
          answer: { display: ansJoin(letters), value: letters },
          workspace: linesWs(order.length),
          meta: { order, opts }
        };
      }
      throw new Error("式を えらぶ 問題が 作れない");
    },
    verify(pr, p) {
      const { order, opts } = pr.meta;
      if (order.length !== p.n || opts.length !== p.n + p.decoy) return "数が ちがう";
      if (p.forms.some((f) => !order.some((q) => q.f === f))) return "出ない 形が ある";
      if (pr.figure.rows[0].join() !== opts.join()) return "えらぶ 式の 表が ちがう";
      const want = [];
      for (const q of order) {
        const sc = PICK[q.i];
        if (sc.f !== q.f) return "場面と 形が ちがう";
        // 場面の 数で 式が なりたつか(□=1,2,3 で しらべる)
        const ok = fits(opts, q);
        if (ok.length !== 1) return `あてはまる 式が ${ok.length}こ`;
        want.push(KANA[opts.indexOf(ok[0])]);
      }
      if (ansJoin(want) !== pr.answer.display) return "答えが ちがう";
      return null;
    }
  };

  return [chRule, chGraph, chExprPick];
})();
