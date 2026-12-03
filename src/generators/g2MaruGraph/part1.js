// 2年「グラフとひょう」をふやした生成器(3年 g3BarGraph・4年 g4LineGraph と おなじ つくり)。
// ○の グラフ(1つの ○が 1つ・1人)。題材・図(maruChart)・よみかえし・問いの部品・生成器。
var g2MaruGraph = (() => {
  const plainW = (s) => String(s).replace(/\{([^{}|]+)\|([^{}]*)\}/g, (_, k, kana) => kana);
  const textW = (s, fs) => [...plainW(s)].reduce((a, ch) => a + (ch.charCodeAt(0) < 8192 ? 0.58 : 1), 0) * fs;
  // ===== 題材 =====
  // order: free=しゅるいの じゅんばんは じゆう / natural=曜日・組など きまった じゅん
  const THEMES = [
    { id: "fruit", title: "すきなくだもの", col: "くだもの", what: "すきな{人|ひと}", unit: "{人|にん}", q: "{何人|なんにん}", items: ["りんご", "みかん", "いちご", "バナナ", "ぶどう", "メロン"] },
    { id: "play", title: "すきなあそび", col: "あそび", what: "すきな{人|ひと}", unit: "{人|にん}", q: "{何人|なんにん}", items: ["おにごっこ", "ドッジボール", "なわとび", "てつぼう", "すなあそび"] },
    { id: "animal", title: "すきな{生|い}きもの", col: "{生|い}きもの", what: "すきな{人|ひと}", unit: "{人|にん}", q: "{何人|なんにん}", items: ["いぬ", "ねこ", "うさぎ", "ハムスター", "インコ"] },
    { id: "color", title: "すきな{色|いろ}", col: "{色|いろ}", what: "すきな{人|ひと}", unit: "{人|にん}", q: "{何人|なんにん}", items: ["{赤|あか}", "{青|あお}", "{黄色|きいろ}", "みどり", "ピンク"] },
    { id: "veg", title: "はたけでとれたやさい", col: "やさい", what: "とれた{数|かず}", unit: "こ", q: "{何|なん}こ", items: ["トマト", "なす", "きゅうり", "ピーマン", "オクラ"] },
    { id: "car", title: "{校門|こうもん}の{前|まえ}を{通|とお}った{車|くるま}", col: "{車|くるま}", what: "{通|とお}った{数|かず}", unit: "{台|だい}", q: "{何台|なんだい}", items: ["{乗用車|じょうようしゃ}", "トラック", "バス", "バイク"] },
    { id: "book", title: "1{週間|しゅうかん}に{読|よ}んだ{本|ほん}", col: "{曜日|ようび}", what: "{読|よ}んだ{本|ほん}", unit: "さつ", q: "{何|なん}さつ", order: "natural", items: ["{月|げつ}", "{火|か}", "{水|すい}", "{木|もく}", "{金|きん}"], names: ["{月曜日|げつようび}", "{火曜日|かようび}", "{水曜日|すいようび}", "{木曜日|もくようび}", "{金曜日|きんようび}"] },
    { id: "ball", title: "{玉入|たまい}れで{入|はい}った{玉|たま}", col: "{組|くみ}", what: "{入|はい}った{玉|たま}", unit: "こ", q: "{何|なん}こ", order: "natural", items: ["1{組|くみ}", "2{組|くみ}", "3{組|くみ}", "4{組|くみ}"] },
    { id: "weather", title: "6{月|がつ}の{天気|てんき}", col: "{天気|てんき}", what: "{日|ひ}", unit: "{日|にち}", q: "{何日|なんにち}", items: ["はれ", "くもり", "{雨|あめ}"], k: 3, hi: 12, lo: 3 }
  ];
  const ROWS = 10;
  const nameOf = (th, i, labels) => th.names ? th.names[th.items.indexOf(labels[i])] : labels[i];
  const whatQ = (th) => th.col === "{曜日|ようび}" ? "{何曜日|なんようび}" : th.col === "{組|くみ}" ? "{何組|なんくみ}" : "どれ";
  const val = (th, x) => `${x}${th.unit}`;
  const pickThemes = (p, f = () => true) => THEMES.filter((t) => f(t));
  // 数を つくる(1〜10。いちばん 多い・少ないは 1つ)
  function makeData(rng, th, { k, lo = 1, hi = 9, uniqMax = true, uniqMin = true, distinct = false, ok = () => true } = {}) {
    for (let t = 0; t < 400; t++) {
      const n = th.k || (th.order === "natural" ? th.items.length : k || rng.int(4, Math.min(5, th.items.length)));
      const labels = th.order === "natural" ? th.items.slice(0, n) : rng.shuffle(th.items).slice(0, n);
      const lo2 = th.lo ?? lo, hi2 = Math.min(th.hi ?? hi, ROWS);
      const values = labels.map(() => rng.int(lo2, hi2));
      const mx = Math.max(...values), mn = Math.min(...values);
      if (uniqMax && values.filter((x) => x === mx).length !== 1) continue;
      if (uniqMin && values.filter((x) => x === mn).length !== 1) continue;
      if (distinct && new Set(values).size !== values.length) continue;
      const d = { labels, values };
      if (ok(d)) return d;
    }
    return null;
  }

  // ===== ○の グラフ =====
  // o: labels, values(null なら ○を かかない・からの マス), rows, horizontal, itemsShown, title, cell
  function maruChart(o) {
    const n = o.labels.length, rows = o.rows || ROWS, items = [];
    const filled = !!o.values, top = o.title ? 7 : 0;
    if (!o.horizontal) {
      // ながい なまえは マスを ひろげて、となりと くっつかないように する
      const lw = Math.max(...o.labels.map((l) => textW(l, 3)));
      const cw = o.cw || Math.max(14, Math.min(20, lw + 2)), ch = o.ch || 6.6, x0 = 2, y0 = 2 + top, base = y0 + rows * ch;
      const lfs = Math.max(2.4, Math.min(3.4, ...o.labels.map((l) => (cw - 1.6) / Math.max(1, textW(l, 1)))));
      if (o.title) items.push({ t: "text", x: x0 + n * cw / 2, y: 5, s: o.title, size: 3.6, bold: true, halo: false });
      for (let i = 0; i < n; i++) for (let r = 0; r < rows; r++) {
        const x = x0 + i * cw, y = y0 + (rows - 1 - r) * ch;
        items.push({ t: "poly", pts: [[x, y], [x + cw, y], [x + cw, y + ch], [x, y + ch]], w: 0.22, lead: true });
        if (filled && r < o.values[i]) items.push({ t: "circle", cx: x + cw / 2, cy: y + ch / 2, r: Math.min(ch, cw) * 0.36, w: 0.45, maru: i, sid: o.sid || 0 });
      }
      items.push({ t: "line", x1: x0, y1: base, x2: x0 + n * cw, y2: base, w: 0.6, lead: true });
      if (o.itemsShown !== false) o.labels.forEach((l, i) => items.push({ t: "text", x: x0 + i * cw + cw / 2, y: base + 4.4, s: l, size: lfs, halo: false, ...o.labelColor ? { color: o.labelColor, bold: true } : {} }));
      else o.labels.forEach((_, i) => items.push({ t: "poly", pts: [[x0 + i * cw + 1, base + 1.2], [x0 + (i + 1) * cw - 1, base + 1.2], [x0 + (i + 1) * cw - 1, base + 7], [x0 + i * cw + 1, base + 7]], w: 0.25, lead: true, dash: "dot" }));
      return { type: "draw", w: x0 * 2 + n * cw, h: base + 8, items, meta: { horizontal: false, n, rows } };
    }
    const rh = o.rh || 9, cw = o.cw || 7, lfs = 3.4;
    const labW = o.itemsShown !== false ? Math.max(...o.labels.map((l) => textW(l, lfs))) + 3 : 18;
    const x0 = labW + 1, y0 = 2 + top;
    if (o.title) items.push({ t: "text", x: x0 + rows * cw / 2, y: 5, s: o.title, size: 3.6, bold: true, halo: false });
    for (let i = 0; i < n; i++) for (let r = 0; r < rows; r++) {
      const x = x0 + r * cw, y = y0 + i * rh;
      items.push({ t: "poly", pts: [[x, y], [x + cw, y], [x + cw, y + rh], [x, y + rh]], w: 0.22, lead: true });
      if (filled && r < o.values[i]) items.push({ t: "circle", cx: x + cw / 2, cy: y + rh / 2, r: Math.min(cw, rh) * 0.36, w: 0.45, maru: i, sid: o.sid || 0 });
    }
    items.push({ t: "line", x1: x0, y1: y0, x2: x0, y2: y0 + n * rh, w: 0.6, lead: true });
    if (o.itemsShown !== false) o.labels.forEach((l, i) => items.push({ t: "text", x: x0 - 1.6, y: y0 + i * rh + rh / 2 + 1.2, s: l, size: lfs, anchor: "end", halo: false, ...o.labelColor ? { color: o.labelColor, bold: true } : {} }));
    return { type: "draw", w: x0 + rows * cw + 3, h: y0 + n * rh + 3, items, meta: { horizontal: true, n, rows } };
  }
  const countMaru = (fig, n, sid = 0) => Array.from({ length: n }, (_, i) => fig.items.filter((it) => it.t === "circle" && it.maru === i && (it.sid || 0) === sid).length);
  const tableOf = (th, labels, values) => ({
    type: "table",
    head: [th.col, ...labels],
    rows: [[`${th.unit === "{人|にん}" ? "{人数|にんずう}" : "{数|かず}"}(${th.unit})`, ...values.map((x) => x === null ? "" : String(x))]]
  });
  const numberQs = (qs) => qs.map((q, i) => `(${i + 1}) ${q}`);
  const linesWs = (n) => ({ type: "lines", labels: Array.from({ length: n }, (_, i) => `(${i + 1})`) });

  // ===== 問い =====
  function answerOf(m, th, labels, v) {
    const nm = (i) => nameOf(th, i, labels);
    const mx = Math.max(...v), mn = Math.min(...v);
    switch (m.kind) {
      case "value": return val(th, v[m.k]);
      case "max": return v.filter((x) => x === mx).length === 1 ? nm(v.indexOf(mx)) : "×";
      case "min": return v.filter((x) => x === mn).length === 1 ? nm(v.indexOf(mn)) : "×";
      case "diff": return v[m.a] > v[m.b] ? val(th, v[m.a] - v[m.b]) : "×";
      case "which": return v.filter((x) => x === m.x).length === 1 ? nm(v.indexOf(m.x)) : "×";
      case "total": return val(th, v.reduce((s, x) => s + x, 0));
      case "range": return val(th, mx - mn);
      case "sum2": return val(th, v[m.a] + v[m.b]);
      case "order": {
        const o = v.map((_, i) => i).sort((a, b) => v[b] - v[a]);
        return new Set(v).size === v.length ? o.map(nm).join("→") : "×";
      }
      case "same": {
        const ps = [];
        for (let a = 0; a < v.length; a++) for (let b = a + 1; b < v.length; b++) if (v[a] === v[b]) ps.push([a, b]);
        return ps.length === 1 ? `${nm(ps[0][0])}と${nm(ps[0][1])}` : "×";
      }
      case "more": return `${v.filter((x) => x > m.x).length}つ`;
    }
    return "×";
  }
  function askOf(kind, th, d, rng) {
    const v = d.values, labels = d.labels, nm = (i) => nameOf(th, i, labels), idx = v.map((_, i) => i);
    let q, m;
    switch (kind) {
      case "value": { const k = rng.pick(idx); q = `${nm(k)}は${th.q}ですか。`; m = { kind, k }; break; }
      case "max": q = `${th.what}がいちばん{多|おお}いのは${whatQ(th)}ですか。`; m = { kind }; break;
      case "min": q = `${th.what}がいちばん{少|すく}ないのは${whatQ(th)}ですか。`; m = { kind }; break;
      case "diff": {
        const [a, b] = rng.shuffle(idx).slice(0, 2).sort((x, y) => v[y] - v[x]);
        if (v[a] === v[b]) return null;
        q = `${nm(a)}は${nm(b)}より${th.q}{多|おお}いですか。`; m = { kind, a, b }; break;
      }
      case "which": {
        const ks = idx.filter((i) => v.filter((x) => x === v[i]).length === 1);
        if (!ks.length) return null;
        const k = rng.pick(ks);
        q = `${th.what}が${val(th, v[k])}なのは${whatQ(th)}ですか。`; m = { kind, x: v[k] }; break;
      }
      case "total": q = `{全部|ぜんぶ}で${th.q}ですか。`; m = { kind }; break;
      case "range": q = `いちばん{多|おお}いものと、いちばん{少|すく}ないもののちがいは${th.q}ですか。`; m = { kind }; break;
      case "sum2": {
        const [a, b] = rng.shuffle(idx).slice(0, 2).sort((x, y) => x - y);
        q = `${nm(a)}と${nm(b)}をあわせると${th.q}ですか。`; m = { kind, a, b }; break;
      }
      case "order": q = `${th.what}が{多|おお}いじゅんに{書|か}きましょう。`; m = { kind }; break;
      case "same": q = `${th.what}が{同|おな}じ{数|かず}なのは、どれとどれですか。`; m = { kind }; break;
      case "more": {
        const x = rng.int(Math.min(...v), Math.max(...v) - 1);
        q = `${th.what}が${val(th, x)}より{多|おお}いのは、いくつありますか。`; m = { kind, x }; break;
      }
      default: return null;
    }
    const a = answerOf(m, th, labels, v);
    if (a === "×") return null;
    return { q, a, m };
  }
  function collect(rng, th, d, must, pool, n) {
    const asks = [], used = new Set();
    for (const k of [...must, ...rng.shuffle(pool)]) {
      if (asks.length >= n) break;
      if (used.has(k) && !["value", "diff"].includes(k)) continue;
      const a = askOf(k, th, d, rng);
      if (!a || asks.some((x) => x.q === a.q)) continue;
      used.add(k);
      asks.push(a);
    }
    return asks.length >= n ? asks : null;
  }
  const themeOf = (id) => THEMES.find((t) => t.id === id);
  function verifyAsks(pr, fig) {
    const th = themeOf(pr.meta.theme), v = countMaru(fig || pr.figure, pr.meta.labels.length);
    if (v.join() !== pr.meta.v.join()) return `○の数が合わない ${v}`;
    if (Math.max(...v) > ROWS) return "マスに入らない";
    const parts = pr.answer.display.split("　").map((s) => s.replace(/^\(\d+\) /, ""));
    for (const [i, m] of pr.meta.asks.entries()) if (parts[i] !== answerOf(m, th, pr.meta.labels, v)) return `答えが合わない(${m.kind})`;
    return null;
  }
  function askProblem(rng, p, id, side) {
    for (let t = 0; t < 400; t++) {
      const th = rng.pick(pickThemes(p));
      const d = makeData(rng, th, { uniqMax: !p.allowSame, uniqMin: !p.allowSame, distinct: p.must.includes("order") || p.pool.includes("order") && rng.chance(0.4) });
      if (!d) continue;
      const asks = collect(rng, th, d, p.must, p.pool, p.n);
      if (!asks) continue;
      return {
        key: `${id}:${th.id}:${d.labels.join("/")}:${d.values.join(",")}:${asks.map((a) => JSON.stringify(a.m)).join("|")}`,
        softKey: th.id,
        text: `{下|した}の${side ? "よこ{向|む}きの" : ""}グラフは、${th.title}を{調|しら}べて、○を{使|つか}って{表|あらわ}したものです。[[br]]${numberQs(asks.map((a) => a.q)).join("[[br]]")}`,
        figure: maruChart({ labels: d.labels, values: d.values, horizontal: side }),
        answer: { display: asks.map((a, i) => `(${i + 1}) ${a.a}`).join("　"), value: d.values },
        workspace: linesWs(asks.length),
        side: !side,
        meta: { theme: th.id, labels: d.labels, v: d.values, asks: asks.map((a) => a.m) }
      };
    }
    throw new Error(`${id}: 問題が作れない`);
  }
