  // 2つの 組の ドットプロットを くらべる
  const GROUPS = ["1{組|くみ}", "2{組|くみ}"];
  function twoAnswer(q, A, B, th, chu) {
    const u = th.unit, both = (f) => `${GROUPS[0]} ${f(A)}${u}、${GROUPS[1]} ${f(B)}${u}`;
    const cmp = (f) => { const a = Number(f(A)), b = Number(f(B)); return a === b ? null : GROUPS[a > b ? 0 : 1]; };
    const spread = (v) => String(Math.max(...v) - Math.min(...v));
    switch (q.kind) {
      case "med": return both(medianText);
      case "mean": return both((v) => meanText(v, 1));
      case "mode": return both((v) => String(modeOf(v)));
      case "spread": return both(spread);
      case "medCmp": return cmp(medianText);
      case "meanCmp": return cmp((v) => meanText(v, 1));
      case "spreadCmp": return cmp((v) => -Number(spread(v)));
      case "over": return `${GROUPS[0]} ${A.filter((x) => x >= q.v).length}{人|にん}、${GROUPS[1]} ${B.filter((x) => x >= q.v).length}{人|にん}`;
    }
    return null;
  }
  function twoQuestion(q, th, chu) {
    const u = th.unit;
    switch (q.kind) {
      case "med": return `${MEDIAN}を、それぞれ{求|もと}めましょう。`;
      case "mean": return `${MEAN}を、それぞれ{求|もと}めましょう。`;
      case "mode": return `${MODE}を、それぞれ{求|もと}めましょう。`;
      case "spread": return chu ? "{範囲|はんい}を、それぞれ{求|もと}めましょう。" : "いちばん{大|おお}きい{記録|きろく}といちばん{小|ちい}さい{記録|きろく}の{差|さ}を、それぞれ{求|もと}めましょう。";
      case "medCmp": return `${MEDIAN}が{大|おお}きいのは、どちらの{組|くみ}ですか。`;
      case "meanCmp": return `${MEAN}が{大|おお}きいのは、どちらの{組|くみ}ですか。`;
      case "spreadCmp": return chu ? "{範囲|はんい}が{小|ちい}さく、{記録|きろく}のちらばりが{少|すく}ないのは、どちらの{組|くみ}ですか。" : "{記録|きろく}のちらばりが{少|すく}ない(いちばん{大|おお}きい{記録|きろく}と{小|ちい}さい{記録|きろく}の{差|さ}が{小|ちい}さい)のは、どちらの{組|くみ}ですか。";
      case "over": return `${q.v}${u}{以上|いじょう}の{人|ひと}は、それぞれ{何人|なんにん}ですか。`;
    }
    return "";
  }
  const dsTwoDot = {
    id: "g6.dsTwoDot",
    grade: 6,
    instruction: null,
    defaults: { n: [12, 16], sameN: true, asks: ["med", "medCmp", "over"] },
    levels: {
      basic: { n: [12, 16], sameN: true, asks: ["med", "medCmp", "over"] },
      normal: { n: [13, 18], sameN: false, asks: ["mean", "mode", "meanCmp"] },
      challenge: { n: [14, 20], sameN: false, asks: ["mean", "med", "spread", "spreadCmp"] }
    },
    generate(rng, p) {
      const chu = !!p.chu;
      for (let t = 0; t < 800; t++) {
        const th = rng.pick(DTHEMES()), [lo, hi] = th.range;
        const nA = rng.int(p.n[0], p.n[1]), nB = p.sameN ? nA : rng.int(p.n[0], p.n[1]);
        const shift = rng.pick([-2, -1, 1, 2]);
        const mk = (n, c, sp) => {
          const v = Array.from({ length: n - 1 }, () => bell(rng, lo, hi, Math.min(hi, Math.max(lo, c)), sp));
          const cands = [];
          for (let x = lo; x <= hi; x++) if (meanText(v.concat(x), 1) !== null) cands.push(x);
          if (!cands.length) return null;
          return rng.shuffle(v.concat(rng.pick(cands)));
        };
        const spA = rng.pick([4, 6, 8]), spB = rng.pick([4, 6, 8].filter((x) => x !== spA));
        const A = mk(nA, th.center, spA), B = mk(nB, th.center + shift, spB);
        if (!A || !B) continue;
        const asks = p.asks.map((kind) => ({ kind }));
        const ov = asks.find((q) => q.kind === "over");
        if (ov) ov.v = rng.int(lo + 2, hi - 2);
        const ans = asks.map((q) => twoAnswer(q, A, B, th, chu));
        if (ans.some((a) => a === null || /null|NaN/.test(a))) continue;
        const stack = Math.max(...[A, B].map((v) => Math.max(...v.map((x) => v.filter((y) => y === x).length)))) ;
        if (stack > 7) continue;
        const o = { lo, hi, unit: th.unit, stack };
        return {
          key: `dst:${th.id}:${A.join(",")}:${B.join(",")}:${JSON.stringify(asks)}`,
          softKey: th.id,
          text: `{下|した}のドットプロットは、1{組|くみ}と2{組|くみ}の${th.title}を{調|しら}べたものです。[[br]]${numberQs(asks.map((q) => twoQuestion(q, th, chu))).join("[[br]]")}`,
          figure: { type: "multi", items: [titledDot(A, o, `1{組|くみ}(${A.length}{人|にん})`), titledDot(B, o, `2{組|くみ}(${B.length}{人|にん})`)] },
          answer: { display: ansJoin(ans), value: { A, B } },
          workspace: linesWs(asks.length),
          meta: { theme: th.id, A, B, asks, chu }
        };
      }
      throw new Error("2つの ドットプロットの 問題が 作れない");
    },
    verify(pr, p) {
      const m = pr.meta, th = thOf(m.theme);
      const A = readDotsT(pr.figure.items[0]), B = readDotsT(pr.figure.items[1]);
      if (A.join() !== m.A.slice().sort((a, b) => a - b).join() || B.join() !== m.B.slice().sort((a, b) => a - b).join()) return "ドットと データが あわない";
      for (const v of [A, B]) if (v.length < p.n[0] || v.length > p.n[1]) return "人数が はんいの そと";
      if (p.sameN && A.length !== B.length) return "人数が ちがう";
      const ans = m.asks.map((q) => twoAnswer(q, A, B, th, m.chu));
      if (ans.some((a) => a === null)) return "くらべられない";
      if (ansJoin(ans) !== pr.answer.display) return "答えが ドットプロットと あわない";
      return null;
    }
  };

  // いろいろな グラフ:どの グラフを つかうと よいか
  const SITU = [
    ["line", "1{日|にち}の{気温|きおん}の{変|か}わり{方|かた}"], ["line", "{育|そだ}てているヒマワリの{高|たか}さの{変|か}わり{方|かた}"], ["line", "{毎月|まいつき}の{図書室|としょしつ}の{貸|か}し{出|だ}し{数|すう}の{変|か}わり{方|かた}"], ["line", "1{年間|ねんかん}の{体重|たいじゅう}の{変|か}わり{方|かた}"],
    ["bar", "{好|す}きなスポーツ{別|べつ}の{人数|にんずう}"], ["bar", "{学年|がくねん}{別|べつ}の{図書室|としょしつ}の{利用者|りようしゃ}の{数|かず}"], ["bar", "{都道府県|とどうふけん}{別|べつ}のりんごの{生産量|せいさんりょう}"], ["bar", "{種類|しゅるい}{別|べつ}のけがをした{人数|にんずう}(どれがいちばん{多|おお}いか)"],
    ["pie", "{好|す}きな{給食|きゅうしょく}のメニューの{割合|わりあい}"], ["pie", "1{日|にち}の{時間|じかん}の{使|つか}い{方|かた}の{割合|わりあい}"], ["pie", "{学校|がっこう}の{土地|とち}の{使|つか}われ{方|かた}の{割合|わりあい}"],
    ["hist", "50m{走|そう}の{記録|きろく}のちらばりのようす"], ["hist", "ソフトボール{投|な}げの{記録|きろく}の{分布|ぶんぷ}"], ["hist", "{通学時間|つうがくじかん}のちらばりのようす"], ["hist", "{握力|あくりょく}の{記録|きろく}の{分布|ぶんぷ}"],
    ["band", "10{年前|ねんまえ}と{今年|ことし}の、{好|す}きな{教科|きょうか}の{割合|わりあい}のちがい"], ["band", "{学年|がくねん}ごとの、{休|やす}み{時間|じかん}の{過|す}ごし{方|かた}の{割合|わりあい}のくらべ"]
  ];
  const GNAME = { bar: "ぼうグラフ", line: "{折|お}れ{線|せん}グラフ", pie: "{円|えん}グラフ", hist: "ヒストグラム", band: "{帯|おび}グラフ" };
  const KANA = ["ア", "イ", "ウ", "エ", "オ"];
  const dsGraphPick = {
    id: "g6.dsGraphPick",
    grade: 6,
    instruction: null,
    defaults: { kinds: ["bar", "line", "pie", "hist"], n: 4 },
    levels: {
      basic: { kinds: ["bar", "line", "pie", "hist"], n: 4 },
      normal: { kinds: ["bar", "line", "pie", "hist"], n: 6 },
      challenge: { kinds: ["bar", "line", "pie", "band", "hist"], n: 6 }
    },
    generate(rng, p) {
      const kinds = p.kinds;
      for (let t = 0; t < 100; t++) {
        const pool = SITU.map((s, i) => [...s, i]).filter((s) => kinds.includes(s[0]));
        // どの グラフも 1つは 出す
        const first = kinds.map((k) => rng.pick(pool.filter((s) => s[0] === k)));
        const rest = rng.shuffle(pool.filter((s) => !first.includes(s))).slice(0, p.n - first.length);
        const pick = rng.shuffle([...first, ...rest]);
        const letter = (g) => KANA[kinds.indexOf(g)];
        return {
          key: `dsg:${pick.map((s) => s[2]).join(",")}`,
          softKey: String(pick[0][2]),
          text: `{次|つぎ}のことを{調|しら}べてグラフに{表|あらわ}すとき、どのグラフを{使|つか}うとよいですか。{下|した}の${KANA[0]}〜${KANA[kinds.length - 1]}からえらびましょう。[[br]]${numberQs(pick.map((s) => s[1])).join("[[br]]")}`,
          figure: { type: "table", head: kinds.map((_, i) => KANA[i]), rows: [kinds.map((k) => GNAME[k])] },
          answer: { display: ansJoin(pick.map((s) => letter(s[0]))), value: pick.map((s) => letter(s[0])) },
          workspace: linesWs(pick.length),
          meta: { ids: pick.map((s) => s[2]), kinds }
        };
      }
      throw new Error("グラフを えらぶ 問題が 作れない");
    },
    verify(pr, p) {
      const { ids, kinds } = pr.meta;
      if (ids.length !== p.n || new Set(ids).size !== ids.length) return "問いの 数が ちがう";
      const gs = ids.map((i) => SITU[i][0]);
      if (kinds.some((k) => !gs.includes(k))) return "出ない グラフが ある";
      if (gs.some((g) => !p.kinds.includes(g))) return "えらべない グラフが ある";
      const want = ansJoin(gs.map((g) => KANA[kinds.indexOf(g)]));
      if (want !== pr.answer.display) return "答えが ちがう";
      if (pr.figure.rows[0].join() !== kinds.map((k) => GNAME[k]).join()) return "えらぶ グラフの 表が ちがう";
      return null;
    }
  };

  return [dsHistDraw, dsFreqRead, dsTwoDot, dsGraphPick];
})();
