// ===== くらしの数学:電車に乗ろう(運賃表・時刻表・発車案内・乗りかえ・着く時刻)。2026/12 ふやした =====
// 先生の 手づくりプリント「くらしの数学/電車に乗ろう」(西舞鶴 → 福知山)を もとにした。
// 運賃は 2026年12月の JR の きっぷ代(大人・片道)。時刻・のりばは れんしゅう用に 毎回 つくる(本物の 時刻表では ない)。
// 設定「えき」で、舞鶴(西舞鶴駅から)/れんしゅう用の駅(名前は 架空)を えらべる。
(() => {
  const { BX, K, fun, tm, clock, WDR, NAMES, comma, SA, lv, P: P0, hasAns, T, rect, line, round, table, draw, htable } = kurashiLib;
  // P に fills(四角に 入れる 答え)と answerFig(答えの 図)を たしたもの
  const P = (o) => {
    const pr = P0(o);
    if (o.fills) pr.answer.fills = o.fills.map(String);
    if (o.answerFig) pr.answer.figure = o.answerFig;
    return pr;
  };
  const RED = "#d7263d";
  const pickAsk = (rng, p, ctx) => Number.isInteger(ctx?.index) ? p.asks[ctx.index % p.asks.length] : rng.pick(p.asks);
  const st = (k, r, o = {}) => ({ k, r, ...o });
  // 駅の名前(漢字は ふりがなつき)
  // 駅・路線の 名前は、ならっていない 漢字でも ひらがなに しないで、いつも 漢字+ふりがな(先生の 希望)。
  // \u0001漢字\u0002かな\u0003 は、ふりがなを つけた あとの 形(renderText が そのまま とおす)
  const nm = (s) => s.k === s.r ? s.r : `\u0001${s.k}\u0002${s.r}\u0003`;
  const eki = (s) => s.k === s.r ? `${s.r}{駅|えき}` : `\u0001${s.k}駅\u0002${s.r}えき\u0003`;
  const yuki = (d) => `${nm(d)}ゆき`;
  // 図の中の 駅の名前は、いつも 漢字+ふりがな(ひらがなにすると 長くなって 図に 入らないので)
  const nmF = (s) => s.k === s.r ? s.r : `\u0001${s.k}\u0002${s.r}\u0003`;
  // 駅の名前の 字の大きさ(長い 名前は 小さく)
  const nmSize = (s, big, mid, small) => { const n = [...s.k].length; return n > 5 ? small : n > 3 ? mid : big; };
  const yukiF = (d) => `${nmF(d)}ゆき`;
  const symF = (sym) => sym.replace(/\{([^|{}]+)\|([^{}]*)\}/g, "\u0001$1\u0002$2\u0003");
  const HM = (t) => [String(Math.floor(t / 60)), String(t % 60)];
  const TBOX = `${BX(14)}{時|じ}${BX(14)}{分|ふん}`;

  // ===== 路線のデータ =====
  // 舞鶴〜綾部〜福知山の JR(舞鶴線 L・山陰線 E)。出発駅は 西舞鶴・東舞鶴・綾部・福知山 から えらぶ。
  // きっぷ代は 2026年12月に 駅探(ekitan.com)で 1つずつ たしかめた 大人・片道の 運賃。
  // pos は 東舞鶴から 普通電車で 何分か(本物の 時刻表の だいたいの 走る時間)。時刻・のりばは れんしゅう用。
  const MZ = [["東舞鶴", "ひがしまいづる", 0], ["西舞鶴", "にしまいづる", 7], ["真倉", "まぐら", 13], ["梅迫", "うめざこ", 21], ["淵垣", "ふちがき", 25], ["綾部", "あやべ", 29], ["高津", "たかつ", 35], ["石原", "いさ", 38], ["福知山", "ふくちやま", 42]];
  // 綾部から 京都(園部)の ほうへ 分かれる 山陰線の 駅(綾部から 何分)
  const MZ_K = [["山家", "やまが", 6], ["立木", "たちき", 11], ["安栖里", "あせり", 19], ["和知", "わち", 23]];
  const MZ_FARE = {
    東舞鶴: { 西舞鶴: 210, 真倉: 240, 梅迫: 330, 淵垣: 420, 綾部: 510, 高津: 590, 石原: 680, 福知山: 770, 山家: 680, 立木: 680, 安栖里: 770, 和知: 860 },
    西舞鶴: { 東舞鶴: 210, 真倉: 190, 梅迫: 240, 淵垣: 240, 綾部: 330, 高津: 510, 石原: 510, 福知山: 590, 山家: 510, 立木: 590, 安栖里: 680, 和知: 680 },
    綾部: { 東舞鶴: 510, 西舞鶴: 330, 真倉: 330, 梅迫: 210, 淵垣: 190, 高津: 190, 石原: 200, 福知山: 240, 山家: 200, 立木: 240, 安栖里: 330, 和知: 330 },
    福知山: { 東舞鶴: 770, 西舞鶴: 590, 真倉: 510, 梅迫: 420, 淵垣: 330, 綾部: 240, 高津: 200, 石原: 190, 山家: 330, 立木: 420, 安栖里: 510, 和知: 510 }
  };
  const MZ_E = new Set(["綾部", "高津", "石原", "福知山", "山家", "立木", "安栖里", "和知"]);
  const MZ_LINES = { L: { mark: "L", name: "{舞鶴線|まいづるせん}", color: "#e8892b" }, E: { mark: "E", name: "{山陰線|さんいんせん}", color: "#5b4aa6" } };
  const mzPos = Object.fromEntries(MZ.map(([k, , t]) => [k, t])), mzKoff = Object.fromEntries(MZ_K.map(([k, , t]) => [k, t]));
  const mzR = Object.fromEntries([...MZ, ...MZ_K].map(([k, r]) => [k, r]));
  // 2つの駅の あいだを 普通電車で 何分か(山陰線の 京都がわは 綾部を とおる)
  const mzPosOf = (k) => k in mzKoff ? { arm: "K", p: mzKoff[k] } : { arm: "M", p: mzPos[k] };
  const mzDist = (a, b) => {
    const A = mzPosOf(a), B = mzPosOf(b);
    if (A.arm === B.arm) return Math.abs(A.p - B.p);
    const [k, m] = A.arm === "K" ? [A, B] : [B, A];
    return k.p + Math.abs(m.p - mzPos["綾部"]);
  };
  // dirs: { キー: [方面の名前, 路線, 行く駅(近いじゅん), 行き先[[駅, よみ, しるし, どこまで, おもさ]], 特急[駅, よみ, しるし, 名前, どこまで], 乗りかえ駅] }
  function mzRoute(from, long, dirs) {
    const D = {};
    for (const [key, [label, line, to, dests, ltd, hub]] of Object.entries(dirs)) {
      const sta = to.map((k) => st(k, mzR[k], { fare: MZ_FARE[from][k], t: mzDist(from, k), line: MZ_E.has(k) && k !== "綾部" ? "E" : "L" }));
      D[key] = {
        line, label, sta, ...hub ? { hub: to.indexOf(hub) } : {},
        dests: dests.map(([k, r, sym, to2, w]) => ({ ...st(k, r), sym, reach: to.indexOf(to2), w })),
        ltd: ltd ? { ...st(ltd[0], ltd[1]), sym: ltd[2], name: ltd[3], reach: to.indexOf(ltd[4]) } : null
      };
    }
    return {
      co: "JR", from: st(from, mzR[from]), lines: MZ_LINES, long, dirs: D,
      corr: MZ.map(([k, r]) => ({ ...st(k, r), fare: MZ_FARE[from][k], origin: k === from })),
      branch: { at: "綾部", line: "E", label: "{山陰線|さんいんせん}({園部|そのべ}・{京都|きょうと}{方面|ほうめん})", sta: MZ_K.map(([k, r]) => ({ ...st(k, r), fare: MZ_FARE[from][k] })) },
      segE: (a, b) => MZ_E.has(a.k) && MZ_E.has(b.k),
      lineNote: "{路線|ろせん}の{色|いろ}は、{綾部駅|あやべえき}で{変|か}わります。"
    };
  }
  const D_W = ["真倉", "梅迫", "淵垣", "綾部", "高津", "石原", "福知山"];
  const ROUTES = {
    maizuru: mzRoute("西舞鶴", "W", {
      E: ["{東舞鶴|ひがしまいづる}{方面|ほうめん}", "L", ["東舞鶴"], [["東舞鶴", "ひがしまいづる", "{東|ひがし}", "東舞鶴", 4], ["敦賀", "つるが", "{敦|つる}", "東舞鶴", 2]], ["東舞鶴", "ひがしまいづる", "{東|ひがし}", "まいづる", "東舞鶴"]],
      W: ["{綾部|あやべ}・{福知山|ふくちやま}{方面|ほうめん}", "L", D_W, [["綾部", "あやべ", "{綾|あや}", "綾部", 3], ["福知山", "ふくちやま", "{福|ふく}", "福知山", 3]], ["京都", "きょうと", "{京|きょう}", "まいづる", "綾部"], "綾部"]
    }),
    higashi: mzRoute("東舞鶴", "W", {
      W: ["{西舞鶴|にしまいづる}・{綾部|あやべ}{方面|ほうめん}", "L", ["西舞鶴", ...D_W], [["西舞鶴", "にしまいづる", "{西|にし}", "西舞鶴", 1], ["綾部", "あやべ", "{綾|あや}", "綾部", 3], ["福知山", "ふくちやま", "{福|ふく}", "福知山", 3]], ["京都", "きょうと", "{京|きょう}", "まいづる", "綾部"], "綾部"]
    }),
    ayabe: mzRoute("綾部", "N", {
      N: ["{西舞鶴|にしまいづる}・{東舞鶴|ひがしまいづる}{方面|ほうめん}", "L", ["淵垣", "梅迫", "真倉", "西舞鶴", "東舞鶴"], [["西舞鶴", "にしまいづる", "{西|にし}", "西舞鶴", 2], ["東舞鶴", "ひがしまいづる", "{東|ひがし}", "東舞鶴", 4]], ["東舞鶴", "ひがしまいづる", "{東|ひがし}", "まいづる", "東舞鶴"], "西舞鶴"],
      S: ["{福知山|ふくちやま}{方面|ほうめん}", "E", ["高津", "石原", "福知山"], [["福知山", "ふくちやま", "{福|ふく}", "福知山", 4], ["豊岡", "とよおか", "{豊|とよ}", "福知山", 1]], ["城崎温泉", "きのさきおんせん", "{城|き}", "きのさき", "福知山"]],
      K: ["{園部|そのべ}・{京都|きょうと}{方面|ほうめん}", "E", ["山家", "立木", "安栖里", "和知"], [["園部", "そのべ", "{園|その}", "和知", 4]], ["京都", "きょうと", "{京|きょう}", "まいづる", null]]
    }),
    fuku: mzRoute("福知山", "W", {
      W: ["{綾部|あやべ}・{東舞鶴|ひがしまいづる}{方面|ほうめん}", "E", ["石原", "高津", "綾部", "淵垣", "梅迫", "真倉", "西舞鶴", "東舞鶴"], [["綾部", "あやべ", "{綾|あや}", "綾部", 3], ["東舞鶴", "ひがしまいづる", "{東|ひがし}", "東舞鶴", 3]], null, "綾部"],
      K: ["{綾部|あやべ}・{園部|そのべ}{方面|ほうめん}", "E", ["石原", "高津", "綾部", "山家", "立木", "安栖里", "和知"], [["園部", "そのべ", "{園|その}", "和知", 4]], ["京都", "きょうと", "{京|きょう}", "きのさき", "綾部"]]
    }),
    // 京都丹後鉄道(宮舞線 M・宮豊線)。運賃は 京都丹後鉄道の 運賃表(駅探の 2026年12月の 運賃と 同じ)
    ktr: (() => {
      const K = [["四所", "ししょ", 200, 7], ["東雲", "しののめ", 250, 12], ["丹後神崎", "たんごかんざき", 350, 17], ["丹後由良", "たんごゆら", 350, 21], ["栗田", "くんだ", 450, 28], ["宮津", "みやづ", 600, 34], ["天橋立", "あまのはしだて", 650, 40]];
      const ES = new Set(["宮津", "天橋立"]);
      const sta = K.map(([k, r, fare, t]) => st(k, r, { fare, t, line: k === "天橋立" ? "E" : "L" }));
      return {
        co: "{京都丹後鉄道|きょうとたんごてつどう}　", childUp: true, from: st("西舞鶴", "にしまいづる"), long: "W",
        lines: { L: { mark: "M", name: "{宮舞線|みやまいせん}", color: "#1f8a70" }, E: { mark: "", name: "{宮豊線|みやとよせん}", color: "#c0533a" } },
        lineNote: "{宮津駅|みやづえき}から{先|さき}は、{宮豊線|みやとよせん}です。",
        corr: [{ ...st("西舞鶴", "にしまいづる"), origin: true }, ...sta],
        segE: (a, b) => ES.has(a.k) && ES.has(b.k),
        dirs: { W: { line: "L", label: "{宮津|みやづ}・{天橋立|あまのはしだて}{方面|ほうめん}", hub: 5, sta, dests: [{ ...st("宮津", "みやづ"), sym: "{宮|みや}", reach: 5, w: 3 }, { ...st("網野", "あみの"), sym: "{網|あみ}", reach: 6, w: 2 }, { ...st("豊岡", "とよおか"), sym: "{豊|とよ}", reach: 6, w: 1 }], ltd: null } }
      };
    })(),
    kaku: (() => {
      const S = (k, fare, t, line) => st(k, k, { fare, t, line });
      const E = [S("みなと", 210, 7, "L")], W = [S("さくら", 190, 5, "L"), S("みどり", 240, 11, "L"), S("あおば", 240, 15, "L"), S("ひかり", 330, 20, "L"), S("もみじ", 420, 25, "E"), S("つばさ", 510, 29, "E"), S("おおぞら", 590, 34, "E")];
      const ES = new Set(["ひかり", "もみじ", "つばさ", "おおぞら"]);
      return {
        co: "", from: st("なかまち", "なかまち"), long: "W",
        lines: { L: { mark: "A", name: "みなと{線|せん}", color: "#2f8fd6" }, E: { mark: "B", name: "やまなみ{線|せん}", color: "#3d9a52" } },
        lineNote: "{路線|ろせん}の{色|いろ}は、ひかり{駅|えき}で{変|か}わります。",
        corr: [...E.slice().reverse(), { ...st("なかまち", "なかまち"), origin: true }, ...W],
        segE: (a, b) => ES.has(a.k) && ES.has(b.k),
        dirs: {
          E: { line: "L", label: "みなと{方面|ほうめん}", sta: E, dests: [{ ...st("みなと", "みなと"), sym: "み", reach: 0, w: 4 }, { ...st("うみべ", "うみべ"), sym: "う", reach: 0, w: 2 }], ltd: { ...st("みなと", "みなと"), sym: "み", name: "かもめ", reach: 0 } },
          W: { line: "L", label: "ひかり・おおぞら{方面|ほうめん}", hub: 3, sta: W, dests: [{ ...st("ひかり", "ひかり"), sym: "ひ", reach: 3, w: 3 }, { ...st("おおぞら", "おおぞら"), sym: "お", reach: 6, w: 3 }], ltd: { ...st("はなまち", "はなまち"), sym: "は", name: "そよかぜ", reach: 3 } }
        }
      };
    })()
  };
  // まっすぐな 路線を 作る(出発駅の 左右に 方面が 1つか 2つ)。sta: [駅, よみ, 運賃, 何分, 路線(L/E)]
  // dests: [駅, よみ, しるし, 何ばんめの 駅まで(-1 は とまらない), おもさ]、ltd: [駅, よみ, しるし, 名前, 何ばんめまで]
  function lineRoute({ co, from, lines, note, childUp, eSet, left, right, long }) {
    const mk = (d) => {
      const sta = d.sta.map(([k, r, fare, t, line]) => st(k, r, { fare, t, line }));
      return {
        line: d.line, label: d.label, sta, ...d.hub != null ? { hub: d.hub } : {},
        dests: d.dests.map(([k, r, sym, reach, w]) => ({ ...st(k, r), sym, reach, w })),
        ltd: d.ltd ? { ...st(d.ltd[0], d.ltd[1]), sym: d.ltd[2], name: d.ltd[3], reach: d.ltd[4] } : null
      };
    };
    const dirs = {};
    if (left) dirs.L = mk(left);
    dirs.R = mk(right);
    const F = st(from[0], from[1]);
    return {
      co, from: F, long, lines, childUp: !!childUp, lineNote: note, dirs,
      corr: [...left ? dirs.L.sta.slice().reverse() : [], { ...F, origin: true }, ...dirs.R.sta],
      segE: (a, b) => eSet.has(a.k) && eSet.has(b.k)
    };
  }
  // 福知山から 山陰線(和田山・豊岡方面)と 福知山線(篠山口・大阪方面)。運賃は 駅探(2026年12月)で たしかめた
  ROUTES.fukuS = lineRoute({
    co: "JR", from: ["福知山", "ふくちやま"], long: "L",
    lines: { L: { mark: "G", name: "{福知山線|ふくちやません}", color: "#e0a400" }, E: { mark: "E", name: "{山陰線|さんいんせん}", color: "#5b4aa6" } },
    note: "{左|ひだり}は{山陰線|さんいんせん}、{右|みぎ}は{福知山線|ふくちやません}です。",
    eSet: new Set(["福知山", "上川口", "下夜久野", "上夜久野", "梁瀬", "和田山", "養父"]),
    left: {
      line: "E", label: "{和田山|わだやま}・{豊岡|とよおか}{方面|ほうめん}", hub: 4,
      sta: [["上川口", "かみかわぐち", 200, 6, "E"], ["下夜久野", "しもやくの", 240, 14, "E"], ["上夜久野", "かみやくの", 420, 26, "E"], ["梁瀬", "やなせ", 510, 31, "E"], ["和田山", "わだやま", 590, 37, "E"], ["養父", "やぶ", 680, 44, "E"]],
      dests: [["和田山", "わだやま", "{和|わ}", 4, 2], ["豊岡", "とよおか", "{豊|とよ}", 5, 3]],
      ltd: ["城崎温泉", "きのさきおんせん", "{城|き}", "こうのとり", 4]
    },
    right: {
      line: "L", label: "{篠山口|ささやまぐち}・{大阪|おおさか}{方面|ほうめん}",
      sta: [["丹波竹田", "たんばたけだ", 200, 7, "L"], ["市島", "いちじま", 240, 12, "L"]],
      dests: [["篠山口", "ささやまぐち", "{篠|ささ}", 1, 3]],
      ltd: ["新大阪", "しんおおさか", "{新|しん}", "こうのとり", -1]
    }
  });
  // 京都丹後鉄道 宮福線(福知山→宮津)。とちゅうの駅は おもな駅だけ。運賃は 丹鉄の 運賃表(駅探で 宮村・宮津・天橋立を たしかめた)
  ROUTES.ktrf = lineRoute({
    co: "{京都丹後鉄道|きょうとたんごてつどう}　", from: ["福知山", "ふくちやま"], long: "R", childUp: true,
    lines: { L: { mark: "F", name: "{宮福線|みやふくせん}", color: "#2e6fb7" }, E: { mark: "", name: "{宮豊線|みやとよせん}", color: "#c0533a" } },
    note: "とちゅうの{駅|えき}は、おもな{駅|えき}だけ のせています。",
    eSet: new Set(["宮津", "天橋立"]),
    right: {
      line: "L", label: "{大江|おおえ}・{宮津|みやづ}{方面|ほうめん}", hub: 6,
      sta: [["牧", "まき", 200, 8, "L"], ["公庄", "ぐじょう", 300, 15, "L"], ["大江", "おおえ", 350, 20, "L"], ["大江山口内宮", "おおえやまぐちないく", 400, 28, "L"], ["喜多", "きた", 650, 43, "L"], ["宮村", "みやむら", 650, 46, "L"], ["宮津", "みやづ", 700, 50, "L"], ["天橋立", "あまのはしだて", 800, 57, "E"]],
      dests: [["宮津", "みやづ", "{宮|みや}", 6, 3], ["天橋立", "あまのはしだて", "{天|あま}", 7, 2]],
      ltd: ["天橋立", "あまのはしだて", "{天|あま}", "はしだて", 7]
    }
  });
  // 京都駅から 嵯峨野線(山陰線)。とちゅうの駅は おもな駅だけ。綾部から 舞鶴線(下の だん)。
  // 運賃は 駅探(2026年12月)で たしかめた(普通・快速の 経路、園部で 乗りかえ)
  ROUTES.kyoto = (() => {
    const W = [["二条", "にじょう", 180, 7], ["嵯峨嵐山", "さがあらしやま", 240, 16], ["亀岡", "かめおか", 410, 27], ["園部", "そのべ", 590, 44]].map(([k, r, fare, t]) => st(k, r, { fare, t, line: "E" }));
    const far = [["和知", "わち", 990], ["綾部", "あやべ", 1340], ["福知山", "ふくちやま", 1520]].map(([k, r, fare]) => ({ ...st(k, r), fare }));
    return {
      co: "JR", from: st("京都", "きょうと"), long: "W",
      lines: { L: { mark: "L", name: "{舞鶴線|まいづるせん}", color: "#e8892b" }, E: { mark: "E", name: "{嵯峨野線|さがのせん}", color: "#5b4aa6" } }, plats: [31, 32, 33],
      lineNote: "とちゅうの{駅|えき}は、おもな{駅|えき}だけ のせています。",
      corr: [{ ...st("京都", "きょうと"), origin: true }, ...W, ...far],
      branch: { at: "綾部", line: "L", label: "{舞鶴線|まいづるせん}", sta: [{ ...st("西舞鶴", "にしまいづる"), fare: 1690 }, { ...st("東舞鶴", "ひがしまいづる"), fare: 1980 }] },
      segE: () => true,
      dirs: {
        W: {
          line: "E", label: "{亀岡|かめおか}・{園部|そのべ}{方面|ほうめん}", hub: 2, sta: W,
          dests: [{ ...st("亀岡", "かめおか"), sym: "{亀|かめ}", reach: 2, w: 2 }, { ...st("園部", "そのべ"), sym: "{園|その}", reach: 3, w: 3 }],
          ltd: { ...st("福知山", "ふくちやま"), sym: "{福|ふく}", name: "きのさき", reach: 3 }
        }
      }
    };
  })();
  // 路線の 名前・方面・会社名なども 漢字+ふりがなに する
  for (const R of Object.values(ROUTES)) {
    R.co = symF(R.co);
    R.lineNote = symF(R.lineNote);
    for (const L of Object.values(R.lines)) L.name = symF(L.name);
    if (R.branch?.label) R.branch.label = symF(R.branch.label);
    for (const D of Object.values(R.dirs)) D.label = symF(D.label);
    R.seg = (a, b) => R.lines[R.segE(a, b) ? "E" : "L"];
  }
  const REAL = ["maizuru", "higashi", "ayabe", "fuku", "ktr", "fukuS", "ktrf", "kyoto"];
  // p.eki → 路線のキー("mix" は 4つの 駅から ランダム)
  // ===== 先生が 自分で 入れる 駅(日本中 どこでも)=====
  // 1行目:出発駅「駅名 よみ」、2行目から:「駅名 よみ きっぷ代 何分」(出発駅から 近い じゅん。よみ・何分は なくてもよい)
  const ownCache = new Map();
  function ownRoute(text) {
    if (ownCache.has(text)) return ownCache.get(text);
    const rows = String(text).split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => l.split(/[\s,、，\u3000]+/).filter(Boolean));
    let R = null;
    if (rows.length >= 2) {
      const parse = (tk) => {
        const o = { k: tk[0], r: tk[0] };
        const nums = [];
        for (const t of tk.slice(1)) {
          if (/^[ぁ-ゖー]+$/.test(t)) o.r = t;
          else if (/^[\d,，]+(円|えん)?$/.test(t) || /^[\d,，]+(分|ふん|ぷん)$/.test(t)) nums.push(t);
        }
        for (const t of nums) {
          const v = Number(t.replace(/[^\d]/g, ""));
          if (/(分|ふん|ぷん)$/.test(t)) o.t = v;
          else if (/(円|えん)$/.test(t) || o.fare == null) o.fare = v;
          else o.t = v;
        }
        return o;
      };
      const from = parse(rows[0]);
      const sta = [];
      let last = 0;
      for (const tk of rows.slice(1, 9)) {
        const o = parse(tk);
        if (!(o.fare > 0) || o.k === from.k) continue;
        o.t = o.t > last ? o.t : last + 5;
        last = o.t;
        sta.push(st(o.k, o.r, { fare: o.fare, t: o.t, line: "L" }));
      }
      if (sta.length) {
        const n = sta.length, end = sta[n - 1], hub = n >= 3 ? Math.floor((n - 1) / 2) : null;
        const dests = [{ ...st(end.k, end.r), sym: symOf(end), reach: n - 1, w: 3 }, ...hub != null ? [{ ...st(sta[hub].k, sta[hub].r), sym: symOf(sta[hub]), reach: hub, w: 2 }] : []];
        const L = { mark: "", name: "", color: "#4a78a8" };
        R = {
          co: "", own: true, from: st(from.k, from.r), long: "W", lines: { L }, seg: () => L, lineNote: "", corr: [{ ...st(from.k, from.r), origin: true }, ...sta], branch: null,
          dirs: { W: { line: "L", label: `${nm(end)}{方面|ほうめん}`, sta, dests, ltd: null, ...hub != null ? { hub } : {} } }
        };
      }
    }
    ownCache.set(text, R);
    return R;
  }
  // 時刻表の しるし(はじめの 1字。よみの はじめの 1字を ふりがなに)
  const symOf = (s) => s.k === s.r ? [...s.k][0] : `\u0001${[...s.k][0]}\u0002${[...s.r][0]}\u0003`;

  // 出発駅・行き先を 検索で えらんだときは、駅の あみ(part5b_trainnet.js)から 路線の データを 作る(キーは net:出発>行き先)
  const NET = kurashiLib.trainNet;
  const routeOf = (ek) => String(ek).startsWith("own:") ? ownRoute(String(ek).slice(4)) : String(ek).startsWith("net:") ? NET.build(...String(ek).slice(4).split(">")) : ROUTES[ek];
  const optOn = (v) => v && v !== "auto";
  const routeKey = (p, rng) => {
    // 先生が 自分で 入れた 駅(いちばん 先)
    if (optOn(p.jibun) && ownRoute(String(p.jibun))) return `own:${String(p.jibun)}`;
    // 行き先だけ 入れた ときは 西舞鶴から。西舞鶴から 行けない ときは、行き先と 同じ 県の 駅から
    if (!optOn(p.hatsu) && optOn(p.chaku) && !optOn(p.jibun)) {
      const t = String(p.chaku).trim();
      for (let k = 0; k < 30; k++) {
        let t1 = NET.isRand(t) ? NET.randSta(t, rng, "西舞鶴") : t, h1 = "西舞鶴";
        if (!t1 && NET.isRand(t)) t1 = NET.randSta(t, rng);
        if (!t1) break;
        // 行き先が きまって いる ときは、出発駅も いつも 同じに(行き先の 名前から きめる)
        let hs = [...t1].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
        const r2 = NET.isRand(t) ? rng : { next: () => ((hs = (hs * 1103515245 + 12345) >>> 0) / 4294967296) };
        if (NET.warn(h1, t1) || !NET.build(h1, t1)?.tgt) h1 = NET.randSta(`ランダム:${NET.prefOf(t1)}`, r2, t1);
        if (h1 && NET.build(h1, t1)) return `net:${h1}>${t1}`;
        if (!NET.isRand(t)) break;
      }
    }
    if (optOn(p.hatsu)) {
      const t = optOn(p.chaku) ? String(p.chaku).trim() : "", h = String(p.hatsu).trim();
      // 「ランダム(地方・県・市町村)」は 問題ごとに その 中の 駅を えらぶ(行き先は 出発駅から 行ける 駅)
      if (NET.isRand(h) || NET.isRand(t)) {
        for (let k = 0; k < 30; k++) {
          const h1 = NET.isRand(h) ? NET.randSta(h, rng) : h;
          if (!h1) break;
          const t1 = NET.isRand(t) ? NET.randSta(t, rng, h1) : t;
          if (NET.isRand(t) && !t1 && k < 29) continue;
          if (NET.build(h1, t1)) return `net:${h1}>${t1}`;
        }
      } else if (NET.build(h, t)) return `net:${h}>${t}`;
    }
    return p.eki === "mix" ? rng.pick(REAL) : ROUTES[p.eki] ? p.eki : "maizuru";
  };
  const dirKeys = (R) => Object.keys(R.dirs);
  // 方面を えらぶ(遠くまで 行く 方面を 多めに)
  const pickDir = (rng, R) => dirKeys(R).length === 1 || rng.chance(0.65) ? R.long : rng.pick(dirKeys(R).filter((k) => k !== R.long));
  // きっぷを 買える 駅(運賃表の 駅ぜんぶ)
  const fareList = (R) => [...R.corr.filter((s) => !s.origin), ...R.branch ? R.branch.sta : []];
  const fareOf = (R, k) => (fareList(R).find((s) => s.k === k) || {}).fare;
  // 乗りかえ駅までの 電車と、いちばん 遠くまで 行く 電車
  // 快速(d.kind)は とまらない 駅が ある(d.skip:sta の 番号)
  const stopsAt = (d, i) => d.reach >= i && !(d.skip || []).includes(i);
  const locals = (D) => {
    const l = D.dests.filter((d) => !d.kind);
    return l.length ? l : D.dests;
  };
  const shortOf = (D) => locals(D).find((d) => d.reach === D.hub) || locals(D)[0];
  const longOf = (D) => D.dests.reduce((a, d) => d.reach > a.reach || d.reach === a.reach && a.kind && !d.kind ? d : a);
  const offT = (D, tr, i) => tr.ltd ? Math.round(D.sta[i].t * 0.8) : D.sta[i].t;
  const reaches = (tr, i) => stopsAt(tr.d, i);
  // 出発駅から sta[i] までの 時間(快速は 少し 早い)
  const runT = (D, d, i) => d && d.kind ? Math.round(D.sta[i].t * 0.85) : D.sta[i].t;
  // 種別(ふりがなつき・答え用)
  const KIND = { 快速: "{快速|かいそく}", 新快速: "{新快速|しんかいそく}", 丹波路快速: "{丹波路快速|たんばじかいそく}", 大和路快速: "{大和路快速|やまとじかいそく}", 関空快速: "{関空快速|かんくうかいそく}", 紀州路快速: "{紀州路快速|きしゅうじかいそく}", みやこ路快速: "みやこ{路快速|じかいそく}" };
  const kindF = (k) => KIND[k] || k;
  const kindR = (tr) => tr.ltd ? "{特急|とっきゅう}" : tr.d.kind ? kindF(tr.d.kind) : "\u0001普通\u0002ふつう\u0003";
  const kindP = (tr) => tr.ltd ? "特急" : tr.d.kind ? kindF(tr.d.kind) : "普通";
  // 行く 駅に とまらない 快速が あるときの ことわり
  const skipNote = (trs, i, tgt) => {
    // 快速は 種別で、普通は 行き先で いう
    const ks = [...new Set(trs.filter((x) => !x.ltd && x.d.reach >= i && (x.d.skip || []).includes(i)).map((x) => x.d.kind ? kindF(x.d.kind) : `${yukiF(x.d)}の{普通|ふつう}`))];
    return ks.length ? `${ks.join("・")}は、${eki(tgt)}にとまりません。` : "";
  };
  const wpick = (rng, list) => {
    let r = rng.next() * list.reduce((a, x) => a + (x.w || 1), 0);
    for (const x of list) if ((r -= x.w || 1) < 0) return x;
    return list[list.length - 1];
  };
  // 1時間に 何本かの 電車をつくる(同じ方面は 8分 いじょう あける)
  function makeTrains(rng, R, dir, h0, nh, o = {}) {
    const D = R.dirs[dir], out = [];
    let last = -99, lastLtd = -999;
    for (let h = h0; h < h0 + nh; h++) {
      const n = rng.pick(o.many ? [2, 2, 3] : [1, 2, 2, 3]);
      const mins = [];
      for (let t = 0; t < 60 && mins.length < n; t++) {
        const m = rng.int(0, 59), T0 = h * 60 + m;
        if (T0 - last < 8 && !mins.length) continue;
        if (mins.some((x) => Math.abs(x - m) < 9)) continue;
        mins.push(m);
      }
      mins.sort((a, b) => a - b);
      for (const m of mins) {
        const dep = h * 60 + m;
        const ltd = !!o.ltd && !!D.ltd && dep - lastLtd > 80 && rng.chance(0.28);
        if (ltd) lastLtd = dep;
        out.push({ dir, dep, ltd, d: ltd ? D.ltd : wpick(rng, D.dests) });
        last = dep;
      }
    }
    return out;
  }
  const dayWords = (rng, holiday) => holiday ? rng.pick(["{土曜日|どようび}", "{日曜日|にちようび}", "{祝日|しゅくじつ}"]) : WDR[rng.int(1, 5)];
  const symLegend = (D, ltd, kinds = []) => [...D.dests, ...ltd && D.ltd ? [D.ltd] : []].filter((d, i, a) => a.findIndex((x) => x.sym === d.sym) === i).map((d) => `${symF(d.sym)}＝${yukiF(d)}`).join("　") + (ltd ? "　■は{特急|とっきゅう}" : "") + (kinds.length ? `　□は${kinds.map(kindF).join("・")}` : "");

  // ===== 図の部品 =====
  // 路線の しるし(色の 四角に L・E)
  const markBox = (x, y, L, s = 6) => L.mark ? [rect(x, y, s, s, { w: 0, fill: L.color }), T(x + s / 2, y + s * 0.78, L.mark, s * 0.72, { bold: true, color: "#fff" })] : [rect(x, y + s * 0.35, s, s * 0.3, { w: 0, fill: L.color })];

  // 運賃表(駅を 横に ならべて、上に 運賃)
  function fareMap(R) {
    const row = R.corr;
    const n = row.length, X0 = 11, X1 = 161, dx = (X1 - X0) / (n - 1), items = [];
    items.push(round(0.5, 0.5, 171, 55, 2, { w: 0.4, fill: "#f7f5ef" }));
    items.push(T(5, 9, `${R.co}きっぷ{運賃|うんちん}`, 5.6, { anchor: "start", bold: true }));
    items.push(T(5, 15.5, `${eki(R.from)}から　／　{大人|おとな}・{片道|かたみち}`, 3.4, { anchor: "start" }));
    // 会社の名前が 長いときは、路線の しるしを 2だんめの 右に
    const longCo = R.co.length > 4, ly = longCo ? 11 : 4.5;
    // 路線の しるし(名前の 長さで ならべる。入りきらないときは 2だんめ)
    const plainLen = (t) => [...String(t).replace(/\u0001([^\u0002]*)\u0002[^\u0003]*\u0003/g, "$1").replace(/\{([^|{}]+)\|[^{}]*\}/g, "$1")].length;
    // この 運賃表に 出てくる 路線だけ
    const used = [...row.slice(1).map((b, i) => R.seg(row[i], b)), ...R.branch ? [R.lines[R.branch.line]] : []];
    const LS = used.filter((L, i, a) => L && L.name && a.findIndex((x) => x.name === L.name) === i).slice(0, 3);
    const lw = LS.map((L) => 7.5 + plainLen(L.name) * 3.7 + 5), total = lw.reduce((a, b) => a + b, 0);
    let lx = longCo || total > 120 ? 168 - total : Math.min(92, 168 - total), ly2 = longCo || total > 120 ? 11 : ly;
    LS.forEach((L, i) => {
      items.push(...markBox(lx, ly2, L, 5.5), T(lx + 7.5, ly2 + 4.5, L.name, 3.6, { anchor: "start", bold: true }));
      lx += lw[i];
    });
    const yF = 21, yL = 34, yN = 43;
    row.forEach((s, i) => {
      const x = X0 + dx * i;
      if (s.origin) items.push(rect(x - 7.6, yF, 15.2, 7.5, { w: 0, fill: "#b8282e" }), T(x, yF + 5.5, "{出発|しゅっぱつ}", 3.8, { bold: true, color: "#fff" }));
      else items.push(rect(x - 7.6, yF, 15.2, 7.5, { w: 0.4, fill: "#fff" }), T(x, yF + 5.5, `${comma(s.fare)}{円|えん}`, s.fare >= 1000 ? 3.1 : 3.6, { bold: true }));
    });
    for (let i = 0; i < n - 1; i++) {
      const a = row[i], b = row[i + 1];
      items.push(line(X0 + dx * i, yL, X0 + dx * (i + 1), yL, 2.2, { color: R.seg(a, b).color }));
    }
    row.forEach((s, i) => {
      const x = X0 + dx * i;
      items.push({ t: "circle", cx: x, cy: yL, r: 1.6, w: 0.5, fill: "#fff" });
      items.push(T(x, yN, nmF(s), nmSize(s, 4.2, 3.6, 2.8), { bold: true }));
    });
    // 綾部から 分かれる 山陰線(京都がわ)は、下の だんに 左むきに かく
    let H = 56;
    if (R.branch) {
      const ia = row.findIndex((s) => s.k === R.branch.at), xa = X0 + dx * ia, yB = 56, yBF = 59.5, yBN = 52.5;
      const bc = R.lines[R.branch.line].color;
      // 左に 入らないときは 右に かく
      const sgn = ia >= R.branch.sta.length || ia >= n - 1 - ia ? -1 : 1, bn = Math.min(R.branch.sta.length, sgn < 0 ? ia : n - 1 - ia);
      const bsta = R.branch.sta.slice(0, bn);
      items.push(line(xa, yN + 1.5, xa, yB, 2.2, { color: bc }), line(xa, yB, xa + sgn * dx * bsta.length, yB, 2.2, { color: bc }));
      bsta.forEach((s, j) => {
        const x = xa + sgn * dx * (j + 1);
        items.push({ t: "circle", cx: x, cy: yB, r: 1.6, w: 0.5, fill: "#fff" }, T(x, yBN, nmF(s), [...s.k].length > 2 ? 3.6 : 4.2, { bold: true }));
        items.push(rect(x - 7.6, yBF, 15.2, 7.5, { w: 0.4, fill: "#fff" }), T(x, yBF + 5.5, `${comma(s.fare)}{円|えん}`, s.fare >= 1000 ? 3.1 : 3.6, { bold: true }));
      });
      items.push(T(xa + sgn * (dx * bsta.length + 3), yB + 1.2, sgn < 0 ? "◀" : "▶", 3, { anchor: sgn < 0 ? "end" : "start" }), T(xa - sgn * 4, yB + 1.3, R.branch.label, 3, { anchor: sgn < 0 ? "start" : "end" }));
      H = 76;
    }
    items.push(T(5, H - 5, R.lineNote, 2.9, { anchor: "start" }));
    if (!R.own) items.push(T(168, H - 5, "(2026{年|ねん}12{月|がつ}の{運賃|うんちん})", 2.9, { anchor: "end" }));
    items[0] = round(0.5, 0.5, 171, H - 1, 2, { w: 0.4, fill: "#f7f5ef" });
    return draw(172, H, items);
  }

  // 駅の 時刻表(平日・土休日)
  function timetableFig(R, dir, cols, hours) {
    const D = R.dirs[dir], L = R.lines[D.line], items = [];
    const rowH = 9.5, top = 26, colW = (168 - (cols.length - 1) * 2) / cols.length, H = top + hours.length * rowH + 10;
    items.push(rect(0.5, 0.5, 171, H - 0.5, { w: 0.5, fill: "#f7f5ef" }));
    items.push(...markBox(4, 3, L, 6.5), T(13, 8.6, `${L.name}　${eki(R.from)}　{時刻表|じこくひょう}`, 5, { anchor: "start", bold: true }));
    items.push(rect(2, 12, 168, 7, { w: 0, fill: "#d6e2ea" }), T(5, 17.2, D.label, 4, { anchor: "start", bold: true }));
    const anyLtd = cols.some((c) => c.trains.some((x) => x.ltd));
    cols.forEach((c, ci) => {
      const x0 = 2 + ci * (colW + 2);
      items.push(rect(x0, 19.5, colW, 6.2, { w: 0, fill: c.fill }), T(x0 + 3, 24.2, c.label, 3.8, { anchor: "start", bold: true }));
      hours.forEach((h, hi) => {
        const y = top + hi * rowH;
        items.push(rect(x0, y, colW, rowH, { w: 0, fill: hi % 2 ? "#eef1ee" : "#ffffff" }), rect(x0, y, 11, rowH, { w: 0, fill: "#d3dbe0" }), T(x0 + 5.5, y + 6.9, h, 5, { bold: true }));
        const list = c.trains.filter((tr) => Math.floor(tr.dep / 60) === h);
        const ew = Math.min(20, (colW - 13) / 3);
        list.forEach((tr, k) => {
          const x = x0 + 13 + k * ew, mm = String(tr.dep % 60).padStart(2, "0");
          if (tr.ltd) items.push(rect(x - 1, y + 1.4, ew - 2, rowH - 2.8, { w: 0, fill: "#c0262d" }));
          else if (tr.d.kind) items.push(rect(x - 1, y + 1.4, ew - 2, rowH - 2.8, { w: 0.7, color: "#e07b00", fill: "#fff3e0" }));
          const col = tr.ltd ? { color: "#fff" } : {};
          items.push(T(x + 0.4, y + 6.9, mm, 4.8, { anchor: "start", bold: true, ...col }), T(x + 6.8, y + 6.9, symF(tr.d.sym), 3.6, { anchor: "start", ...col }));
        });
      });
    });
    const kinds = [...new Set(cols.flatMap((c) => c.trains.filter((x) => !x.ltd && x.d.kind).map((x) => x.d.kind)))];
    items.push(T(4, H - 3, symLegend(D, anyLtd, kinds), 3.1, { anchor: "start" }));
    return draw(172, H, items);
  }

  // 発車案内(くろい 板)
  function boardFig(R, title, mark, rows) {
    const b = boardItems(title, mark, rows, 0);
    return draw(172, b.h, b.items);
  }
  const shiftY = (it, dy) => { const o = { ...it }; if (o.pts) o.pts = o.pts.map(([x, y]) => [x, y + dy]); for (const k of ["y", "y1", "y2", "cy"]) if (typeof o[k] === "number") o[k] += dy; return o; };
  // 発車案内を 2つ(乗る 方面と 反対の 方面)。boards:[{ title, mark, rows }]
  function boardsFig(boards, side) {
    const items = [];
    if (side) {
      // 横に ならべる:同じ 形の 板を 小さく(よこ 84/172、たて 0.7、字 0.65)
      const sx = 84 / 172, sy = 0.7, st = 0.65;
      const sc = (it, x0) => {
        const o = { ...it };
        if (o.pts) o.pts = o.pts.map(([x, y]) => [x0 + x * sx, y * sy]);
        if (o.t === "text") o.x = x0 + o.x * sx, o.y *= sy, o.size = Math.max(o.size * st, 1.9);
        if (o.t === "line") o.x1 = x0 + o.x1 * sx, o.x2 = x0 + o.x2 * sx, o.y1 *= sy, o.y2 *= sy;
        if (typeof o.w === "number") o.w *= 0.7;
        return o;
      };
      const bs = boards.map((bd, i) => { const b = boardItems(bd.title, bd.mark, bd.rows, 0); return { h: b.h * sy, items: b.items.map((it) => sc(it, i * 88)) }; });
      bs.forEach((b) => items.push(...b.items));
      return draw(172, Math.max(...bs.map((b) => b.h)), items);
    }
    let y = 0;
    for (const bd of boards) { const b = boardItems(bd.title, bd.mark, bd.rows, y); items.push(...b.items); y += b.h + 4; }
    return draw(172, y - 4, items);
  }
  function boardItems(title, mark, rows, y0) {
    const rowH = 9.6, top = 17, H = top + rows.length * rowH + 2.5, items = [];
    items.push(rect(0.5, 0.5, 171, H - 0.5, { w: 1.2, fill: "#1d1d1d" }));
    if (mark) items.push(...markBox(4, 3.2, mark, 6.5));
    items.push(T(mark ? 13 : 5, 8.8, title, 5, { anchor: "start", bold: true, color: "#fff" }));
    const hy = 15.2, hc = { color: "#c9c9c9" };
    items.push(T(17, hy, "{種別|しゅべつ}", 2.9, hc), T(47, hy, "{列車名|れっしゃめい}", 2.9, hc), T(84, hy, "{時刻|じこく}", 2.9, hc), T(122, hy, "{行先|ゆきさき}", 2.9, hc), T(158, hy, "のりば", 2.9, hc));
    rows.forEach((r, i) => {
      const y = top + i * rowH;
      items.push(line(3, y + rowH - 0.3, 169, y + rowH - 0.3, 0.25, { color: "#444" }));
      if (r.ltd) items.push(rect(5, y + 1.6, 24, rowH - 3.2, { w: 0, fill: "#c62d32" }));
      else if (r.d.kind) items.push(rect(5, y + 1.6, 24, rowH - 3.2, { w: 0, fill: "#e07b00" }));
      else items.push(rect(5, y + 1.6, 24, rowH - 3.2, { w: 0.5, color: "#fff", fill: "none" }));
      const kl = r.ltd ? 2 : [...(r.d.kind || "普通")].length;
      items.push(T(17, y + 7.1, kindR(r), kl <= 2 ? 4.4 : kl === 3 ? 4.2 : kl === 4 ? 3.8 : kl === 5 ? 3.3 : 2.8, { bold: true, color: "#fff" }));
      if ((r.ltd || r.d.kind) && r.d.name && !r.note) items.push(T(47, y + 6.9, r.d.name, 3.4, { color: "#fff" }));
      // おくれ・運休(列車名の ところに)
      if (r.note) items.push(T(47, y + 6.9, r.note, 3.6, { bold: true, color: r.cancel ? "#ff6b6b" : "#ffd66b" }));
      items.push(T(84, y + 7.7, clock(r.dep), 6.2, { bold: true, color: "#fff" }));
      items.push(T(122, y + 7.6, nmF(r.d), 5, { bold: true, color: "#ffd66b" }));
      items.push(T(158, y + 7.7, r.plat, 5.8, { bold: true, color: "#fff" }));
    });
    return { h: H, items: y0 ? items.map((it) => shiftY(it, y0)) : items };
  }

  // 列車の 時刻(駅を 横に、電車を たてに)
  function trainTableFig(R, trains) {
    const D = R.dirs[R.long], sta = [R.from, ...D.sta], cw = (172 - 27) / sta.length;
    const head = [{ s: "{電車|でんしゃ}", bold: true }, ...sta.map((s) => ({ s: nmF(s), bold: true, size: nmSize(s, 3.7, 3.2, 2.5) }))];
    const rows = trains.map((tr) => [
      tr.d.kind ? { s: `${yukiF(tr.d)}(${kindF(tr.d.kind)})`, size: Math.min(3.4, 25 / ([...tr.d.k].length + 4 + tr.d.kind.length)), bold: true } : { s: yukiF(tr.d), size: 3.4, bold: true },
      ...sta.map((s, j) => {
        if (j === 0) return { s: `${clock(tr.dep)}{発|はつ}`, size: 3.5, bold: true };
        const i = j - 1;
        if (!reaches(tr, i)) return i <= tr.d.reach ? { s: "{通過|つうか}", size: 3 } : { s: "―", size: 3.5 };
        const t = tr.dep + runT(D, tr.d, i);
        return { s: i === tr.d.reach ? `${clock(t)}{着|ちゃく}` : clock(t), size: 3.5, ...i === tr.d.reach ? { bold: true } : {} };
      })
    ]);
    const tb = table(0.5, 0.5, [27, ...sta.map(() => cw - 0.01)], [12, ...trains.map(() => 12)], [head, ...rows], { head: 1, headCol: 1, size: 3.5 });
    return draw(172, tb.h + 7, [...tb.items, T(2, tb.h + 5.8, `{発|はつ}＝{出|で}る{時刻|じこく}　{着|ちゃく}＝{着|つ}く{時刻|じこく}　―＝この{駅|えき}までは{行|い}きません${trains.some((x) => x.d.kind) ? "　{通過|つうか}＝とまらない" : ""}`, 3, { anchor: "start" })]);
  }

  // 路線(出発駅 → 乗りかえの 駅 → 終点)と、電車の 行き先の 矢印。{ items, h }
  function lineItems(R, dk = R.long, Dx = null) {
    const D = Dx || R.dirs[dk], sta = [{ ...R.from, origin: true }, ...D.sta], n = sta.length, X0 = 10, X1 = 160, dx = (X1 - X0) / (n - 1), items = [];
    const yL = 13;
    for (let i = 0; i < n - 1; i++) items.push(line(X0 + dx * i, yL, X0 + dx * (i + 1), yL, 2, { color: R.seg(sta[i], sta[i + 1]).color }));
    sta.forEach((s, i) => {
      const x = X0 + dx * i;
      items.push({ t: "circle", cx: x, cy: yL, r: i === 0 ? 2.2 : 1.6, w: 0.5, fill: i === 0 ? "#333" : "#fff" });
      items.push(T(x, 8, nmF(s), nmSize(s, 3.8, 3.3, 2.7), { bold: true }));
    });
    // 乗りかえの 道(tx)では、乗る 電車は 乗りかえの 駅から ちがう 方へ 行く(off:ななめの 矢じるし)、つぎの 電車は 乗りかえの 駅から 出る(start)
    const ds = [...D.dests, ...D.long && D.long.start != null ? [D.long] : []];
    ds.forEach((d, k) => {
      const y = 25 + k * 10, xe = X0 + dx * (d.reach + 1), xs = d.start != null ? X0 + dx * (d.start + 1) : X0;
      if (d.off) {
        const x2 = Math.min(xe + 6, 171), y2 = y + 5, ang = Math.atan2(y2 - y, x2 - xe), ax = (a, r) => [x2 - 3 * Math.cos(ang) + r * Math.sin(ang), y2 - 3 * Math.sin(ang) - r * Math.cos(ang)];
        items.push(line(xs, y, xe, y, 0.9), line(xe, y, x2 - 2.2 * Math.cos(ang), y2 - 2.2 * Math.sin(ang), 0.9), { t: "poly", pts: [[x2, y2], ax(0, 1.7), ax(0, -1.7)], w: 0.3, fill: "#000" });
      } else items.push(line(xs, y, xe - 2.5, y, 0.9), { t: "poly", pts: [[xe, y], [xe - 3, y - 1.7], [xe - 3, y + 1.7]], w: 0.3, fill: "#000" });
      items.push(T((xs + xe) / 2, y - 2, d.kind ? `${yukiF(d)}(${kindF(d.kind)})` : yukiF(d), 3.5, { bold: true }));
      // 快速は とまる 駅に ●
      if (d.kind || (d.skip || []).length) for (let i = 0; i <= d.reach; i++) if (!(d.skip || []).includes(i)) items.push({ t: "circle", cx: X0 + dx * (i + 1) - (i === d.reach ? 3.6 : 0), cy: y, r: 1.1, w: 0, fill: "#e07b00" });
    });
    const anyK = ds.some((d) => d.kind || (d.skip || []).length), h0 = 25 + (ds.length - 1) * 10 + 5 + (ds.some((d) => d.off) ? 3 : 0);
    if (anyK) items.push({ t: "circle", cx: 12, cy: h0 + 1.5, r: 1.1, w: 0, fill: "#e07b00" }, T(14.5, h0 + 2.7, "…とまる{駅|えき}(とまらない{駅|えき}が ある{電車|でんしゃ})", 3.2, { anchor: "start" }));
    return { items, h: h0 + (anyK ? 5 : 0) };
  }

  // ○を つける えらびかた(○の 中心を かえす)
  function choiceRow(y, labels, W = 172) {
    const n = labels.length, cw = W / n, items = [], centers = [];
    labels.forEach((lb, i) => {
      const cx = cw * i + 10;
      items.push({ t: "circle", cx, cy: y - 1.5, r: 2.6, w: 0.5, fill: "#fff" }, T(cx + 4.5, y, lb, 4.4, { anchor: "start" }));
      centers.push([cx, y - 1.5]);
    });
    return { items, centers };
  }
  const ring = ([cx, cy]) => ({ t: "circle", cx, cy, r: 4.6, w: 0.8, color: RED, fill: "none" });

  // ===== 1 きっぷを 買う(運賃表) =====
  // こどもは 大人の 半分。JR は 10円より 下を 切り捨て、京都丹後鉄道は 切り上げ
  const child = (f, up) => (up ? Math.ceil : Math.floor)(f / 2 / 10) * 10;
  // ===== JR の 会社を またいで 遠くの 駅へ(西舞鶴 → 名古屋・東京 など):全部の キロで 運賃表を 見る =====
  const farKey = (p, rng) => {
    if (!optOn(p.chaku) || optOn(p.jibun)) return null;
    const t0 = String(p.chaku).trim(), h0 = optOn(p.hatsu) ? String(p.hatsu).trim() : "";
    for (let k = 0; k < (NET.isRand(t0) || NET.isRand(h0) ? 6 : 1); k++) {
      const h = NET.isRand(h0) ? NET.randSta(h0, rng) : h0 || "西舞鶴", t = NET.isRand(t0) ? NET.randSta(t0, rng) : t0;
      const J = h && t && NET.jr3(h, t);
      // 運賃表に のる きょり だけ(とても 遠い ところは まだ)
      if (J && J.base && J.rows.some((r) => r[2] === J.base)) return `${h}>${t}`;
    }
    return null;
  };
  function farFig(J) {
    const parts = J.parts, n = parts.length, X0 = 14, X1 = 158, dx = (X1 - X0) / n, items = [], yL = 30;
    const kmS = (v) => (v % 10 ? (v / 10).toFixed(1) : String(v / 10));
    parts.forEach((g, i) => {
      const xa = X0 + dx * i, xb = xa + dx, xm = (xa + xb) / 2;
      items.push(line(xa, yL, xb, yL, 2.4, { color: g.lines[0]?.color || "#888" }));
      items.push(T(xm, 17, g.coName, 3.6, { bold: true }));
      const ln = g.lines.slice(0, 2).map((l) => l.name).join("・") + (g.lines.length > 2 ? "など" : "");
      items.push(T(xm, 23.5, ln, plainN(ln) > 12 ? 2.5 : 3, {}));
      items.push(T(xm, 47, `${kmS(g.km)}km`, 3.6, { bold: true }));
    });
    for (let i = 0; i <= n; i++) {
      const x = X0 + dx * i, s2 = i < n ? parts[i].fromS : parts[n - 1].toS;
      items.push({ t: "circle", cx: x, cy: yL, r: 2.1, w: 0.6, fill: "#fff" });
      items.push(T(x, 39.5, nmF(s2), nmSize(s2, 4, 3.4, 2.8), { bold: true }));
    }
    items.push(T(5, 8, `{行|い}き{方|かた}(JRの {会社|かいしゃ}が かわる {駅|えき}は ●)`, 3.4, { anchor: "start", bold: true }));
    for (let i = 1; i < n; i++) items.push({ t: "circle", cx: X0 + dx * i, cy: yL, r: 1.1, w: 0, fill: "#333" });
    const conv = J.conv ? "{運賃計算|うんちんけいさん}キロ" : "{営業|えいぎょう}キロ";
    items.push(T(86, 55, `${conv}は {全部|ぜんぶ}で ${kmS(J.km)}km　→　${J.K}km(1km{未満|みまん}は {切|き}り{上|あ}げ)`, 3.4, { bold: true }));
    let y = 62;
    if (J.cityTo || J.cityFrom) { items.push(T(86, y, `(${[J.cityFrom, J.cityTo].filter(Boolean).map((c) => `${c}{駅|えき}から`).join("・")}のキロで {計算|けいさん}します)`, 2.9, {})); y += 6; }
    // 運賃表
    const tx = 40, tw = 92, rh = 6.4;
    items.push(rect(tx, y, tw, rh, { w: 0.4, fill: "#eef3f7" }), T(tx + tw / 2, y + 4.6, `JRの{運賃表|うんちんひょう}(${J.chihoT ? "{地方交通線|ちほうこうつうせん}" : "{幹線|かんせん}"}・{大人|おとな})`, 3.3, { bold: true }));
    J.rows.forEach(([a, b, yen], i) => {
      const yy = y + rh * (i + 1);
      items.push(rect(tx, yy, tw, rh, { w: 0.4, fill: "#fff" }), line(tx + 52, yy, tx + 52, yy + rh, 0.4));
      items.push(T(tx + 26, yy + 4.6, `${a}km〜${b}km`, 3.3, {}), T(tx + 72, yy + 4.6, `${comma(yen)}{円|えん}`, 3.4, { bold: true }));
    });
    y += rh * (J.rows.length + 1) + 3;
    for (const a of J.adds || []) { items.push(T(86, y + 3, `${a.name}の {区間|くかん}(${Math.max(1, Math.ceil(a.km / 10))}km)が あるので、{運賃表|うんちんひょう}の {金額|きんがく}に ${a.yen}{円|えん} たします`, 3.1, { color: RED, bold: true })); y += 6.5; }
    if ((J.adds || []).length) y += 0.5;
    const H = y + 1;
    return draw(172, H, [round(0.5, 0.5, 171, H - 1, 2, { w: 0.4, fill: "#f7f5ef" }), ...items]);
  }
  function farProblem(rng, p, ctx, fk, ask) {
    const [h, t] = fk.split(">"), J = NET.jr3(h, t), f = J.fare, who = rng.pick(NAMES), fig = farFig(J);
    const head = `${who}さんは、${eki(J.fromS)}から${eki(J.toS)}まで、JRで行きます。とちゅうでJRの会社がかわりますが、きっぷは1まいで買えます。きっぷ代は、全部のキロで運賃表を見て決めます。[[br]]`;
    const meta = { far: fk, ask }, key = `ktf:far:${fk}:${ask}:${who}`, sk = `far:${fk}:${ask}`;
    const oneF = J.add ? SA(`${comma(J.base)}＋${J.adds.map((a) => a.yen).join("＋")}＝${comma(f)}`, `${comma(f)}円`) : `${comma(f)}円`;
    if (ask === "one") return P({ key, text: `${head}大人1人のきっぷ代はいくらですか。`, figure: fig, lines: !!J.add, ans: oneF, softKey: sk, meta: { ...meta, want: f } });
    const note = `大人1人の片道のきっぷ代は${comma(f)}円です。`;
    if (ask === "round") return P({ key, text: `${head}${note}行きと帰り(往復)で、大人1人のきっぷ代はいくらですか。`, figure: fig, lines: true, ans: SA(`${comma(f)}×2＝${comma(f * 2)}`, `${comma(f * 2)}円`), softKey: sk, meta: { ...meta, want: f * 2 } });
    if (ask === "people") { const n = rng.int(2, 4); return P({ key: key + n, text: `${head}${note}大人${n}人で行きます。片道のきっぷ代は、全部でいくらですか。`, figure: fig, lines: true, ans: SA(`${comma(f)}×${n}＝${comma(f * n)}`, `${comma(f * n)}円`), softKey: sk, meta: { ...meta, n, want: f * n } }); }
    const cf = child(f, false);
    if (ask === "child") return P({ key, text: `${head}${note}こどものきっぷ代は、大人の半分です(1の位が5になるときは、1の位を切り捨てて0にします)。こども1人の片道のきっぷ代はいくらですか。`, figure: fig, lines: true, ans: SA(`${comma(f)}÷2＝${comma(f / 2)} → ${comma(cf)}`, `${comma(cf)}円`), softKey: sk, meta: { ...meta, want: cf } });
    const a = rng.int(1, 3), c = rng.int(1, 2), one = a * f + c * cf, cnote = `こどものきっぷ代は${comma(cf)}円です。`;
    if (ask === "family") return P({ key: `${key}:${a}:${c}`, text: `${head}${note}${cnote}大人${a}人とこども${c}人で、往復します。きっぷ代は、全部でいくらですか。`, figure: fig, lines: true, ans: SA(`(${comma(f)}×${a}＋${comma(cf)}×${c})×2＝${comma(one * 2)}`, `${comma(one * 2)}円`), softKey: sk, meta: { ...meta, a, c, want: one * 2 } });
    const bill1 = [1000, 2000, 5000, 10000].find((b) => b > one + 20), nb = bill1 ? 1 : Math.ceil((one + 20) / 10000), bill = bill1 || nb * 10000;
    return P({ key: `${key}:${a}:${c}`, text: `${head}${note}${cnote}大人${a}人とこども${c}人で行きます。片道のきっぷを${comma(bill / nb)}円さつ${nb}まいで買うと、おつりはいくらですか。`, figure: fig, lines: true, ans: SA(`${comma(bill)}－(${comma(f)}×${a}＋${comma(cf)}×${c})＝${comma(bill - one)}`, `${comma(bill - one)}円`), softKey: sk, meta: { ...meta, a, c, bill, want: bill - one } });
  }
  const kTrainFare = {
    id: "t.kTrainFare",
    instruction: null,
    defaults: { asks: ["one"], eki: "maizuru" },
    levels: lv({ asks: ["one"] }, { asks: ["round", "people", "child"] }, { asks: ["change", "family", "change"] }),
    generate(rng, p, ctx) {
      // 行き先が JR の ほかの 会社の 駅(西舞鶴 → 名古屋 など)
      const fk = farKey(p, rng);
      if (fk) return farProblem(rng, p, ctx, fk, pickAsk(rng, p, ctx));
      const ek = routeKey(p, rng), R = routeOf(ek), ask = pickAsk(rng, p, ctx);
      for (let t = 0; t < 200; t++) {
        // 行き先を えらんだときは 1問目は その駅、2問目からは ほかの 駅も(同じ 問題が ならばないように)
        const tS = R.tgt && fareList(R).find((x) => x.k === R.tgt.k);
        const s = (tS && (!ctx || !ctx.index || NET.isRand(p.chaku) || NET.isRand(p.hatsu) || rng.chance(0.25)) ? tS : null) || rng.pick(fareList(R)), f = s.fare, fig = fareMap(R);
        const who = rng.pick(NAMES);
        const head = `${who}さんは、${eki(R.from)}から${eki(s)}まで、電車に乗ります。下は、${eki(R.from)}からの運賃表です。[[br]]`;
        const meta = { eki: ek, k: s.k, ask };
        const key = `ktf:${meta.eki}:${s.k}:${ask}:${who}`;
        if (ask === "one") return P({ key, text: `${head}大人1人のきっぷ代はいくらですか。`, figure: fig, ans: `${comma(f)}円`, softKey: `${meta.eki}:${s.k}:${ask}`, meta: { ...meta, want: f } });
        if (ask === "round") return P({ key, text: `${head}行きと帰り(往復)で、大人1人のきっぷ代はいくらですか。`, figure: fig, lines: true, ans: SA(`${comma(f)}×2＝${comma(f * 2)}`, `${comma(f * 2)}円`), softKey: `${meta.eki}:${s.k}:${ask}`, meta: { ...meta, want: f * 2 } });
        if (ask === "people") {
          const n = rng.int(2, 4);
          return P({ key: key + n, text: `${head}大人${n}人で行きます。片道のきっぷ代は、全部でいくらですか。`, figure: fig, lines: true, ans: SA(`${comma(f)}×${n}＝${comma(f * n)}`, `${comma(f * n)}円`), softKey: `${meta.eki}:${s.k}:${ask}`, meta: { ...meta, n, want: f * n } });
        }
        if (ask === "child") {
          const c = child(f, R.childUp);
          return P({ key, text: `${head}こどものきっぷ代は、大人の半分です(1の位が5になるときは、${R.childUp ? "1の位を切り上げます" : "1の位を切り捨てて0にします"})。こども1人の片道のきっぷ代はいくらですか。`, figure: fig, lines: true, ans: SA(`${comma(f)}÷2＝${comma(f / 2)}${f / 2 !== c ? `→${comma(c)}` : ""}`, `${comma(c)}円`), softKey: `${meta.eki}:${s.k}:${ask}`, meta: { ...meta, want: c } });
        }
        const a = rng.int(1, 3), c = rng.int(1, 2), cf = child(f, R.childUp), one = a * f + c * cf;
        const note = `こどものきっぷ代は、${eki(s)}までは${comma(cf)}円です。`;
        if (ask === "family") return P({ key: `${key}:${a}:${c}`, text: `${head}大人${a}人とこども${c}人で、往復します。${note}きっぷ代は、全部でいくらですか。`, figure: fig, lines: true, ans: SA(`(${comma(f)}×${a}＋${comma(cf)}×${c})×2＝${comma(one * 2)}`, `${comma(one * 2)}円`), softKey: `${meta.eki}:${s.k}:${ask}`, meta: { ...meta, a, c, want: one * 2 } });
        // 遠い 駅で 1万円を こえるときは 1万円さつを 何まいか
        const bill1 = [1000, 2000, 5000, 10000].find((b) => b > one + 20), nb = bill1 ? 1 : Math.ceil((one + 20) / 10000), bill = bill1 || nb * 10000;
        return P({ key: `${key}:${a}:${c}`, text: `${head}大人${a}人とこども${c}人で行きます。${note}片道のきっぷを${comma(bill / nb)}円さつ${nb}まいで買うと、おつりはいくらですか。`, figure: fig, lines: true, ans: SA(`${comma(bill)}－(${comma(f)}×${a}＋${comma(cf)}×${c})＝${comma(bill - one)}`, `${comma(bill - one)}円`), softKey: `${meta.eki}:${s.k}:${ask}`, meta: { ...meta, a, c, bill, want: bill - one } });
      }
      throw new Error("きっぷの問題が作れない");
    },
    verify(pr) {
      if (pr.meta.far) {
        const m = pr.meta, J = NET.jr3(...m.far.split(">")), f = J && J.fare, cf = child(f, false);
        const want = { one: f, round: f * 2, people: f * (m.n || 0), child: cf, family: (m.a * f + m.c * cf) * 2, change: m.bill - (m.a * f + m.c * cf) }[m.ask];
        if (!J || want !== m.want || !(want > 0)) return "きっぷ代が合わない";
        if (m.ask === "one" && J.rows.every(([a, b, y]) => y !== J.base)) return "運賃表に答えがない";
        return hasAns(pr, comma(want));
      }
      const m = pr.meta, f = fareOf(routeOf(m.eki), m.k), cf = child(f, routeOf(m.eki).childUp);
      const want = { one: f, round: f * 2, people: f * (m.n || 0), child: cf, family: (m.a * f + m.c * cf) * 2, change: m.bill - (m.a * f + m.c * cf) }[m.ask];
      if (want !== m.want || !(want > 0)) return "きっぷ代が合わない";
      return hasAns(pr, comma(want));
    }
  };

  // ===== 2 時刻表を 読む =====
  const kTrainTable = {
    id: "t.kTrainTable",
    instruction: null,
    defaults: { mode: "next", eki: "maizuru" },
    levels: lv({ mode: "next" }, { mode: "dest" }, { mode: "wait" }),
    generate(rng, p) {
      const ek = routeKey(p, rng), R = routeOf(ek), hard = p.mode !== "next";
      for (let t = 0; t < 400; t++) {
        const useT = hard && R.tgt?.dir && t < 250;
        const dir = useT ? R.tgt.dir : pickDir(rng, R), D = R.dirs[dir];
        const h0 = rng.int(7, 18), hours = [h0, h0 + 1, h0 + 2];
        const wk = makeTrains(rng, R, dir, h0, 3, { ltd: hard, many: true });
        const hd = hard ? makeTrains(rng, R, dir, h0, 3, { ltd: true }) : null;
        const holiday = hard && rng.chance(0.4), list = holiday ? hd : wk;
        const arr = rng.int(h0 * 60 + 10, h0 * 60 + 95);
        if (list.some((x) => x.dep === arr) || Math.floor(arr / 60) === 12) continue;
        const ti = hard ? (useT ? R.tgt.i : rng.int(0, D.sta.length - 1)) : -1;
        const ok = (x) => x.dep > arr && !x.ltd && (ti < 0 || reaches(x, ti));
        const ans = list.filter(ok)[0];
        if (!ans || ans.dep - arr > 45) continue;
        if (hard) {
          // とちゅうに 乗れない 電車(特急・とちゅうまでしか 行かない)が あること、もう1つの 欄では 答えが かわること
          // ひっかけ(特急・とちゅうまでの 電車)が ありえる ときだけ、とちゅうに 入れる
          const canTrick = !!D.ltd || D.dests.some((d) => !stopsAt(d, Math.max(ti, 0)));
          if (canTrick && !list.some((x) => x.dep > arr && x.dep < ans.dep)) continue;
          const other = (holiday ? wk : hd).filter(ok)[0];
          if (other && other.dep === ans.dep) continue;
        } else if (list.filter((x) => x.dep > arr && x.dep < ans.dep).length) continue;
        if (Math.floor(arr / 60) === Math.floor(ans.dep / 60) && rng.chance(0.3)) continue;
        const cols = hard ? [{ label: "{平日|へいじつ}", fill: "#b9cfe0", trains: wk }, { label: "{土|ど}・{休日|きゅうじつ}", fill: "#ead8bd", trains: hd }] : [{ label: "{平日|へいじつ}", fill: "#b9cfe0", trains: wk }];
        const fig = timetableFig(R, dir, cols, hours);
        const [h, m] = HM(ans.dep), wait = ans.dep - arr;
        const meta = { eki: ek, dir, arr, holiday, ti, ans: ans.dep, dest: ans.d.k, wait, wk: wk.map((x) => [x.dep, x.ltd, x.d.reach, x.d.skip || []]), hd: hd && hd.map((x) => [x.dep, x.ltd, x.d.reach, x.d.skip || []]) };
        const key = `ktt:${meta.eki}:${dir}:${arr}:${ti}:${wk.map((x) => x.dep).join(",")}`;
        if (!hard) {
          return P({ key, noBox: true, figure: fig,
            text: `${eki(R.from)}の、${D.label}の時刻表(平日)です。今日は平日です。${tm(arr)}に、駅に着きました。いちばん早く出る電車は、何時何分に出ますか。[[br]]${TBOX}`,
            ans: `${h}時${m}分`, fills: [h, m], meta });
        }
        const tgt = D.sta[ti], day = dayWords(rng, holiday);
        const hint = p.mode === "dest" ? `(${tm(arr, true)}は、${tm(arr)}です)` : "";
        const q = `今日は${day}です。${tm(arr, true)}に、${eki(R.from)}に着きました。${hint}${eki(tgt)}へ行きます。${D.ltd ? "特急には乗りません。" : ""}${skipNote([...wk, ...hd || []], ti, tgt)}[[br]]`;
        if (p.mode === "dest") return P({ key, noBox: true, figure: fig, text: `${q}乗る電車の、出る時刻と行き先を書きましょう。[[br]]出る時刻　${TBOX}　　行き先　${BX(30)}ゆき`, ans: `${h}時${m}分　${nm(ans.d)}ゆき`, fills: [h, m, nm(ans.d)], meta });
        return P({ key, noBox: true, figure: fig, text: `${q}乗る電車の出る時刻と、駅で待つ時間を書きましょう。[[br]]出る時刻　${TBOX}　　待つ時間　${BX(16)}分`, ans: `${h}時${m}分　${wait}分`, fills: [h, m, String(wait)], meta });
      }
      throw new Error("時刻表の問題が作れない");
    },
    verify(pr) {
      const m = pr.meta, list = (m.holiday ? m.hd : m.wk).filter(([d, ltd, reach, skip]) => d > m.arr && !ltd && (m.ti < 0 || reach >= m.ti && !(skip || []).includes(m.ti)));
      if (!list.length || list[0][0] !== m.ans) return "乗る電車が合わない";
      if (m.ans - m.arr !== m.wait) return "待つ時間が合わない";
      return hasAns(pr, `${Math.floor(m.ans / 60)}時${m.ans % 60}分`);
    }
  };

  // ===== 3 発車案内と のりば =====
  const kTrainBoard = {
    id: "t.kTrainBoard",
    instruction: null,
    defaults: { mode: "read", eki: "maizuru" },
    levels: lv({ mode: "read" }, { mode: "go" }, { mode: "mix" }),
    generate(rng, p) {
      const ek = routeKey(p, rng), R = routeOf(ek), keys = dirKeys(R);
      for (let t = 0; t < 400; t++) {
        const pl = rng.shuffle(R.plats && R.plats.length > keys.length ? R.plats : Array.from({ length: Math.max(3, keys.length + 1) }, (_, i) => i + 1)), plat = Object.fromEntries(keys.map((k, i) => [k, pl[i]])), h0 = rng.int(7, 19);
        const useT = p.mode !== "read" && R.tgt?.dir && t < 250;
        const dir = useT ? R.tgt.dir : pickDir(rng, R), D = R.dirs[dir];
        // 2つ:乗る 方面と 反対の 方面の 発車案内(同じ 線の 方面を さきに)
        const base = (k) => k.replace(/g\d+$/, ""), others = keys.filter((k) => base(k) !== base(dir)), opp = String(p.ban).startsWith("2") && others.length ? (others.find((k) => R.dirs[k].line === D.line) || rng.pick(others)) : null;
        const mix = !opp && p.mode === "mix" && keys.length > 1;
        const three = p.mode === "mix";
        let rows, fig, boards = null;
        if (opp) {
          const mk = (k) => { const tr = makeTrains(rng, R, k, h0, 3, { ltd: true, many: true }); tr.sort((a, b) => a.dep - b.dep); return tr.slice(0, 4).map((x) => ({ ...x, plat: plat[x.dir] })); };
          const bd = rng.shuffle([dir, opp]).map((k) => ({ k, rows: mk(k) }));
          rows = bd.flatMap((b) => b.rows).sort((a, b) => a.dep - b.dep);
          boards = bd.map((b) => ({ title: R.dirs[b.k].label, mark: R.lines[R.dirs[b.k].line], rows: b.rows }));
        } else {
          const trains = mix ? keys.flatMap((k) => makeTrains(rng, R, k, h0, 2, { ltd: true })) : makeTrains(rng, R, dir, h0, 3, { ltd: true, many: true });
          trains.sort((a, b) => a.dep - b.dep);
          rows = trains.slice(0, 4).map((x) => ({ ...x, plat: x.ltd && !mix ? pl[2] : plat[x.dir] }));
        }
        const now = rows[0].dep - rng.int(3, 15);
        if (new Set(rows.map((x) => x.dep)).size !== rows.length) continue;
        if (opp) fig = boardsFig(boards, String(p.ban) === "2y");
        else {
          const title = mix ? `{発車案内|はっしゃあんない}　${eki(R.from)}` : D.label, mark = mix ? null : R.lines[D.line];
          fig = boardFig(R, title, mark, rows);
        }
        const AN = opp ? "2つの発車案内" : "発車案内";
        const meta = { eki: ek, rows: rows.map((x) => [x.dep, x.ltd, x.dir, x.d.reach, x.plat, x.d.k, x.d.skip || []]) };
        const key = `ktb:${meta.eki}:${p.mode}${opp ? String(p.ban) : ""}:${rows.map((x) => `${x.dep}${x.d.k}${x.plat}`).join(",")}`;
        if (p.mode === "read") {
          const r = rng.pick(rows), [h, m] = HM(r.dep);
          return P({ key: key + r.dep, noBox: true, figure: fig, text: `${eki(R.from)}の${AN}です。${h}時${m}${fun(r.dep % 60 || 10)}に出る${yuki(r.d)}の電車は、何番のりばから出ますか。また、電車の種類(種別)は何ですか。[[br]]のりば　${BX(16)}番　　種類　${BX(26)}`,
            ans: `${r.plat}番　${kindP(r)}`, fills: [String(r.plat), kindR(r)], meta: { ...meta, ask: "read", pick: r.dep } });
        }
        const sd = useT ? R.tgt.dir : mix || opp ? rng.pick(opp ? [dir, opp] : keys) : dir, SD = R.dirs[sd], ti = useT ? R.tgt.i : rng.int(0, SD.sta.length - 1), tgt = SD.sta[ti];
        const ok = (x) => x.dir === sd && !x.ltd && reaches(x, ti);
        const ai = rows.findIndex(ok);
        const canTrick = rows.some((x) => x.ltd || x.dir !== sd || !reaches(x, ti));
        if (ai < 0 || canTrick && ai < (three ? 2 : 1)) continue;
        // 2つの ときは、反対の 方面にも 同じ 駅へ 行く 電車が ない ように(行き先の 駅が 両方に ある 環状線 など)
        if (opp && rows.some((x) => { if (x.dir === sd || x.ltd) return false; const j = R.dirs[x.dir].sta.findIndex((s2) => s2.k === tgt.k); return j >= 0 && reaches(x, j); })) continue;
        const ans = rows[ai], [h, m] = HM(ans.dep);
        const head = `${eki(R.from)}の${AN}です。今、${tm(now)}です。${eki(tgt)}へ行きます。${rows.some((x) => x.ltd) ? "特急には乗りません。" : ""}${skipNote(rows.filter((x) => x.dir === sd), ti, tgt)}[[br]]`;
        const meta2 = { ...meta, ask: p.mode, sd, ti, ans: ans.dep };
        if (!three) return P({ key: key + ti, noBox: true, figure: fig, text: `${head}乗る電車の出る時刻と、のりばを書きましょう。[[br]]出る時刻　${TBOX}　　のりば　${BX(16)}番`, ans: `${h}時${m}分　${ans.plat}番`, fills: [h, m, String(ans.plat)], meta: meta2 });
        return P({ key: key + sd + ti, noBox: true, figure: fig, text: `${head}乗る電車の出る時刻・行き先・のりばを書きましょう。[[br]]出る時刻${TBOX}　行き先${BX(26)}ゆき　のりば${BX(12)}番`, ans: `${h}時${m}分　${nm(ans.d)}ゆき　${ans.plat}番`, fills: [h, m, nm(ans.d), String(ans.plat)], meta: meta2 });
      }
      throw new Error("発車案内の問題が作れない");
    },
    verify(pr) {
      const m = pr.meta;
      if (m.ask === "read") {
        const r = m.rows.find((x) => x[0] === m.pick);
        return r ? hasAns(pr, `${r[4]}番`) : "えらんだ電車が ない";
      }
      const r = m.rows.find(([, ltd, dir, reach, , , skip]) => dir === m.sd && !ltd && reach >= m.ti && !(skip || []).includes(m.ti));
      if (!r || r[0] !== m.ans) return "乗る電車が合わない";
      return hasAns(pr, `${r[4]}番`, `${Math.floor(r[0] / 60)}時${r[0] % 60}分`);
    }
  };

  // ===== 4 乗りかえ =====
  const kTrainTransfer = {
    id: "t.kTrainTransfer",
    instruction: null,
    defaults: { mode: "need", eki: "maizuru" },
    levels: lv({ mode: "need" }, { mode: "which" }, { mode: "wait" }),
    generate(rng, p, ctx) {
      let ek = routeKey(p, rng), R = routeOf(ek);
      // 乗りかえの ある 方面。とちゅうまでの 電車が なければ、線の 分かれる 駅で 乗りかえる 道(tx)。それも なければ 西舞鶴の データで 作る
      let dk = R.dirs[R.long].hub != null ? R.long : dirKeys(R).find((k) => R.dirs[k].hub != null);
      const txs = dirKeys(R).filter((k) => R.dirs[k].tx), txT = txs.find((k) => R.dirs[k].tx.tgtI > R.dirs[k].tx.hub);
      let D, tx = false;
      if (txT && !R.tgt?.dir && (!ctx || !ctx.index || rng.chance(0.5))) dk = txT, tx = true;
      else if (txT && !R.tgt?.dir && !dk) dk = rng.pick(txs), tx = true;
      else if (!dk && txs.length) dk = rng.pick(txs), tx = true;
      if (!dk) ek = "maizuru", R = ROUTES.maizuru, dk = R.long;
      D = tx ? { ...R.dirs[dk], ...R.dirs[dk].tx } : R.dirs[dk];
      const hub = D.sta[D.hub];
      const dShort = shortOf(D), dLong = tx ? D.long : longOf(D);
      // えらんだ 行き先が 乗りかえの 駅より 先なら、その 駅で
      // (同じ 問題が ならばないように、行き先の 駅は 1問目と ときどきだけ)
      const tAfter0 = tx ? (D.tgtI > D.hub ? D.tgtI : -1) : R.tgt?.dir === dk && R.tgt.i > D.hub ? R.tgt.i : -1;
      const tAfter = tAfter0 >= 0 && (!ctx || !ctx.index || NET.isRand(p.chaku) || rng.chance(0.25)) ? tAfter0 : -1;
      if (p.mode === "need") {
        // いる/いらない が かたよらないように、じゅんばんに
        const need = Number.isInteger(ctx?.index) ? ctx.index % 2 === 0 : rng.chance(0.5);
        let d = need ? dShort : rng.pick(locals(D)), ti = need ? rng.int(D.hub + 1, D.sta.length - 1) : d === dShort ? rng.int(0, D.hub) : rng.int(0, D.sta.length - 1);
        if (tAfter >= 0) ti = tAfter, d = need ? dShort : dLong;
        // 快速が 通過する 駅は きかない(とまる 駅か 行き先より 先に)
        if ((d.skip || []).includes(ti)) ti = d.reach;
        const tgt = D.sta[ti], yes = d.reach < ti, who = rng.pick(NAMES);
        const L = lineItems(R, dk, D), y0 = L.h + 6, ch = choiceRow(y0 + 10, ["いる", "いらない"], 110);
        const fig = draw(172, y0 + 13, [...L.items, line(0.5, y0 - 4.5, 171.5, y0 - 4.5, 0.3, { dash: "2 1.5" }), T(2, y0 + 1.5, "{乗|の}りかえは　いる？", 3.8, { anchor: "start", bold: true }), ...ch.items]);
        return P({ key: `ktx:n:${ek}:${d.k}:${ti}:${who}`, softKey: `n:${ek}:${d.k}:${ti}`, noBox: true, figure: fig, text: `${who}さんは、${eki(R.from)}から、${yuki(d)}の電車に乗って、${eki(tgt)}へ行きます。とちゅうの${eki(hub)}などで、乗りかえはいりますか。正しいほうの○に、○をつけましょう。`,
          ans: yes ? "いる" : "いらない", answerFig: { ...fig, items: [...fig.items, ring(ch.centers[yes ? 0 : 1])] }, meta: { mode: "need", eki: ek, reach: d.reach, ti, yes } });
      }
      if (p.mode === "which" && tx) {
        // 乗りかえなしで 行く 電車が ないので、どの 駅で 乗りかえるかを きく
        const ti = tAfter >= 0 ? tAfter : rng.int(D.hub + 1, D.sta.length - 1), tgt = D.sta[ti], who = rng.pick(NAMES);
        const others = rng.shuffle(D.sta.map((_, i) => i).filter((i) => i !== D.hub && i !== ti && i < D.sta.length)).sort((a, b) => Math.abs(a - D.hub) - Math.abs(b - D.hub)).slice(0, 2);
        const opts = rng.shuffle([["hub", D.hub], ...others.map((i) => ["no", i])]);
        const L = lineItems(R, dk, D), y0 = L.h + 6, ch = choiceRow(y0 + 10, opts.map((o) => nmF(D.sta[o[1]])));
        const fig = draw(172, y0 + 13, [...L.items, line(0.5, y0 - 4.5, 171.5, y0 - 4.5, 0.3, { dash: "2 1.5" }), T(2, y0 + 1.5, "{乗|の}りかえる{駅|えき}", 3.8, { anchor: "start", bold: true }), ...ch.items]);
        const ri = opts.findIndex((o) => o[0] === "hub");
        return P({ key: `ktx:x:${ek}:${ti}:${opts.map((o) => o[1]).join(",")}:${who}`, softKey: `x:${ek}:${ti}`, noBox: true, figure: fig, text: `${who}さんは、${eki(R.from)}から、${yuki(dShort)}の電車に乗って、${eki(tgt)}へ行きます。どの駅で乗りかえればよいですか。○をつけましょう。`,
          ans: nm(hub), answerFig: { ...fig, items: [...fig.items, ring(ch.centers[ri])] }, meta: { mode: "where", eki: ek, ti, ri, opts: opts.map((o) => o[0]) } });
      }
      if (p.mode === "which") {
        const ti = tAfter >= 0 ? tAfter : rng.int(D.hub + 1, D.sta.length - 1), tgt = D.sta[ti], who = rng.pick(NAMES);
        // 乗れる 電車が 1つだけに なる 駅を えらぶ(快速が とまらない 駅も ひっかけに なる)
        const rap = D.dests.find((d) => d.kind && d !== dLong && d !== dShort);
        const candOf = (withR) => [["long", dLong], ...dShort !== dLong ? [["short", dShort]] : [], ...withR && rap ? [["rapid", rap]] : []];
        const good = (cs, i) => i > D.hub && cs.filter(([, d]) => stopsAt(d, i)).length === 1;
        let cand = candOf(true), tis = D.sta.map((_, i) => i).filter((i) => good(cand, i));
        if (!tis.length) cand = candOf(false), tis = D.sta.map((_, i) => i).filter((i) => good(cand, i));
        if (!tis.length) tis = [ti];
        const ti2 = tis.includes(tAfter) ? tAfter : tis.includes(ti) ? ti : rng.pick(tis), tgt2 = D.sta[ti2];
        const lab = (d) => `${yukiF(d)}(${d.kind ? kindF(d.kind) : "普通"})`;
        const opts = rng.shuffle([...cand.map(([k, d]) => [k, lab(d), d]), ...D.ltd ? [["ltd", `${yukiF(D.ltd)}(特急)`, null]] : []]);
        const L = lineItems(R, dk, D), y0 = L.h + 6, ch = choiceRow(y0 + 10, opts.map((o) => o[1]));
        const fig = draw(172, y0 + 13, [...L.items, line(0.5, y0 - 4.5, 171.5, y0 - 4.5, 0.3, { dash: "2 1.5" }), T(2, y0 + 1.5, "{乗|の}る{電車|でんしゃ}", 3.8, { anchor: "start", bold: true }), ...ch.items]);
        const oks = opts.map((o) => !!o[2] && stopsAt(o[2], ti2)), ri = oks.indexOf(true), ad = opts[ri][2];
        return P({ key: `ktx:w:${ek}:${ti2}:${opts.map((o) => o[0]).join(",")}:${who}`, softKey: `w:${ek}:${ti2}`, noBox: true, figure: fig, text: `${who}さんは、${eki(R.from)}から${eki(tgt2)}へ、乗りかえをしないで行きます。${D.ltd ? "特急には乗りません。" : ""}どの電車に乗ればよいですか。○をつけましょう。`,
          ans: `${nm(ad)}ゆき${ad.kind ? `(${kindF(ad.kind)})` : ""}`, answerFig: { ...fig, items: [...fig.items, ring(ch.centers[ri])] }, meta: { mode: "which", eki: ek, ti: ti2, ri, opts: opts.map((o) => o[0]), oks } });
      }
      // 乗りかえで 待つ 時間と、着く 時刻(②は 乗りかえの 駅に とまって、いちばん 遠くまで 行く 電車)
      const d2 = tx ? dLong : D.dests.filter((d) => stopsAt(d, D.hub) && d.reach > D.hub).sort((a, b) => b.reach - a.reach || !!a.kind - !!b.kind)[0] || dLong;
      for (let t = 0; t < 200; t++) {
        const ti = tAfter >= 0 && t < 150 ? tAfter : rng.int(D.hub + 1, D.sta.length - 1), tgt = D.sta[ti];
        if (!stopsAt(d2, ti) || !stopsAt(d2, D.hub)) continue;
        const run2 = runT(D, d2, ti) - runT(D, d2, D.hub);
        const dep = rng.int(7 * 60, 19 * 60), ta = dep + hub.t, tb = ta + rng.int(4, 24), tt = tb + run2;
        if (Math.floor(ta / 60) === Math.floor(tb / 60) && rng.chance(0.5)) continue;
        const fig = htable(["{乗|の}る{電車|でんしゃ}", "{出|で}る{駅|えき}・{時刻|じこく}", "", "{着|つ}く{駅|えき}・{時刻|じこく}"], [[`①${yuki(dShort)}`, `${nm(R.from)}　${clock(dep)}`, "→", `${nm(hub)}　${clock(ta)}`], [`②${yuki(d2)}`, `${nm(hub)}　${clock(tb)}`, "→", `${nm(tgt)}　？`]]);
        const [h, m] = HM(tt);
        return P({ key: `ktx:t:${ek}:${dep}:${tb}:${ti}`, noBox: true, figure: fig,
          text: `${eki(R.from)}から${eki(tgt)}へ行きます。下の表のように、①の電車で${eki(hub)}まで行き、②の電車に乗りかえます。②の電車は、${eki(hub)}から${eki(tgt)}まで${run2}${fun(run2)}かかります。[[br]]${eki(hub)}で待つ時間　${BX(16)}分[[br]]${eki(tgt)}に着く時刻　${TBOX}`,
          ans: `${tb - ta}分　${h}時${m}分`, fills: [String(tb - ta), h, m], meta: { mode: "wait", ta, tb, tt, run: run2 } });
      }
      throw new Error("乗りかえの問題が作れない");
    },
    verify(pr) {
      const m = pr.meta;
      if (m.mode === "need") return (m.reach < m.ti) === m.yes ? null : "乗りかえの答えが合わない";
      if (m.mode === "which") return m.oks.filter(Boolean).length === 1 && m.oks[m.ri] && m.opts[m.ri] !== "ltd" ? null : "電車の答えが合わない";
      if (m.mode === "where") return m.opts[m.ri] === "hub" ? null : "乗りかえの駅の答えが合わない";
      if (m.tt !== m.tb + m.run) return "着く時刻が合わない";
      return hasAns(pr, `${m.tb - m.ta}分`, `${Math.floor(m.tt / 60)}時${m.tt % 60}分`);
    }
  };

  // ===== 5 着く時刻と かかる時間 =====
  const kTrainArrive = {
    id: "t.kTrainArrive",
    instruction: null,
    defaults: { mode: "read", eki: "maizuru" },
    levels: lv({ mode: "read" }, { mode: "span" }, { mode: "latest" }),
    generate(rng, p) {
      let ek = routeKey(p, rng), R = routeOf(ek);
      if (R.dirs[R.long].sta.length < 2) ek = "maizuru", R = ROUTES.maizuru;
      const D = R.dirs[R.long], last = D.sta.length - 1, dShort = shortOf(D), dLong = longOf(D), hubI = D.hub != null ? D.hub : last;
      const tI = R.tgt?.dir === R.long ? R.tgt.i : -1;
      for (let t = 0; t < 300; t++) {
        if (p.mode !== "latest") {
          const useT = tI >= 0 && t < 200, okD = D.dests.filter((x) => !useT || stopsAt(x, tI));
          const d = rng.pick(okD.length ? okD : D.dests), dep = rng.int(6 * 60, 20 * 60 + 30), tr = { dep, d, ltd: false };
          const ti = useT && okD.length ? tI : rng.int(0, d.reach), tgt = D.sta[ti], rt = runT(D, d, ti), arr = dep + rt;
          if (!stopsAt(d, ti)) continue;
          if (p.mode === "span" && Math.floor(dep / 60) === Math.floor(arr / 60) && rng.chance(0.55)) continue;
          if (p.mode === "read" && ti === 0 && rng.chance(0.6)) continue;
          const fig = trainTableFig(R, [tr]), [h, m] = HM(arr);
          const head = `下は、${eki(R.from)}を${tm(dep)}に出る、${yuki(d)}の電車の時刻です。[[br]]`;
          const meta = { mode: p.mode, dep, arr, run: rt };
          if (p.mode === "read") return P({ key: `kta:r:${ek}:${dep}:${d.k}:${ti}`, noBox: true, figure: fig, text: `${head}${eki(tgt)}に着く時刻は、何時何分ですか。[[br]]${TBOX}`, ans: `${h}時${m}分`, fills: [h, m], meta });
          return P({ key: `kta:s:${ek}:${dep}:${d.k}:${ti}`, figure: fig, text: `${head}${eki(R.from)}から${eki(tgt)}まで、何分かかりますか。`, lines: true, ans: SA(`${clock(arr)}－${clock(dep)}`, `${rt}分`), meta });
        }
        // ○時○分までに 着くには、いちばん おそい 電車は どれ
        const ti = tI >= 1 && t < 200 ? tI : rng.int(Math.min(last, Math.max(1, hubI - 1)), last), tgt = D.sta[ti];
        const deps = [], h0 = rng.int(7, 18);
        let x = h0 * 60 + rng.int(0, 25);
        for (let k = 0; k < 3; k++) {
          deps.push(x);
          x += rng.int(18, 42);
        }
        const trains = deps.map((dep, k) => ({ dep, ltd: false, d: k === 1 && ti > hubI ? dShort : rng.chance(0.75) || ti > dShort.reach ? dLong : dShort }));
        if (!trains.every((tr, k) => k === 1 && ti > hubI || reaches(tr, ti))) continue;
        const okT = trains.filter((tr) => reaches(tr, ti));
        const pick = okT[rng.int(0, okT.length - 2 >= 0 ? okT.length - 2 : 0)];
        if (!pick) continue;
        const arrP = pick.dep + runT(D, pick.d, ti), nextOk = okT.find((tr) => tr.dep > pick.dep);
        if (!nextOk) continue;
        const dl = rng.int(arrP, nextOk.dep + runT(D, nextOk.d, ti) - 1);
        const okL = okT.filter((tr) => tr.dep + runT(D, tr.d, ti) <= dl);
        if (!okL.length || okL[okL.length - 1] !== pick) continue;
        if (dl % 5 && rng.chance(0.7)) continue;
        // あとの 電車で とちゅうまでしか 行かない ものが あると よい(ひっかけ)
        const fig = trainTableFig(R, trains), [h, m] = HM(pick.dep), [ah, am] = HM(arrP);
        return P({ key: `kta:l:${ek}:${deps.join(",")}:${ti}:${dl}`, noBox: true, figure: fig,
          text: `下は、${eki(R.from)}を出る電車の時刻です。${eki(tgt)}に、${tm(dl)}までに着きたいです。いちばんおそく出る電車に乗ります。[[br]]${eki(R.from)}を出る時刻　${TBOX}[[br]]${eki(tgt)}に着く時刻　${TBOX}`,
          ans: `${h}時${m}分　${ah}時${am}分`, fills: [h, m, ah, am], meta: { mode: "latest", ti, dl, trains: trains.map((tr) => [tr.dep, tr.d.reach, tr.d.skip || [], runT(D, tr.d, ti)]), ans: pick.dep } });
      }
      throw new Error("着く時刻の問題が作れない");
    },
    verify(pr) {
      const m = pr.meta;
      if (m.mode === "latest") {
        const ok = m.trains.filter(([dep, reach, skip, run]) => reach >= m.ti && !(skip || []).includes(m.ti) && dep + run <= m.dl);
        if (!ok.length || ok[ok.length - 1][0] !== m.ans) return "乗る電車が合わない";
        return hasAns(pr, `${Math.floor(m.ans / 60)}時${m.ans % 60}分`);
      }
      if (m.arr - m.dep !== m.run) return "時間が合わない";
      return m.mode === "read" ? hasAns(pr, `${Math.floor(m.arr / 60)}時${m.arr % 60}分`) : hasAns(pr, `${m.run}分`);
    }
  };

  // ===== 6 会社を 乗りかえる(JR → 地下鉄 など。きっぷは 会社ごとに 買う) =====
  // 出発駅・行き先は 設定の 駅。行き先が ない ときは 西舞鶴から 京都の 地下鉄・京阪・阪急 などの 駅へ
  const CROSS_DEF = ["四条", "三条(京阪)", "祇園四条", "出町柳", "烏丸御池", "北大路", "太秦天神川", "京都河原町", "なんば"];
  const crossKey = (p, rng) => {
    const h0 = optOn(p.hatsu) ? String(p.hatsu).trim() : "", t0 = optOn(p.chaku) ? String(p.chaku).trim() : "";
    const ok = (h, t) => h && t && NET.cross(h, t) ? `${h}>${t}` : null;
    if (h0 && t0 && !NET.isRand(h0) && !NET.isRand(t0)) { const k = ok(h0, t0); if (k) return k; }
    for (let k = 0; k < 60; k++) {
      const h = NET.isRand(h0) ? NET.randSta(h0, rng) : h0 || "西舞鶴";
      if (!h) continue;
      let t = NET.isRand(t0) ? NET.randSta(t0, rng) : t0;
      // 行き先が ない ときは、出発駅と 同じ 県の ほかの 会社の 駅(西舞鶴は きまった 駅から)
      if (!t) t = h === "西舞鶴" && !h0 ? rng.pick(CROSS_DEF) : NET.randSta(`ランダム:${NET.prefOf(h)}`, rng);
      const r = ok(h, t);
      if (r) return r;
      // 行き先だけ きまって いて 西舞鶴から 行けない ときは、行き先と 同じ 県の 駅から
      if (!h0 && t0 && !NET.isRand(t0)) {
        let hs = [...t0].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
        const r2 = { next: () => ((hs = (hs * 1103515245 + 12345) >>> 0) / 4294967296) };
        for (let j = 0; j < 40; j++) { const h2 = NET.randSta(`ランダム:${NET.prefOf(t0)}`, r2); const r3 = h2 && ok(h2, t0); if (r3) return r3; }
      }
      if (h0 && t0 && !NET.isRand(h0) && !NET.isRand(t0)) break;
    }
    return ok("西舞鶴", rng.pick(CROSS_DEF)) || "西舞鶴>四条";
  };
  const plainN = (t) => [...String(t).replace(/\u0001([^\u0002]*)\u0002[^\u0003]*\u0003/g, "$1").replace(/\{([^|{}]+)\|[^{}]*\}/g, "$1")].length;
  // 行き方の 図:駅を 線で つなぎ、区間ごとに 会社・路線・きっぷ代・時間を かく
  function crossFig(R, showMin) {
    const segs = R.segs, n = segs.length, X0 = 16, X1 = 156, dx = (X1 - X0) / n, items = [];
    const H = 66;
    items.push(round(0.5, 0.5, 171, H - 1, 2, { w: 0.4, fill: "#f7f5ef" }));
    items.push(T(5, 8.5, "{行|い}き{方|かた}", 5, { anchor: "start", bold: true }), T(28, 8.5, `${nmF(segs[0].from)} → ${nmF(segs[n - 1].to)}　(きっぷは {会社|かいしゃ}ごとに {買|か}う)`, 3.4, { anchor: "start" }));
    const yL = 33;
    segs.forEach((g, i) => {
      const xa = X0 + dx * i, xb = xa + dx, xm = (xa + xb) / 2;
      items.push(line(xa, yL, xb, yL, 2.4, { color: g.lines[0]?.color || "#888" }));
      const cs = plainN(g.coName) > 8 ? 3.2 : 3.8;
      items.push(T(xm, 19, g.coName, cs, { bold: true }));
      const ln = g.lines.slice(0, 2).map((l) => l.name).join("・") + (g.lines.length > 2 ? "など" : "");
      items.push(T(xm, 25.5, ln, plainN(ln) > 12 ? 2.5 : 3, {}));
      items.push(rect(xm - 15, 47, 30, 7, { w: 0.4, fill: "#fff" }), T(xm, 52, `{大人|おとな} ${comma(g.fare)}{円|えん}`, 3.5, { bold: true }));
      if (showMin) items.push(T(xm, 59.5, `{電車|でんしゃ} ${g.min}{分|ふん}`, 3.3, {}));
    });
    // 駅(のりかえ駅は 名前が ちがえば 2つ)
    for (let i = 0; i <= n; i++) {
      const x = X0 + dx * i, a = i > 0 ? segs[i - 1].to : null, b = i < n ? segs[i].from : null;
      items.push({ t: "circle", cx: x, cy: yL, r: i === 0 || i === n ? 2 : 2.4, w: 0.6, fill: "#fff" });
      if (i === 0 || i === n) { const s2 = a || b; items.push(T(x, 41.5, nmF(s2), nmSize(s2, 4, 3.5, 2.9), { bold: true })); continue; }
      const same = a.k === b.k;
      if (same) items.push(T(x, 41.5, nmF(a), nmSize(a, 4, 3.5, 2.9), { bold: true }));
      else items.push(T(x, 40, nmF(a), 2.9, { bold: true }), T(x, 44.5, `・${nmF(b)}`, 2.9, { bold: true }));
      items.push(T(x, yL - 4, "{乗|の}りかえ", 2.8, { color: RED, bold: true }));
      if (showMin) items.push(T(x, 64, `{歩|ある}く ${R.walks[i - 1]}{分|ふん}`, 2.8, { color: RED }));
    }
    return draw(172, H, items);
  }
  const clockJ = (t) => { const [h, m] = HM(t); return `${h}時${m}分`; };
  // のりかえ駅の 発車時刻(1行)
  function depRowFig(B, deps) {
    const items = [], n = deps.length, x0 = 6, cw = (160 - x0) / n;
    items.push(rect(0.5, 0.5, 171, 23, { w: 0.4, fill: "#fff" }));
    items.push(T(6, 7.5, `${nmF(B.from)}{駅|えき}の {時刻表|じこくひょう}(${B.coName}　${B.lines[0]?.name || ""}　${nmF(B.to)}{方面|ほうめん})`, 3.4, { anchor: "start", bold: true }));
    deps.forEach((d, i) => { items.push(rect(x0 + cw * i, 11, cw, 10, { w: 0.4, fill: i % 2 ? "#f4f7fa" : "#fff" }), T(x0 + cw * i + cw / 2, 18, clock(d), 4.6, { bold: true })); });
    return { h: 24, items };
  }
  const kTrainCross = {
    id: "t.kTrainCross",
    instruction: null,
    defaults: { asks: ["sum"] },
    levels: lv({ asks: ["sum"] }, { asks: ["round", "time", "people", "next"] }, { asks: ["child", "family", "change", "arrive"] }),
    generate(rng, p, ctx) {
      let ask = pickAsk(rng, p, ctx);
      for (let t = 0; t < 30; t++) {
        const key0 = crossKey(p, rng), [h, tg] = key0.split(">"), R = NET.cross(h, tg);
        if (!R) continue;
        // 時刻の 問題は 乗りかえ 1回の 道で(なければ かかる 時間の 問題に)
        if ((ask === "next" || ask === "arrive") && R.segs.length !== 2) { if (t < 20) continue; ask = ask === "next" ? "time" : "change"; }
        // 時間の 問題は、ふつうの 電車で 2時間半 までの 区間だけ(遠い ところは 特急・新幹線で 行くので)
        if (["time", "next", "arrive"].includes(ask) && R.segs.some((g) => g.min > 150)) { if (t < 20) continue; ask = ask === "time" ? "round" : "family"; }
        const segs = R.segs, fs = segs.map((g) => g.fare), tot = fs.reduce((a, b) => a + b, 0);
        const who = rng.pick(NAMES), X = segs[0].from, Z = segs[segs.length - 1].to;
        const via = segs.length === 2 ? `とちゅうの${eki(segs[0].to)}で、${segs[0].coName}から${segs[1].coName}に乗りかえます。`
          : `とちゅうで、${segs.map((g) => g.coName).join("→")}と乗りかえます。`;
        const head = `${who}さんは、${eki(X)}から${eki(Z)}まで行きます。${via}[[br]]`;
        const fig = crossFig(R, ask === "time");
        const meta = { h, t: tg, ask };
        const key = `ktx:${key0}:${ask}:${who}`;
        const plus = fs.map(comma).join("＋");
        if (ask === "sum") return P({ key, text: `${head}きっぷは会社ごとに買います。大人1人の片道のきっぷ代は、全部でいくらですか。`, figure: fig, lines: true, ans: SA(`${plus}＝${comma(tot)}`, `${comma(tot)}円`), softKey: `x:${key0}:${ask}`, meta: { ...meta, want: tot } });
        if (ask === "round") return P({ key, text: `${head}行きと帰り(往復)で、大人1人のきっぷ代は全部でいくらですか。`, figure: fig, lines: true, ans: SA(`(${plus})×2＝${comma(tot * 2)}`, `${comma(tot * 2)}円`), softKey: `x:${key0}:${ask}`, meta: { ...meta, want: tot * 2 } });
        if (ask === "people") {
          const n = rng.int(2, 4);
          return P({ key: key + n, text: `${head}大人${n}人で行きます。片道のきっぷ代は、全部でいくらですか。`, figure: fig, lines: true, ans: SA(`(${plus})×${n}＝${comma(tot * n)}`, `${comma(tot * n)}円`), softKey: `x:${key0}:${ask}`, meta: { ...meta, n, want: tot * n } });
        }
        if (ask === "next" || ask === "arrive") {
          const A = segs[0], B = segs[1], w = R.walks[0], dep0 = rng.int(7 * 60, 17 * 60), arr = dep0 + A.min, ready = arr + w;
          const iv = B.co === "JR" || /^JR/.test(B.co) ? [10, 20] : /SUB|METRO|TOEI|YUI/.test(B.co) ? [4, 8] : [6, 12];
          const deps = [];
          let d = ready - rng.int(iv[0], iv[1] + 4);
          while (deps.length < 6) { deps.push(d); d += rng.int(iv[0], iv[1]); }
          if (deps.includes(ready) || deps[deps.length - 1] < ready + 2) continue;
          const nx = deps.find((x) => x > ready), z = nx + B.min, [ah, am] = HM(dep0), [nh, nm2] = HM(nx), [zh, zm] = HM(z);
          const fig2 = crossFig(R, true), tt = depRowFig(B, deps), all = { ...fig2, h: fig2.h + tt.h + 3, items: [...fig2.items, ...tt.items.map((it) => shiftY(it, fig2.h + 3))] };
          const t1 = `${head}${eki(A.from)}を${ah}時${am}分に出ると、${eki(A.to)}には${clockJ(arr)}に着きます。乗りかえで${w}分歩きます。`;
          if (ask === "next") return P({ key: `${key}:${dep0}`, noBox: false, text: `${t1}${eki(B.from)}から、何時何分の電車に{乗|の}れますか。下の時刻表を見て答えましょう。`, figure: all, lines: true, ans: SA(`${clockJ(arr)}＋${w}分＝${clockJ(ready)}`, `${nh}時${nm2}分`), softKey: `x:${key0}:${ask}`, meta: { ...meta, deps, ready, bm: B.min, want: nx } });
          return P({ key: `${key}:${dep0}`, text: `${t1}${eki(B.from)}から{乗|の}れるいちばん{早|はや}い電車に乗ると、${eki(B.to)}には何時何分に着きますか。電車は${B.min}分かかります。`, figure: all, lines: true, ans: SA(`${clockJ(nx)}＋${B.min}分＝${clockJ(z)}`, `${zh}時${zm}分`), softKey: `x:${key0}:${ask}`, meta: { ...meta, deps, ready, bm: B.min, want: z } });
        }
        if (ask === "time") {
          const ms = segs.map((g) => g.min), all = ms.reduce((a, b) => a + b, 0) + R.walks.reduce((a, b) => a + b, 0);
          const parts = []; segs.forEach((g, i) => { parts.push(ms[i]); if (i < R.walks.length) parts.push(R.walks[i]); });
          const hm = all >= 60 ? `(${Math.floor(all / 60)}時間${all % 60 ? `${all % 60}分` : ""})` : "";
          return P({ key, text: `${head}電車に乗っている時間と、乗りかえで{歩|ある}く時間をあわせると、何分ですか(電車を待つ時間は考えません)。`, figure: fig, lines: true, ans: SA(`${parts.join("＋")}＝${all}`, `${all}分${hm}`), softKey: `x:${key0}:${ask}`, meta: { ...meta, want: all } });
        }
        // こどもの きっぷ代(会社ごとに 半分。JR は 切り捨て、ほかの 会社は 切り上げ)
        const cs = segs.map((g) => child(g.fare, g.childUp)), ctot = cs.reduce((a, b) => a + b, 0);
        const rule = [...new Set(segs.map((g) => g.childUp))].length === 1 ? (segs[0].childUp ? "1の位が5になるときは切り上げます" : "1の位が5になるときは切り捨てて0にします")
          : `1の位が5になるときは、${segs.filter((g) => !g.childUp).map((g) => g.coName).join("・")}は切り捨て、${segs.filter((g) => g.childUp).map((g) => g.coName).join("・")}は切り上げます`;
        if (ask === "child") return P({ key, text: `${head}こどものきっぷ代は、会社ごとに大人の半分です(${rule})。こども1人の片道のきっぷ代は、全部でいくらですか。`, figure: fig, lines: true, ans: SA(`${cs.map(comma).join("＋")}＝${comma(ctot)}`, `${comma(ctot)}円`), softKey: `x:${key0}:${ask}`, meta: { ...meta, want: ctot } });
        const a = rng.int(1, 3), c = rng.int(1, 2), one = a * tot + c * ctot;
        const note = `こどものきっぷ代は、${segs.map((g, i) => `${g.coName}が${comma(cs[i])}円`).join("、")}です。`;
        if (ask === "family") return P({ key: `${key}:${a}:${c}`, text: `${head}大人${a}人とこども${c}人で行きます。${note}片道のきっぷ代は、全部でいくらですか。`, figure: fig, lines: true, ans: SA(`(${plus})×${a}＋(${cs.map(comma).join("＋")})×${c}＝${comma(one)}`, `${comma(one)}円`), softKey: `x:${key0}:${ask}`, meta: { ...meta, a, c, want: one } });
        const bill1 = [1000, 2000, 5000, 10000].find((b) => b > one + 20), nb = bill1 ? 1 : Math.ceil((one + 20) / 10000), bill = bill1 || nb * 10000;
        return P({ key: `${key}:${a}:${c}`, text: `${head}大人${a}人とこども${c}人で行きます。${note}片道のきっぷを全部${comma(bill / nb)}円さつ${nb}まいで買うと、おつりはいくらですか。`, figure: fig, lines: true, ans: SA(`${comma(bill)}－(${comma(tot)}×${a}＋${comma(ctot)}×${c})＝${comma(bill - one)}`, `${comma(bill - one)}円`), softKey: `x:${key0}:${ask}`, meta: { ...meta, a, c, bill, want: bill - one } });
      }
      throw new Error("会社を乗りかえる問題が作れない");
    },
    verify(pr) {
      const m = pr.meta, R = NET.cross(m.h, m.t);
      if (!R) return "道が見つからない";
      const tot = R.segs.reduce((a, g) => a + g.fare, 0), ctot = R.segs.reduce((a, g) => a + child(g.fare, g.childUp), 0);
      const tm2 = R.segs.reduce((a, g) => a + g.min, 0) + R.walks.reduce((a, b) => a + b, 0);
      if (m.ask === "next" || m.ask === "arrive") {
        const nx = m.deps.find((x) => x > m.ready), want2 = m.ask === "next" ? nx : nx + R.segs[1].min;
        if (want2 !== m.want || R.segs[1].min !== m.bm) return "時刻が合わない";
        const [hh, mm] = HM(want2);
        return hasAns(pr, `${hh}時${mm}分`);
      }
      const want = { sum: tot, round: tot * 2, people: tot * (m.n || 0), time: tm2, child: ctot, family: m.a * tot + m.c * ctot, change: m.bill - (m.a * tot + m.c * ctot) }[m.ask];
      if (want !== m.want || !(want > 0)) return "答えが合わない";
      return hasAns(pr, m.ask === "time" ? `${want}分` : comma(want));
    }
  };

  // ===== 7 特急に 乗る(乗車券 + 特急券。JR西日本の 特急) =====
  const ltdOf = (p, rng) => {
    const h0 = optOn(p.hatsu) && !optOn(p.jibun) ? String(p.hatsu).trim() : "", t0 = optOn(p.chaku) ? String(p.chaku).trim() : "";
    for (let k = 0; k < 20; k++) {
      const h = NET.isRand(h0) ? NET.randSta(h0, rng) : h0 || "西舞鶴";
      const L = h ? NET.ltdTrips(h) : [];
      if (!L.length) { if (!NET.isRand(h0)) break; continue; }
      const t = NET.isRand(t0) ? null : t0, hit = t && L.find((x) => x.T === t);
      return { X: h, L, hit };
    }
    return { X: "西舞鶴", L: NET.ltdTrips("西舞鶴"), hit: null };
  };
  // きっぷの 絵(乗車券・特急券)
  function ticketsFig(x, seat, season) {
    const items = [];
    const tk = (x0, title, l1, l2, price, color) => {
      items.push(round(x0, 2, 80, 34, 2, { w: 0.6, fill: color }));
      items.push(T(x0 + 40, 9.5, title, 4.2, { bold: true }), T(x0 + 40, 18, l1, 3.6, { bold: true }), T(x0 + 40, 24.5, l2, 3.2, {}), T(x0 + 40, 32, price, 4.4, { bold: true, color: RED }));
    };
    tk(3, "{乗車券|じょうしゃけん}", `${nmF(x.fromS)} → ${nmF(x.toS)}`, `{営業|えいぎょう}キロ ${(x.km / 10).toFixed(1)}km`, `${comma(x.fare)}{円|えん}`, "#eaf3fb");
    tk(89, "{特急券|とっきゅうけん}", `{特急|とっきゅう}${x.name}`, seat === "free" ? "{自由席|じゆうせき}" : `{指定席|していせき}${season ? `(${season})` : ""}`, `${comma(seat === "free" ? x.ltdFree : x.ltdFee + (SEASON[season] || 0))}{円|えん}`, "#fdf0e4");
    return draw(172, 38, items);
  }
  const SEASON = { "{繁忙期|はんぼうき}": 200, "{最繁忙期|さいはんぼうき}": 400, "{閑散期|かんさんき}": -200 };
  // 特急料金表(営業キロ・指定席(通常期)・自由席)
  function ltdTableFig(x) {
    const items = [], rows = NET.LTD_A.slice(0, 5), tx = 18, cw = [44, 46, 46], rh = 6.6;
    items.push(round(0.5, 0.5, 171, 18.5 + rh * (rows.length + 1), 2, { w: 0.4, fill: "#f7f5ef" }));
    items.push(T(5, 7.5, `{特急|とっきゅう}${x.name}　${nmF(x.fromS)} → ${nmF(x.toS)}　{営業|えいぎょう}キロ ${(x.km / 10).toFixed(1)}km`, 3.6, { anchor: "start", bold: true }));
    const y0 = 11, hd = ["{営業|えいぎょう}キロ", "{指定席|していせき}({通常期|つうじょうき})", "{自由席|じゆうせき}"];
    let xx = tx;
    hd.forEach((h, i) => { items.push(rect(xx, y0, cw[i], rh, { w: 0.4, fill: "#eef3f7" }), T(xx + cw[i] / 2, y0 + 4.7, h, 3.2, { bold: true })); xx += cw[i]; });
    rows.forEach(([lim, y], r) => {
      const yy = y0 + rh * (r + 1), lo = r ? rows[r - 1][0] + 1 : 1;
      const cells = [`${lo}〜${lim}km`, `${comma(y)}{円|えん}`, `${comma(y - 530)}{円|えん}`];
      let x2 = tx;
      cells.forEach((c, i) => { items.push(rect(x2, yy, cw[i], rh, { w: 0.4, fill: "#fff" }), T(x2 + cw[i] / 2, yy + 4.7, c, 3.3, i ? { bold: true } : {})); x2 += cw[i]; });
    });
    return draw(172, 19 + rh * (rows.length + 1), items);
  }
  const kTrainLtd = {
    id: "t.kTrainLtd",
    instruction: null,
    defaults: { asks: ["sum"] },
    levels: lv({ asks: ["sum"] }, { asks: ["table", "table", "round"] }, { asks: ["season", "child", "family"] }),
    generate(rng, p, ctx) {
      const ask = pickAsk(rng, p, ctx), { X, L, hit } = ltdOf(p, rng);
      if (!L.length) throw new Error("特急の問題が作れない");
      const L2 = L.filter((y) => y.km >= 150), L1 = L.filter((y) => y.km >= 150 || y.km >= 200 / 10 * 10 && y.km >= 200) ;
      const far = L.filter((y) => y.km >= 200);
      const x = hit && (!ctx || !ctx.index || rng.chance(0.4)) ? hit : rng.pick(L2.length && rng.chance(0.3) ? L2 : far.length ? far : L);
      const who = rng.pick(NAMES), head = `${who}さんは、${eki(x.fromS)}から${eki(x.toS)}まで、特急「${x.name}」に乗ります。特急に乗るときは、{乗車券|じょうしゃけん}(運賃)と{特急券|とっきゅうけん}(特急料金)の両方がいります。[[br]]`;
      const seat = rng.chance(0.5) ? "free" : "res", seatW = seat === "free" ? "{自由席|じゆうせき}" : "{指定席|していせき}", fee = seat === "free" ? x.ltdFree : x.ltdFee;
      const meta = { X, T: x.T, name: x.name, ask, seat }, key = `ktl:${X}:${x.T}:${ask}:${seat}:${who}`, sk = `l:${X}:${x.T}:${ask}`;
      if (ask === "sum") {
        const tot = x.fare + fee;
        return P({ key, text: `${head}${seatW}に乗ります。きっぷ代は、全部でいくらですか。`, figure: ticketsFig(x, seat), lines: true, ans: SA(`${comma(x.fare)}＋${comma(fee)}＝${comma(tot)}`, `${comma(tot)}円`), softKey: sk, meta: { ...meta, want: tot } });
      }
      const fn = `{乗車券|じょうしゃけん}は${comma(x.fare)}円です。`;
      if (ask === "table") {
        const tot = x.fare + fee;
        return P({ key, text: `${head}${fn}${seatW}に乗ります。特急料金は、下の表で調べます。きっぷ代は、全部でいくらですか。`, figure: ltdTableFig(x), lines: true, ans: SA(`${comma(x.fare)}＋${comma(fee)}＝${comma(tot)}`, `${comma(tot)}円`), softKey: sk, meta: { ...meta, want: tot } });
      }
      if (ask === "round") {
        const tot = (x.fare + fee) * 2;
        return P({ key, text: `${head}${fn}行きも帰りも特急の${seatW}に乗ります。特急料金は下の表で調べます。往復のきっぷ代は、全部でいくらですか。`, figure: ltdTableFig(x), lines: true, ans: SA(`(${comma(x.fare)}＋${comma(fee)})×2＝${comma(tot)}`, `${comma(tot)}円`), softKey: sk, meta: { ...meta, want: tot } });
      }
      if (ask === "season") {
        const sn = rng.pick(Object.keys(SEASON)), d = SEASON[sn], f2 = x.ltdFee + d, tot = x.fare + f2;
        const rule = d > 0 ? `${d}円{高|たか}く` : `${-d}円{安|やす}く`;
        return P({ key: `${key}:${sn}`, text: `${head}${fn}${sn}に{指定席|していせき}に乗ります。${sn}の{指定席|していせき}の特急料金は、表の通常期より${rule}なります。きっぷ代は、全部でいくらですか。`.replace("表の通常期より", "表の{通常期|つうじょうき}より"), figure: ltdTableFig(x), lines: true, ans: SA(`${comma(x.fare)}＋(${comma(x.ltdFee)}${d > 0 ? "＋" : "－"}${Math.abs(d)})＝${comma(tot)}`, `${comma(tot)}円`), softKey: sk, meta: { ...meta, seat: "res", season: d, want: tot } });
      }
      // こども:乗車券も 特急料金も 半分(1の位が 5なら 切り捨て)
      const cf = child(x.fare, false), cl = child(fee, false);
      if (ask === "child") {
        const tot = cf + cl;
        return P({ key, text: `${head}${fn}${seatW}に乗ります。こどもの{乗車券|じょうしゃけん}と特急料金は、それぞれ大人の半分です(1の位が5になるときは、切り捨てて0にします)。特急料金は下の表で調べます。こども1人のきっぷ代は、全部でいくらですか。`, figure: ltdTableFig(x), lines: true, ans: SA(`${comma(cf)}＋${comma(cl)}＝${comma(tot)}`, `${comma(tot)}円`), softKey: sk, meta: { ...meta, want: tot } });
      }
      const a = rng.int(1, 3), c = rng.int(1, 2), tot = (x.fare + fee) * a + (cf + cl) * c;
      return P({ key: `${key}:${a}:${c}`, text: `${head}${fn}大人${a}人とこども${c}人で、${seatW}に乗ります。こどもは、{乗車券|じょうしゃけん}が${comma(cf)}円、特急料金が${comma(cl)}円です。大人の特急料金は下の表で調べます。片道のきっぷ代は、全部でいくらですか。`, figure: ltdTableFig(x), lines: true, ans: SA(`(${comma(x.fare)}＋${comma(fee)})×${a}＋(${comma(cf)}＋${comma(cl)})×${c}＝${comma(tot)}`, `${comma(tot)}円`), softKey: sk, meta: { ...meta, a, c, want: tot } });
    },
    verify(pr) {
      const m = pr.meta, x = NET.ltdTrips(m.X).find((y) => y.T === m.T);
      if (!x) return "特急が見つからない";
      const fee = m.seat === "free" ? x.ltdFree : x.ltdFee, cf = child(x.fare, false), cl = child(fee, false);
      const want = { sum: x.fare + fee, table: x.fare + fee, round: (x.fare + fee) * 2, season: x.fare + x.ltdFee + (m.season || 0), child: cf + cl, family: (x.fare + fee) * m.a + (cf + cl) * m.c }[m.ask];
      if (want !== m.want || !(want > 0)) return "きっぷ代が合わない";
      return hasAns(pr, comma(want));
    }
  };

  // ===== 9 おくれと 運休(発車案内・時刻表を 読む) =====
  const DELAYS = [5, 10, 15, 20, 25, 30, 40];
  const kTrainDelay = {
    id: "t.kTrainDelay",
    instruction: null,
    defaults: { mode: "dep", eki: "maizuru" },
    levels: lv({ mode: "dep" }, { mode: "arr" }, { mode: "cancel" }),
    generate(rng, p) {
      const ek = routeKey(p, rng), R = routeOf(ek), keys = dirKeys(R), pl = rng.shuffle(["1", "2", "3", "4"]);
      for (let t = 0; t < 300; t++) {
        // ② 時刻表の 電車が おくれた:着く 時刻
        if (p.mode === "arr") {
          const D = R.dirs[R.long], tI = R.tgt?.dir === R.long ? R.tgt.i : -1, useT = tI >= 0 && t < 200;
          const okD = D.dests.filter((x) => !useT || stopsAt(x, tI)), d = rng.pick(okD.length ? okD : D.dests);
          const ti = useT && okD.length ? tI : rng.int(0, d.reach);
          if (!stopsAt(d, ti)) continue;
          const dep = rng.int(6 * 60, 20 * 60), dl = rng.pick(DELAYS), rt = runT(D, d, ti), arr = dep + rt + dl, tgt = D.sta[ti];
          const fig = trainTableFig(R, [{ dep, d, ltd: false }]), [h, m] = HM(arr);
          return P({ key: `ktd:a:${ek}:${dep}:${d.k}:${ti}:${dl}`, noBox: true, figure: fig, text: `下は、${eki(R.from)}を${tm(dep)}に出る、${yuki(d)}の電車の時刻です。きょうは、この電車が${dl}分おくれて出ました。${eki(tgt)}にも、${dl}分おくれて着きます。[[br]]${eki(tgt)}に着く時刻は、何時何分ですか。[[br]]${TBOX}`, ans: `${h}時${m}分`, fills: [h, m], meta: { mode: "arr", dep, run: rt, dl, arr } });
        }
        const dir = R.tgt?.dir && t < 200 ? R.tgt.dir : pickDir(rng, R), D = R.dirs[dir];
        const trains = makeTrains(rng, R, dir, rng.int(6, 19), 3, { ltd: true, many: true }).sort((a, b) => a.dep - b.dep);
        const rows = trains.slice(0, 5).map((x) => ({ ...x, plat: x.ltd ? pl[1] : pl[0] }));
        if (rows.length < 4 || new Set(rows.map((x) => x.dep)).size !== rows.length) continue;
        // ① 発車案内の おくれ:出る 時刻
        if (p.mode === "dep") {
          const cand = rows.filter((x) => !x.d.name);
          if (!cand.length) continue;
          const r = rng.pick(cand), dl = rng.pick(DELAYS.slice(0, 5));
          r.note = `${dl}{分|ふん}おくれ`, r.delay = dl;
          const real = r.dep + dl, [h, m] = HM(real);
          const fig = boardFig(R, D.label, R.lines[D.line], rows);
          return P({ key: `ktd:d:${ek}:${dir}:${r.dep}:${dl}`, noBox: true, figure: fig, text: `${eki(R.from)}の発車案内です。${tm(r.dep)}に出る${yuki(r.d)}の電車は、おくれています。[[br]]この電車は、何時何分に出ますか。[[br]]${TBOX}`, ans: `${h}時${m}分`, fills: [h, m], meta: { mode: "dep", dep: r.dep, dl, want: real } });
        }
        // ③ 運休と おくれ:いま ○時○分。△△へ 行く いちばん 早い 電車
        const ti = R.tgt?.dir === dir && t < 200 ? R.tgt.i : rng.int(0, D.sta.length - 1), tgt = D.sta[ti];
        const ok = rows.filter((x) => !x.ltd && reaches(x, ti));
        if (ok.length < 2) continue;
        // いちばん 早い 電車を 運休に、ほかの 1本を おくれに
        const c = ok[0];
        c.note = "{運休|うんきゅう}", c.cancel = true;
        const others = rows.filter((x) => x !== c && !x.d.name);
        let dlT = null;
        if (others.length && rng.chance(0.7)) { dlT = rng.pick(others); const dl = rng.pick(DELAYS.slice(0, 4)); dlT.note = `${dl}{分|ふん}おくれ`, dlT.delay = dl; }
        const now = rows[0].dep - rng.int(2, 8);
        const act = (x) => x.dep + (x.delay || 0);
        const can = rows.filter((x) => !x.cancel && !x.ltd && reaches(x, ti) && act(x) >= now).sort((a, b) => act(a) - act(b));
        if (!can.length) continue;
        // おくれた 電車が 答えに かかわる ときは なお よい
        const ans = can[0], [h, m] = HM(act(ans));
        const fig = boardFig(R, D.label, R.lines[D.line], rows);
        const meta = { mode: "cancel", now, ti, rows: rows.map((x) => [x.dep, x.delay || 0, x.cancel ? 1 : 0, x.ltd ? 1 : 0, reaches(x, ti) ? 1 : 0]), want: act(ans) };
        return P({ key: `ktd:c:${ek}:${dir}:${rows.map((x) => x.dep).join(",")}:${ti}`, noBox: true, figure: fig,
          text: `${eki(R.from)}の発車案内です。いまは${tm(now)}です。${eki(tgt)}へ行きます。特急には乗りません。「{運休|うんきゅう}」の電車は走りません。「おくれ」の電車は、その分おそく出ます。[[br]]乗る電車は、何時何分に出ますか。[[br]]${TBOX}`, ans: `${h}時${m}分`, fills: [h, m], meta });
      }
      throw new Error("おくれの問題が作れない");
    },
    verify(pr) {
      const m = pr.meta;
      let want;
      if (m.mode === "dep") want = m.dep + m.dl;
      else if (m.mode === "arr") want = m.dep + m.run + m.dl;
      else want = m.rows.filter(([d, dl, c, l, r]) => !c && !l && r && d + dl >= m.now).map(([d, dl]) => d + dl).sort((a, b) => a - b)[0];
      if (want == null || (m.want != null && want !== m.want) || (m.arr != null && want !== m.arr)) return "時刻が合わない";
      const [h, mm] = HM(want);
      return hasAns(pr, `${h}時${mm}分`);
    }
  };

  // ===== 記録シート:おでかけメモ =====
  const wl = (x, y, w, label, unit = "", size = 4) => {
    const len = (s) => [...K(s).replace(/\{([^|{}]+)\|([^{}]*)\}/g, (mm, a, b) => b.length > a.length ? b : a)].length;
    const lw = label ? len(label) * size * 0.98 + 3 : 0, uw = unit ? len(unit) * size + 2 : 0;
    const x1 = Math.min(x + lw, x + w - uw - 12);
    return [...label ? [T(x, y, label, size, { anchor: "start" })] : [], line(x1, y + 1.2, x + w - uw, y + 1.2, 0.4), ...unit ? [T(x + w, y, unit, size, { anchor: "end" })] : []];
  };
  const rTrain = {
    id: "t.rTrain",
    instruction: null,
    defaults: {},
    levels: lv({}, {}, {}),
    generate() {
      const it = [];
      const sec = (y, s) => it.push(rect(0.5, y - 5, 171, 7, { w: 0, fill: "#e8e8e8" }), T(3, y, s, 4, { anchor: "start", bold: true }));
      sec(6, "① どこへ行く?");
      it.push(...wl(2, 17, 70, "", "駅から"), ...wl(80, 17, 70, "", "駅まで"));
      sec(29, "② きっぷ代(運賃表で調べる)");
      it.push(...wl(2, 40, 82, "大人1人・片道", "円"), ...wl(90, 40, 80, "往復", "円"));
      sec(52, "③ 乗る電車(時刻表・発車案内で調べる)");
      it.push(...wl(2, 63, 40, "", "時"), ...wl(44, 63, 26, "", "分発"), ...wl(76, 63, 50, "", "ゆき"), ...wl(130, 63, 40, "のりば", "番"));
      it.push(T(2, 75, "種類(○をつける)　　普通　・　快速　・　特急", 4, { anchor: "start" }));
      sec(87, "④ 乗りかえ");
      it.push(T(2, 98, "いる　・　いらない", 4, { anchor: "start" }), ...wl(60, 98, 110, "いるときは", "駅で乗りかえ"));
      sec(110, "⑤ 着く時刻・かかる時間");
      it.push(...wl(2, 121, 40, "", "時"), ...wl(44, 121, 26, "", "分着"), ...wl(90, 121, 80, "かかる時間", "分"));
      sec(133, "⑥ 帰りの電車");
      it.push(...wl(2, 144, 40, "", "時"), ...wl(44, 144, 26, "", "分発"), ...wl(90, 144, 80, "家に着く時刻", ""));
      const fig = draw(172, 150, it);
      return P({ key: "rec:t.rTrain", text: "電車で出かける計画を立てます。行きたい駅を決めて、運賃表・時刻表(インターネットや駅)で調べて書きましょう。", figure: fig, ans: "{自分|じぶん}で{調|しら}べて{書|か}きます", noBox: true, meta: {} });
    },
    verify() { return null; }
  };

  kurashiGens.push(kTrainFare, kTrainTable, kTrainBoard, kTrainTransfer, kTrainCross, kTrainLtd, kTrainArrive, kTrainDelay, rTrain);
  // 単元に 入れるときの 設定
  // 出発駅・行き先は 駅名で さがす(先生「出発する駅(えらぶ 設定)は いらない、さがせるから」)。何も 入れないときは 西舞鶴(JR)
  kurashiLib.TRAIN_OPTS = () => [
    { key: "hatsu", label: "出発駅", search: NET.LIST, area: NET.AREA, placeholder: "駅名(なければ西舞鶴)" },
    { key: "chaku", label: "行き先の駅", search: NET.LIST, area: NET.AREA, placeholder: "駅名(なくてもよい)", warn: (v) => NET.warn(v.hatsu === "auto" ? "" : v.hatsu, v.chaku === "auto" ? "" : v.chaku) },
    { key: "jibun", label: "ほかの駅を自分で入れる", text: true, rows: 5, placeholder: "1行目に出発駅、2行目から行き先の駅ときっぷ代と何分かを、近いじゅんに。\n例)\n西舞鶴 にしまいづる\n真倉 まぐら 190円 6分\n綾部 あやべ 330円 22分", note: "入れると、上の2つより こちらが先" }];
})();
