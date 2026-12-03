// 3年「ぼうグラフと表」をふやした生成器(4年「折れ線グラフと表」g4LineGraph と おなじ つくり)。
// 題材(THEMES)・ぼうグラフの図(barChart)・よみかえし(readBars)・問いの部品。生成器は part2.js / part3.js。
var g3BarGraph = (() => {
  const AIUEO = ["ア", "イ", "ウ", "エ", "オ"];
  const OTHER = "その{他|た}";
  // 習っていない漢字はひらがなで出るので、はばは 長いほうで 見つもる
  let learned = null;
  const isLearned = (k) => {
    if (!learned) learned = new Set(typeof kanji_default !== "undefined" ? ["1", "2", "3"].map((g) => kanji_default[g] || "").join("") : "");
    return [...k].every((ch) => learned.has(ch));
  };
  const plainW = (s) => String(s).replace(/\{([^{}|]+)\|([^{}]*)\}/g, (_, k, kana) => isLearned(k) ? k : kana);
  const textW = (s, fs) => [...plainW(s)].reduce((a, ch) => a + (ch.charCodeAt(0) < 8192 ? 0.58 : 1), 0) * fs;
  const plain = (s) => String(s).replace(/\{([^|}]*)\|[^}]*\}/g, "$1");

  // ===== ぼうグラフ(mm 単位) =====
  // o: labels, series:[{v, name?, fill?}](v が null なら ぼうを かかない), per(1目もり), ticks(目もりの数), every(数を書く間かく),
  //    unit, horizontal, numbers(目もりの数・単位・項目を書く。false で 書かない), itemsShown(項目を書く。numbers と べつに), title(表題),
  //    titleBlank(表題を書く らん), guides(たての うすい 線。かく 問題), marks([{i, s}] ぼうの 上の しるし)
  function barChart(o) {
    const n = o.labels.length, per = o.per, ticks = o.ticks, every = o.every || 1;
    const series = o.series || [];
    const numbers = o.numbers !== false, itemsShown = o.itemsShown ?? numbers;
    const fs = 3.4, items = [];
    const maxNumW = textW(String(ticks * per), fs);
    const nSer = Math.max(1, series.length);
    const topExtra = (o.title || o.titleBlank ? 8 : 0) + (o.legend ? 7 : 0);
    const titleItems = (cx, top) => {
      if (o.title) items.push({ t: "text", x: cx, y: top + 4.2, s: o.title, size: 3.8, bold: true });
      else if (o.titleBlank) {
        items.push({ t: "text", x: cx - 30, y: top + 4.2, s: "{表題|ひょうだい}", size: 3.2, anchor: "end" });
        items.push({ t: "line", x1: cx - 28, y1: top + 5.2, x2: cx + 34, y2: top + 5.2, w: 0.25, lead: true });
      }
    };
    const legendItems = (x, y) => {
      let lx = x;
      for (const s of series) {
        items.push({ t: "poly", pts: [[lx, y], [lx + 5, y], [lx + 5, y + 3.6], [lx, y + 3.6]], fill: s.fill || "gray", w: 0.3, lead: true });
        items.push({ t: "text", x: lx + 6.5, y: y + 3, s: s.name, size: 3.3, anchor: "start" });
        lx += 12 + textW(s.name, 3.3);
      }
    };
    if (!o.horizontal) {
      // ----- たての ぼうグラフ -----
      const colW = Math.min(o.colMax || (nSer > 1 ? 17 : 14), (o.maxW || 118) / n);
      const lfs = Math.max(2.5, Math.min(3.3, ...o.labels.map((l) => (colW - 0.8) / Math.max(1, textW(l, 1)))));
      const two = o.labels.some((l) => textW(l, lfs) > colW - 0.6);
      const tick = o.tick || (ticks <= 10 ? 5.5 : ticks <= 16 ? 4.2 : ticks <= 24 ? 3.2 : 2.5);
      const plotH = ticks * tick, plotW = n * colW;
      const ML = Math.max(12, maxNumW + 5), MT = (numbers || o.showUnit ? 9 : 4) + topExtra, MB = two ? 14 : 10;
      const x0 = ML, yBase = MT + plotH;
      const xOf = (i) => x0 + (i + 0.5) * colW;
      if (o.title || o.titleBlank) titleItems(x0 + plotW / 2, 0);
      if (o.legend) legendItems(x0 + 2, o.title || o.titleBlank ? 8 : 1);
      for (let k = 0; k <= ticks; k++) {
        const y = yBase - k * tick, major = k % every === 0;
        items.push({ t: "line", x1: x0, y1: y, x2: x0 + plotW, y2: y, w: k === 0 ? 0.5 : major ? 0.3 : 0.12, lead: true });
        if (numbers && major) items.push({ t: "text", x: x0 - 1.6, y: y + 1.3, s: String(k * per), size: fs, anchor: "end" });
      }
      if (o.guides) for (let i = 1; i < n; i++) items.push({ t: "line", x1: x0 + i * colW, y1: MT, x2: x0 + i * colW, y2: yBase, w: 0.1, dash: "dot", lead: true });
      items.push({ t: "line", x1: x0, y1: MT - 2, x2: x0, y2: yBase, w: 0.5, lead: true });
      if (numbers || o.showUnit) items.push({ t: "text", x: x0 - 1, y: MT - 3.4, s: `(${o.unit})`, size: fs, anchor: "middle" });
      if (itemsShown) o.labels.forEach((l, i) => {
        if (!two || textW(l, lfs) <= colW - 0.6) items.push({ t: "text", x: xOf(i), y: yBase + 4.4, s: l, size: lfs });
        else {
          // 2行に わける(ルビの { } を こわさない ところで)
          const parts = splitLabel(l);
          items.push({ t: "text", x: xOf(i), y: yBase + 4.2, s: parts[0], size: lfs });
          items.push({ t: "text", x: xOf(i), y: yBase + 4.2 + lfs * 1.15, s: parts[1], size: lfs });
        }
      });
      const bw = nSer > 1 ? colW * 0.34 : colW * 0.56;
      series.forEach((s, sid) => {
        if (!s.v) return;
        s.v.forEach((v, i) => {
          const cx = xOf(i) + (nSer > 1 ? (sid - (nSer - 1) / 2) * bw : 0);
          const y = yBase - v / per * tick;
          items.push({ t: "poly", pts: [[cx - bw / 2, yBase], [cx - bw / 2, y], [cx + bw / 2, y], [cx + bw / 2, yBase]], fill: s.fill || "gray", w: 0.35, lead: true, bar: i, sid, val: v });
        });
      });
      for (const m of o.marks || []) {
        const v = series[0].v[m.i], y = yBase - v / per * tick;
        items.push({ t: "text", x: xOf(m.i), y: y - 1.6, s: m.s, size: 3.6, bold: true });
      }
      return { type: "draw", w: ML + plotW + 4, h: MT + plotH + MB, items, meta: { horizontal: false, x0, yBase, colW, tick, per, n, ticks } };
    }
    // ----- よこの ぼうグラフ -----
    const rowH = nSer > 1 ? 9 : 7.4, lfs = 3.3;
    const labW = itemsShown ? Math.max(...o.labels.map((l) => textW(l, lfs))) + 3 : 16;
    const tickW = o.tick || Math.min(7, (o.maxW || 116) / ticks);
    const plotW = ticks * tickW, plotH = n * rowH;
    const ML = Math.max(14, labW), MT = 2 + topExtra, MB = 12;
    const x0 = ML, y0 = MT, yEnd = MT + plotH;
    if (o.title || o.titleBlank) titleItems(x0 + plotW / 2, 0);
    if (o.legend) legendItems(x0 + 2, o.title || o.titleBlank ? 8 : 1);
    for (let k = 0; k <= ticks; k++) {
      const x = x0 + k * tickW, major = k % every === 0;
      items.push({ t: "line", x1: x, y1: y0, x2: x, y2: yEnd, w: k === 0 ? 0.5 : major ? 0.3 : 0.12, lead: true });
      if (numbers && major) items.push({ t: "text", x, y: yEnd + 4.4, s: String(k * per), size: fs });
    }
    items.push({ t: "line", x1: x0, y1: yEnd, x2: x0 + plotW + 2, y2: yEnd, w: 0.5, lead: true });
    if (numbers || o.showUnit) items.push({ t: "text", x: x0 + plotW + 3, y: yEnd + 9, s: `(${o.unit})`, size: fs, anchor: "end" });
    if (o.guides) for (let i = 1; i < n; i++) items.push({ t: "line", x1: x0, y1: y0 + i * rowH, x2: x0 + plotW, y2: y0 + i * rowH, w: 0.1, dash: "dot", lead: true });
    const yOf = (i) => y0 + (i + 0.5) * rowH;
    if (itemsShown) o.labels.forEach((l, i) => items.push({ t: "text", x: x0 - 1.6, y: yOf(i) + 1.2, s: l, size: lfs, anchor: "end" }));
    const bh = nSer > 1 ? rowH * 0.36 : rowH * 0.58;
    series.forEach((s, sid) => {
      if (!s.v) return;
      s.v.forEach((v, i) => {
        const cy = yOf(i) + (nSer > 1 ? (sid - (nSer - 1) / 2) * bh : 0), x = x0 + v / per * tickW;
        items.push({ t: "poly", pts: [[x0, cy - bh / 2], [x, cy - bh / 2], [x, cy + bh / 2], [x0, cy + bh / 2]], fill: s.fill || "gray", w: 0.35, lead: true, bar: i, sid, val: v });
      });
    });
    return { type: "draw", w: ML + plotW + 6, h: MT + plotH + MB, items, meta: { horizontal: true, x0, y0, rowH, tick: tickW, per, n, ticks } };
  }
  // ラベルを2行に(ルビの { } の中では 切らない)
  function splitLabel(l) {
    const toks = String(l).match(/\{[^}]*\}|./g) || [];
    const half = textW(l, 1) / 2;
    let acc = 0, at = toks.length - 1;
    for (let i = 0; i < toks.length; i++) {
      acc += textW(toks[i], 1);
      if (acc >= half) { at = i + 1; break; }
    }
    return [toks.slice(0, at).join(""), toks.slice(at).join("")];
  }
  // 図から ぼうの 長さを 読みなおす(検算用)
  function readBars(fig, sid = 0) {
    const m = fig.meta, out = [];
    for (const b of fig.items) {
      if (b.t !== "poly" || b.bar === void 0 || (b.sid || 0) !== sid) continue;
      const len = m.horizontal ? b.pts[1][0] - m.x0 : m.yBase - b.pts[1][1];
      out[b.bar] = Math.round(len / m.tick * 2) / 2 * m.per;
    }
    return out;
  }

  // ===== 題材 =====
  // order: size=多い順(その他は さいご) / natural=曜日・月・組など 決まった順
  // pers: つかえる 1目もり、range: [少ない, 多い](目もりの数で)
  const THEMES = [
    { id: "fruit", short: "すきなくだもの", title: "3{年|ねん}1{組|くみ}の{人|ひと}のすきなくだもの", col: "くだもの", what: "すきな{人|ひと}", unit: "{人|にん}", q: "{何人|なんにん}", order: "size", items: ["りんご", "みかん", "バナナ", "いちご", "ぶどう", "もも"], pers: [1, 2] },
    { id: "sport", short: "すきなスポーツ", title: "3{年生|ねんせい}のすきなスポーツ", col: "スポーツ", what: "すきな{人|ひと}", unit: "{人|にん}", q: "{何人|なんにん}", order: "size", items: ["サッカー", "なわとび", "{水泳|すいえい}", "ドッジボール", "{一|いち}りん{車|しゃ}"], pers: [1, 2, 5] },
    { id: "injury", title: "けがをした{場所|ばしょ}", col: "{場所|ばしょ}", what: "けがをした{人|ひと}", unit: "{人|にん}", q: "{何人|なんにん}", order: "size", items: ["{校庭|こうてい}", "{体育館|たいいくかん}", "ろう{下|か}", "{教室|きょうしつ}", "{階|かい}だん"], pers: [1, 2] },
    { id: "books", title: "{図書室|としょしつ}でかりた{本|ほん}の{種類|しゅるい}", col: "{本|ほん}の{種類|しゅるい}", what: "かりた{本|ほん}", unit: "さつ", q: "{何|なん}さつ", order: "size", items: ["{物語|ものがたり}", "{図|ず}かん", "{科学|かがく}", "{詩|し}の{本|ほん}", "{伝記|でんき}"], pers: [2, 5, 10] },
    { id: "cars", title: "{学校|がっこう}の{前|まえ}を10{分間|ぷんかん}に{通|とお}った{乗|の}り{物|もの}", col: "{乗|の}り{物|もの}", what: "{通|とお}った{数|かず}", unit: "{台|だい}", q: "{何台|なんだい}", order: "size", items: ["{乗用車|じょうようしゃ}", "トラック", "バス", "バイク", "{自転車|じてんしゃ}"], pers: [1, 2, 5] },
    { id: "lunch", short: "すきな{給食|きゅうしょく}", title: "3{年生|ねんせい}のすきな{給食|きゅうしょく}", col: "メニュー", what: "すきな{人|ひと}", unit: "{人|にん}", q: "{何人|なんにん}", order: "size", items: ["カレー", "あげパン", "からあげ", "ラーメン", "ハンバーグ"], pers: [2, 5, 10] },
    { id: "animal", short: "すきな{動物|どうぶつ}", title: "3{年生|ねんせい}のすきな{動物|どうぶつ}", col: "{動物|どうぶつ}", what: "すきな{人|ひと}", unit: "{人|にん}", q: "{何人|なんにん}", order: "size", items: ["{犬|いぬ}", "ねこ", "うさぎ", "パンダ", "ライオン"], pers: [1, 2, 5] },
    { id: "bread", title: "パン{屋|や}さんで{朝|あさ}に{売|う}れたパン", col: "パン", what: "{売|う}れた{数|かず}", unit: "こ", q: "{何|なん}こ", order: "size", items: ["メロンパン", "あんパン", "カレーパン", "クリームパン", "ジャムパン"], pers: [5, 10, 20] },
    { id: "library", short: "{曜日|ようび}ごとの{図書室|としょしつ}にきた{人|ひと}", title: "{曜日|ようび}ごとの{図書室|としょしつ}にきた{人|ひと}", col: "{曜日|ようび}", what: "きた{人|ひと}", unit: "{人|にん}", q: "{何人|なんにん}", order: "natural", items: ["{月|げつ}", "{火|か}", "{水|すい}", "{木|もく}", "{金|きん}"], names: ["{月曜日|げつようび}", "{火曜日|かようび}", "{水曜日|すいようび}", "{木曜日|もくようび}", "{金曜日|きんようび}"], pers: [1, 2, 5] },
    { id: "absent", title: "{月|つき}ごとの{学校|がっこう}を{休|やす}んだ{人|ひと}", col: "{月|つき}", what: "{休|やす}んだ{人|ひと}", unit: "{人|にん}", q: "{何人|なんにん}", order: "natural", items: ["4{月|がつ}", "5{月|がつ}", "6{月|がつ}", "7{月|がつ}", "9{月|がつ}", "10{月|がつ}"], pers: [1, 2, 5] },
    { id: "kumi", title: "3{年生|ねんせい}の{組|くみ}ごとの{人数|にんずう}", col: "{組|くみ}", what: "{人数|にんずう}", unit: "{人|にん}", q: "{何人|なんにん}", order: "natural", items: ["1{組|くみ}", "2{組|くみ}", "3{組|くみ}", "4{組|くみ}"], pers: [2, 5], lo: 24, hi: 34 },
    { id: "cans", title: "{学年|がくねん}ごとに{集|あつ}めたあきかん", col: "{学年|がくねん}", what: "{集|あつ}めた{数|かず}", unit: "こ", q: "{何|なん}こ", order: "natural", items: ["1{年|ねん}", "2{年|ねん}", "3{年|ねん}", "4{年|ねん}", "5{年|ねん}", "6{年|ねん}"], pers: [10, 20, 50] },
    { id: "town", title: "{町|ちょう}ごとの{子|こ}ども{会|かい}の{人数|にんずう}", col: "{町|ちょう}", what: "{人数|にんずう}", unit: "{人|にん}", q: "{何人|なんにん}", order: "size", items: ["{東町|ひがしまち}", "{西町|にしまち}", "{本町|ほんまち}", "{山田町|やまだちょう}", "{川口町|かわぐちちょう}"], pers: [2, 5, 10] },
    { id: "visitors", title: "{動物園|どうぶつえん}に{来|き}た{人|ひと}の{数|かず}", col: "{曜日|ようび}", what: "{来|き}た{人|ひと}", unit: "{人|にん}", q: "{何人|なんにん}", order: "natural", items: ["{月|げつ}", "{火|か}", "{水|すい}", "{木|もく}", "{金|きん}", "{土|ど}", "{日|にち}"], names: ["{月曜日|げつようび}", "{火曜日|かようび}", "{水曜日|すいようび}", "{木曜日|もくようび}", "{金曜日|きんようび}", "{土曜日|どようび}", "{日曜日|にちようび}"], pers: [20, 50, 100] }
  ];
  // 数を かく 間かく(1目もり → いくつごとに 数を 書くか)
  const EVERY = { 1: 5, 2: 5, 5: 2, 10: 5, 20: 5, 50: 2, 100: 5 };
  const nameOf = (th, i, labels) => th.names ? th.names[th.items.indexOf(labels[i])] : labels[i];
  // 値をつくる。half=1目もりの半分(はんぱ)も つかう
  function makeData(rng, th, per, { half = false, k, ticksMax = 16, ok = () => true } = {}) {
    for (let t = 0; t < 400; t++) {
      const n = k ?? (th.order === "natural" ? th.items.length : rng.int(4, Math.min(5, th.items.length)));
      let labels = th.order === "natural" ? th.items.slice(0, n) : rng.shuffle(th.items).slice(0, n);
      const unitV = half ? per / 2 : per;
      const lo = th.lo ? Math.ceil(th.lo / unitV) : 2, hi = th.hi ? Math.floor(th.hi / unitV) : Math.floor(ticksMax * per / unitV) - 1;
      if (hi <= lo + 3) continue;
      let values = labels.map(() => rng.int(lo, hi) * unitV);
      if (new Set(values).size !== values.length) continue;
      if (half && !values.some((v) => v % per)) continue;
      if (th.order === "size") {
        const ord = values.map((_, i) => i).sort((a, b) => values[b] - values[a]);
        labels = ord.map((i) => labels[i]);
        values = ord.map((i) => values[i]);
        const last = values[values.length - 1];
        if (last < 2 * unitV) continue;
        const other = rng.int(1, Math.floor(last / unitV) - 1) * unitV;
        labels = [...labels, OTHER];
        values = [...values, other];
      }
      const every = EVERY[per] || 5;
      const ticks = Math.ceil((Math.ceil(Math.max(...values) / per) + 1) / every) * every;
      if (ticks > Math.max(ticksMax, every * 2) + every) continue;
      const d = { labels, values, per, ticks, every, unitV };
      if (!ok(d)) continue;
      return d;
    }
    return null;
  }
  const chartOf = (th, d, extra = {}) => barChart({ labels: d.labels, series: [{ v: d.values }], per: d.per, ticks: d.ticks, every: d.every, unit: th.unit, ...extra });
  const val = (th, x) => `${x}${th.unit}`;
  const uniqueIdx = (arr, x) => arr.filter((y) => y === x).length === 1 ? arr.indexOf(x) : -1;
  const numberQs = (qs) => qs.map((q, i) => `(${i + 1}) ${q}`);
  const linesWs = (n) => ({ type: "lines", labels: Array.from({ length: n }, (_, i) => `(${i + 1})`) });
  const pickThemes = (p, f = () => true) => THEMES.filter((t) => (p.themes === "all" || !p.themes || p.themes.includes(t.id)) && f(t));
  const named = (d) => d.labels.map((_, i) => i).filter((i) => d.labels[i] !== OTHER);
  const BG_TEXT = (th, side) => `{下|した}の${side ? "よこ{向|む}きの" : ""}ぼうグラフは、${th.title}を{調|しら}べたものです。`;
