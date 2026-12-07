// ===== くらしの数学「電車に乗ろう」の 駅の あみ(路線図)と、どの 駅から どの 駅までの きっぷ代も 出す しくみ =====
// 先生の 希望(2026/12/07)「駅名検索して、発着駅を決められるように」。入っている 駅(舞鶴・綾部・福知山・京都・丹鉄)の 中から えらぶ。
// きっぷ代は JR西日本の きまり(幹線・地方交通線・電車特定区間)と、京都丹後鉄道の キロ帯から 計算する。
// どちらも 駅探(ekitan.com、2026年12月)の 運賃 約70こと 合うことを たしかめた(tools/test の trainnet チェック)。
// 時刻・のりばは れんしゅう用(電車の 走る 時間だけ 本物に 近い)。
(() => {
  // 駅の よみ(ここに ない 駅は 入っていない)
  const YOMI = {
    京都: "きょうと", 二条: "にじょう", 嵯峨嵐山: "さがあらしやま", 亀岡: "かめおか", 園部: "そのべ", 和知: "わち", 安栖里: "あせり", 立木: "たちき", 山家: "やまが",
    綾部: "あやべ", 高津: "たかつ", 石原: "いさ", 福知山: "ふくちやま", 上川口: "かみかわぐち", 下夜久野: "しもやくの", 上夜久野: "かみやくの", 梁瀬: "やなせ", 和田山: "わだやま", 養父: "やぶ",
    淵垣: "ふちがき", 梅迫: "うめざこ", 真倉: "まぐら", 西舞鶴: "にしまいづる", 東舞鶴: "ひがしまいづる", 丹波竹田: "たんばたけだ", 市島: "いちじま",
    四所: "ししょ", 東雲: "しののめ", 丹後神崎: "たんごかんざき", 丹後由良: "たんごゆら", 栗田: "くんだ", 宮津: "みやづ", 天橋立: "あまのはしだて",
    牧: "まき", 公庄: "ぐじょう", 大江: "おおえ", 大江山口内宮: "おおえやまぐちないく", 喜多: "きた", 宮村: "みやむら",
    // 行き先だけに 出る 駅(この あみの 外)
    敦賀: "つるが", 豊岡: "とよおか", 篠山口: "ささやまぐち", 城崎温泉: "きのさきおんせん", 新大阪: "しんおおさか", 網野: "あみの"
  };
  // 時刻表の 行き先の しるし
  const SYM = { 東舞鶴: "{東|ひがし}", 西舞鶴: "{西|にし}", 綾部: "{綾|あや}", 福知山: "{福|ふく}", 敦賀: "{敦|つる}", 亀岡: "{亀|かめ}", 園部: "{園|その}", 京都: "{京|きょう}", 和田山: "{和|わ}", 豊岡: "{豊|とよ}", 篠山口: "{篠|ささ}", 城崎温泉: "{城|き}", 新大阪: "{新|しん}", 宮津: "{宮|みや}", 天橋立: "{天|あま}", 網野: "{網|あみ}" };
  // 路線。sta は [駅, 営業キロ(0.1km), 普通電車で 何分](はじめの 駅から)。gap は、その駅と つぎの駅の あいだに のせていない 駅が あるもの
  const LINES = {
    sagano: { co: "JR", kind: "kan", mark: "E", name: "{嵯峨野線|さがのせん}", color: "#5b4aa6", gap: ["京都", "二条", "嵯峨嵐山", "亀岡"], sta: [["京都", 0, 0], ["二条", 42, 7], ["嵯峨嵐山", 103, 16], ["亀岡", 202, 27], ["園部", 342, 44]] },
    sanin: { co: "JR", kind: "kan", mark: "E", name: "{山陰線|さんいんせん}", color: "#5b4aa6", gap: ["園部"], sta: [["園部", 342, 44], ["和知", 586, 80], ["安栖里", 607, 84], ["立木", 655, 92], ["山家", 690, 97], ["綾部", 762, 103], ["高津", 803, 109], ["石原", 828, 112], ["福知山", 885, 116], ["上川口", 952, 122], ["下夜久野", 1024, 130], ["上夜久野", 1098, 142], ["梁瀬", 1156, 147], ["和田山", 1190, 153], ["養父", 1242, 160]] },
    maizuru: { co: "JR", kind: "chiho", mark: "L", name: "{舞鶴線|まいづるせん}", color: "#e8892b", sta: [["綾部", 0, 0], ["淵垣", 53, 4], ["梅迫", 82, 8], ["真倉", 155, 16], ["西舞鶴", 195, 22], ["東舞鶴", 264, 29]] },
    fukuchiyama: { co: "JR", kind: "kan", mark: "G", name: "{福知山線|ふくちやません}", color: "#e0a400", sta: [["福知山", 0, 0], ["丹波竹田", 83, 7], ["市島", 125, 12]] },
    miyamai: { co: "KTR", mark: "M", name: "{宮舞線|みやまいせん}", color: "#1f8a70", sta: [["西舞鶴", 0, 0], ["四所", 54, 7], ["東雲", 89, 12], ["丹後神崎", 127, 17], ["丹後由良", 144, 21], ["栗田", 202, 28], ["宮津", 247, 34]] },
    miyatoyo: { co: "KTR", mark: "", name: "{宮豊線|みやとよせん}", color: "#c0533a", sta: [["宮津", 0, 0], ["天橋立", 44, 6]] },
    miyafuku: { co: "KTR", mark: "F", name: "{宮福線|みやふくせん}", color: "#2e6fb7", gap: ["福知山", "牧", "公庄", "大江", "大江山口内宮", "喜多"], sta: [["福知山", 0, 0], ["牧", 51, 8], ["公庄", 100, 15], ["大江", 125, 20], ["大江山口内宮", 176, 28], ["喜多", 273, 43], ["宮村", 289, 46], ["宮津", 304, 50]] }
  };
  // 電車(普通と 特急)。a から b まで(両方向に 走る)。aL・bL は 行き先の 名前(あみの 外まで 行くとき)。w は 本数の おもさ
  const SERVICES = [
    { co: "JR", a: "東舞鶴", b: "綾部", w: 3 }, { co: "JR", a: "東舞鶴", b: "福知山", w: 3 }, { co: "JR", a: "西舞鶴", b: "東舞鶴", bL: "敦賀", w: 1 },
    { co: "JR", a: "京都", b: "亀岡", w: 2 }, { co: "JR", a: "京都", b: "園部", w: 3 }, { co: "JR", a: "園部", b: "福知山", w: 3 },
    { co: "JR", a: "福知山", b: "養父", bL: "豊岡", w: 3 }, { co: "JR", a: "福知山", b: "和田山", w: 2 }, { co: "JR", a: "福知山", b: "市島", bL: "篠山口", w: 3 },
    { co: "JR", ltd: "まいづる", a: "京都", b: "東舞鶴", stops: ["京都", "二条", "亀岡", "園部", "綾部", "西舞鶴", "東舞鶴"] },
    { co: "JR", ltd: "きのさき", a: "京都", b: "養父", bL: "城崎温泉", stops: ["京都", "二条", "亀岡", "園部", "綾部", "福知山", "和田山", "養父"] },
    { co: "JR", ltd: "こうのとり", a: "市島", aL: "新大阪", b: "養父", bL: "城崎温泉", stops: ["福知山", "和田山", "養父"] },
    { co: "KTR", a: "西舞鶴", b: "宮津", w: 3 }, { co: "KTR", a: "西舞鶴", b: "天橋立", bL: "網野", w: 2 },
    { co: "KTR", a: "福知山", b: "宮津", w: 3 }, { co: "KTR", a: "福知山", b: "天橋立", w: 2 },
    { co: "KTR", ltd: "はしだて", a: "福知山", aL: "京都", b: "天橋立", stops: ["福知山", "大江", "宮津", "天橋立"] }
  ];
  // 運賃表([何kmまで, 円])
  const KAN = [[3, 150], [6, 190], [10, 200], [15, 240], [20, 330], [25, 420], [30, 510], [35, 590], [40, 680], [45, 770], [50, 860], [60, 990], [70, 1170], [80, 1340], [90, 1520], [100, 1690], [120, 1980], [140, 2310]];
  const CHIHO = [[3, 150], [6, 190], [10, 210], [15, 240], [20, 330], [23, 420], [28, 510], [32, 590], [37, 680]];
  // 京都〜亀岡は 電車特定区間(少し 安い)
  const TOKU = [[3, 150], [6, 180], [10, 200], [15, 240], [20, 320], [25, 410]];
  const TOKU_STA = new Set(["京都", "二条", "嵯峨嵐山", "亀岡"]);
  const KTRB = [[3, 150], [6, 200], [9, 250], [12, 300], [15, 350], [18, 400], [21, 450], [24, 500], [27, 600], [30, 650], [33, 700], [36, 800], [39, 850], [42, 950], [46, 1000], [50, 1100], [54, 1150], [58, 1200], [62, 1300]];
  const band = (tbl, km10) => {
    const k = Math.max(1, Math.ceil(km10 / 10));
    for (const [lim, yen] of tbl) if (k <= lim) return yen;
    return null;
  };
  const CO_NAME = { JR: "JR", KTR: "{京都丹後鉄道|きょうとたんごてつどう}　" };

  // ===== あみ(となりの 駅への 線)を 作る =====
  const ADJ = { JR: {}, KTR: {} };
  for (const [id, L] of Object.entries(LINES)) {
    const gap = new Set(L.gap || []);
    for (let i = 0; i + 1 < L.sta.length; i++) {
      const [a, ka, ma] = L.sta[i], [b, kb, mb] = L.sta[i + 1];
      const e = { line: id, km: kb - ka, min: mb - ma, gap: gap.has(a) };
      (ADJ[L.co][a] ||= []).push({ to: b, ...e });
      (ADJ[L.co][b] ||= []).push({ to: a, ...e });
    }
  }
  const has = (co, k) => !!ADJ[co][k];
  const cosOf = (k) => ["JR", "KTR"].filter((co) => has(co, k));
  // 2つの 駅の あいだの 道(駅の ならびと 線)。あみは 木の 形なので 道は 1つ
  function path(co, a, b) {
    const prev = { [a]: null }, q = [a];
    while (q.length) {
      const x = q.shift();
      if (x === b) break;
      for (const e of ADJ[co][x] || []) if (!(e.to in prev)) prev[e.to] = { from: x, e }, q.push(e.to);
    }
    if (!(b in prev)) return null;
    const sta = [b], edges = [];
    for (let x = b; prev[x]; x = prev[x].from) edges.unshift(prev[x].e), sta.unshift(prev[x].from);
    return { sta, edges };
  }
  // きっぷ代(大人・片道)
  function fare(co, a, b) {
    if (a === b) return 0;
    const P = path(co, a, b);
    if (!P) return null;
    if (co === "KTR") return band(KTRB, P.edges.reduce((s, e) => s + e.km, 0));
    let kan = 0, chiho = 0;
    for (const e of P.edges) LINES[e.line].kind === "chiho" ? chiho += e.km : kan += e.km;
    if (!chiho) return band(P.sta.every((s) => TOKU_STA.has(s)) ? TOKU : KAN, kan);
    if (!kan) return band(CHIHO, chiho);
    // 幹線と 地方交通線を つづけて 乗るとき:10km までは 営業キロ、それより 長いと 地方交通線は 1.1ばいの 換算キロ
    if (kan + chiho <= 100) return band(KAN, kan + chiho);
    return band(KAN, kan + Math.ceil(chiho * 11 / 10));
  }
  const minutes = (co, a, b) => (path(co, a, b)?.edges || []).reduce((s, e) => s + e.min, 0);

  // ===== 出発駅 X(と 行き先 T)から、プリントで つかう 路線の データ(part5c の R の 形)を 作る =====
  const st = (k, o = {}) => ({ k, r: YOMI[k] || k, ...o });
  const ruby = (s) => String(s).replace(/\{([^|{}]+)\|([^{}]*)\}/g, "\u0001$1\u0002$2\u0003");
  const nmR = (k) => `\u0001${k}\u0002${YOMI[k]}\u0003`;
  // X から となりの駅 n の ほうへ、行けるところまでの 道(分かれ道では T の ほう、なければ 長いほう)
  function walk(co, X, n, T, avoid) {
    const out = [n];
    let prev = X, cur = n;
    for (;;) {
      const next = (ADJ[co][cur] || []).filter((e) => e.to !== prev && e.to !== avoid);
      if (!next.length) return out;
      let pick = next[0].to;
      if (next.length > 1) {
        const toT = T && next.find((e) => path(co, e.to, T)?.sta.indexOf(cur) < 0);
        pick = toT ? toT.to : next.map((e) => [e.to, depth(co, cur, e.to)]).sort((p, q) => q[1] - p[1])[0][0];
      }
      out.push(pick), prev = cur, cur = pick;
    }
  }
  // 分かれ道の 先の 長さ(km)
  function depth(co, from, to) {
    let best = 0;
    const go = (p, c, d) => {
      best = Math.max(best, d);
      for (const e of ADJ[co][c] || []) if (e.to !== p) go(c, e.to, d + e.km);
    };
    const e0 = ADJ[co][from].find((e) => e.to === to);
    go(from, to, e0.km);
    return best;
  }
  // 長い 道を n こに へらす(must の 駅は のこす。はじめから じゅんに のこす)
  function thin(list, n, must) {
    if (list.length <= n) return { keep: list.map((_, i) => i), cut: false };
    const keep = new Set([...must].filter((i) => i >= 0 && i < list.length));
    for (let i = 0; keep.size < n && i < list.length; i++) keep.add(i);
    return { keep: [...keep].sort((a, b) => a - b).slice(0, n), cut: true };
  }
  // 電車の 道(駅の ならび)
  const SV = SERVICES.map((s) => ({ ...s, path: path(s.co, s.a, s.b).sta }));
  // X から n の ほうへ 出る 電車と、その電車の 行き先・道
  function trainsFrom(co, X, n) {
    const out = [];
    for (const s of SV) {
      if (s.co !== co) continue;
      for (const rev of [false, true]) {
        const p = rev ? s.path.slice().reverse() : s.path, i = p.indexOf(X);
        if (i < 0 || p[i + 1] !== n) continue;
        if (s.ltd && !s.stops.includes(X)) continue;
        const end = rev ? s.a : s.b, label = (rev ? s.aL : s.bL) || end;
        out.push({ s, ahead: p.slice(i + 1), label });
      }
    }
    return out;
  }
  const cache = new Map();
  function build(X, T) {
    const key = `${X}>${T || ""}`;
    if (cache.has(key)) return cache.get(key);
    const R = make(X, T);
    cache.set(key, R);
    return R;
  }
  function make(X, T) {
    // 「西舞鶴(丹鉄)」のように 書くと 丹鉄の 駅
    const KT = /\(丹鉄\)$/;
    const xK = KT.test(X), tK = KT.test(T || "");
    X = X.replace(KT, ""), T = (T || "").replace(KT, "");
    if (!YOMI[X] || !cosOf(X).length) return null;
    if (T === X || (T && !cosOf(T).length)) T = "";
    // 会社:T が 丹鉄だけの 駅なら 丹鉄。X が 丹鉄だけなら 丹鉄。ほかは JR(T が 会社ちがいなら T は つかわない)
    let co = xK && has("KTR", X) ? "KTR" : cosOf(X).includes("JR") ? "JR" : "KTR";
    if (tK && has("KTR", X) && has("KTR", T)) co = "KTR";
    if (T && !has(co, T)) co = has("KTR", X) && has("KTR", T) ? "KTR" : co;
    if (T && !has(co, T)) T = "";
    const lines = {}, useLine = (id) => (lines[id] ||= { mark: LINES[id].mark, name: ruby(LINES[id].name), color: LINES[id].color });
    const edgeLine = (a, b) => (ADJ[co][a] || []).find((e) => e.to === b)?.line;
    let cut = false;
    // --- 電車の 方面(dirs) ---
    const dirs = {}, nbr = ADJ[co][X].map((e) => e.to);
    let tgt = null;
    nbr.forEach((n, di) => {
      const tr = trainsFrom(co, X, n), local = tr.filter((x) => !x.s.ltd);
      if (!local.length) return;
      // T が この方面なら、T まで 行く 電車の 道。なければ いちばん 遠くまで 行く 電車の 道
      const tIn = T && path(co, X, T).sta[1] === n;
      const base = (tIn && local.filter((x) => x.ahead.includes(T)).sort((a, b) => b.ahead.length - a.ahead.length)[0]) || local.slice().sort((a, b) => b.ahead.length - a.ahead.length)[0];
      const full = base.ahead;
      const reachFull = (x) => {
        let k = 0;
        while (k < x.ahead.length && x.ahead[k] === full[k]) k++;
        return k - 1;
      };
      // 行き先(同じ 名前・同じ ところまでの 電車は まとめる)
      const dl = [];
      for (const x of local) {
        const reach = reachFull(x);
        if (reach < 0) continue;
        const d = dl.find((y) => y.k === x.label && y.reachFull === reach);
        if (d) d.w += x.s.w || 1;
        else dl.push({ k: x.label, reachFull: reach, w: x.s.w || 1 });
      }
      // 乗りかえの 駅:とちゅうまでの 電車が とまる ところ(本数の 多いもの)
      const maxR = Math.max(...dl.map((d) => d.reachFull));
      const shorts = dl.filter((d) => d.reachFull < maxR).sort((a, b) => b.w - a.w || b.reachFull - a.reachFull);
      const hubFull = shorts.length ? shorts[0].reachFull : -1;
      const ti = tIn ? full.indexOf(T) : -1;
      const th = thin(full, 8, [ti, hubFull, ...dl.map((d) => d.reachFull)]);
      if (th.cut) cut = true;
      const keep = th.keep, mapI = (i) => {
        let r = -1;
        keep.forEach((k, j) => { if (k <= i) r = j; });
        return r;
      };
      const sta = keep.map((i) => st(full[i], { fare: fare(co, X, full[i]), t: minutes(co, X, full[i]) }));
      const dests = dl.map((d) => ({ ...st(d.k), sym: SYM[d.k] || `{${d.k[0]}|${YOMI[d.k][0]}}`, reach: mapI(d.reachFull), w: d.w })).filter((d) => d.reach >= 0);
      const lt = tr.find((x) => x.s.ltd);
      let ltd = null;
      if (lt) {
        let r = -1;
        for (let i = 0; i < full.length && lt.ahead[i] === full[i]; i++) if (lt.s.stops.includes(full[i])) r = i;
        ltd = { ...st(lt.label), sym: SYM[lt.label] || "", name: lt.s.ltd, reach: r < 0 ? -1 : mapI(r) };
      }
      const line = edgeLine(X, n);
      useLine(line);
      for (let i = 0; i + 1 < full.length; i++) if ((ADJ[co][full[i]] || []).find((e) => e.to === full[i + 1])?.gap) cut = true;
      if (X && (ADJ[co][X].find((e) => e.to === n) || {}).gap) cut = true;
      // 方面の 名前:行き先の 名前を 近い じゅんに 2つまで
      const names = [...new Set(dests.slice().sort((a, b) => a.reach - b.reach).map((d) => d.k))].slice(-2);
      const key = `D${di}`;
      dirs[key] = {
        line, label: ruby(`${names.map((k) => `{${k}|${YOMI[k]}}`).join("・")}{方面|ほうめん}`), sta, dests, ltd,
        ...hubFull >= 0 && mapI(hubFull) >= 0 && mapI(hubFull) < sta.length - 1 ? { hub: mapI(hubFull) } : {}
      };
      if (tIn && ti >= 0 && keep.includes(ti)) tgt = { dir: key, i: keep.indexOf(ti) };
    });
    const keys = Object.keys(dirs);
    if (!keys.length) return null;
    // 乗りかえ・着く時刻の 問題で つかう 方面
    const long = tgt ? tgt.dir : (keys.filter((k) => dirs[k].hub != null).sort((a, b) => dirs[b].sta.length - dirs[a].sta.length)[0] || keys.sort((a, b) => dirs[b].sta.length - dirs[a].sta.length)[0]);

    // --- 運賃表(横 1れつ+分かれる 線を 下の だんに) ---
    const sides = nbr.slice();
    const tFirst = T ? path(co, X, T).sta[1] : null;
    sides.sort((a, b) => (b === tFirst) - (a === tFirst) || depth(co, X, b) - depth(co, X, a));
    const rowSides = sides.slice(0, 2);
    let branch = null;
    const sidePaths = rowSides.map((n) => walk(co, X, n, T));
    // 分かれ道(X か、道の とちゅう)の もう1つの 線を 下の だんに
    const branchFrom = (at, prevSta, nextSta) => {
      const other = (ADJ[co][at] || []).map((e) => e.to).filter((x) => x !== prevSta && x !== nextSta);
      if (!other.length) return null;
      const b = walk(co, at, other[0], T);
      return { at, list: b };
    };
    if (sides.length > 2) branch = branchFrom(X, rowSides[0], rowSides[1]);
    if (!branch) {
      for (const sp of sidePaths) {
        for (let i = 0; i < sp.length && !branch; i++) {
          const prevSta = i ? sp[i - 1] : X;
          if ((ADJ[co][sp[i]] || []).length > 2) branch = branchFrom(sp[i], prevSta, sp[i + 1]);
        }
        if (branch) break;
      }
    }
    // 1れつに 9駅まで(X をふくむ)。T と 分かれ道の 駅は のこす
    const lens = sidePaths.map((s) => s.length);
    let alloc = lens.length === 1 ? [Math.min(8, lens[0])] : (() => {
      let a = Math.min(lens[0], 4), b = Math.min(lens[1], 8 - a);
      a = Math.min(lens[0], 8 - b);
      return [a, b];
    })();
    const rowParts = sidePaths.map((sp, j) => {
      const must = [sp.indexOf(T), branch ? sp.indexOf(branch.at) : -1, sp.length - 1];
      const th = thin(sp, alloc[j], must);
      if (th.cut) cut = true;
      return th.keep.map((i) => sp[i]);
    });
    // T の ほうを 右に
    const right = rowParts[0] || [], left = rowParts[1] || [];
    const rowNames = [...left.slice().reverse(), X, ...right];
    const corr = rowNames.map((k) => ({ ...st(k), fare: fare(co, X, k), origin: k === X }));
    let br = null;
    if (branch && rowNames.includes(branch.at)) {
      const th = thin(branch.list, 4, [branch.list.indexOf(T), branch.list.length - 1]);
      if (th.cut) cut = true;
      const bl = th.keep.map((i) => branch.list[i]);
      const bline = edgeLine(branch.at, branch.list[0]);
      useLine(bline);
      br = { at: branch.at, line: bline, label: lines[bline].name, sta: bl.map((k) => ({ ...st(k), fare: fare(co, X, k) })) };
    }
    // 1れつの 線の 色
    for (let i = 0; i + 1 < rowNames.length; i++) {
      const id = edgeLine(rowNames[i], rowNames[i + 1]) || path(co, rowNames[i], rowNames[i + 1]).edges[0].line;
      useLine(id);
    }
    const segLine = (a, b) => {
      const P = path(co, a.k, b.k);
      return useLine(P.edges[P.edges.length - 1].line);
    };
    // のこった 駅の あいだに、のせていない 駅が あるか
    for (let i = 0; i + 1 < rowNames.length; i++) if (path(co, rowNames[i], rowNames[i + 1]).edges.some((e) => e.gap) || path(co, rowNames[i], rowNames[i + 1]).edges.length > 1) cut = true;
    const R = {
      co: ruby(CO_NAME[co]), company: co, childUp: co === "KTR", from: st(X), long, dirs, lines, corr, branch: br,
      seg: segLine,
      lineNote: cut ? ruby("とちゅうの{駅|えき}は、おもな{駅|えき}だけ のせています。") : "",
      ...X === "京都" && co === "JR" ? { plats: [31, 32, 33] } : {},
      tgt: T ? { k: T, ...tgt || {} } : null
    };
    return R;
  }
  // 検索の 候補(駅名と、よみ・会社)
  // JR と 丹鉄の 両方の 駅(西舞鶴・福知山)は、「西舞鶴」(JR)と「西舞鶴(丹鉄)」の 2つ
  const LIST = Object.keys(YOMI).filter((k) => cosOf(k).length).flatMap((k) => cosOf(k).length > 1 ? [[k, `${YOMI[k]}(JR)`], [`${k}(丹鉄)`, `${YOMI[k]}(京都丹後鉄道)`]] : [[k, `${YOMI[k]}(${cosOf(k)[0] === "JR" ? "JR" : "京都丹後鉄道"})`]]);
  kurashiLib.trainNet = { build, fare, LIST, YOMI, nmR };
})();
