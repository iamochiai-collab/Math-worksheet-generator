// 重さの たんい(2026/12/19 先生の 写真「重さのたんい(1)」を 参考に。ものと 数は オリジナル)
//  - u.weightPick    ものに 合う 重さの たんい(g・kg・t)を 書く
//  - u.weightCompare どちらが 重いか(たんいの ちがう 2つ)に ○を つける
// 3年「重さのたんいとはかり方」の さいごに 足す(番号は かわらない)
(() => {
  // [ことば, たんい, 小さいほう, 大きいほう, きざみ]
  const ITEMS = [
    ["りんご1この{重|おも}さ", "g", 250, 350, 10], ["たまご1この{重|おも}さ", "g", 55, 65, 1], ["1{円玉|えんだま}の{重|おも}さ", "g", 1, 1, 1], ["えんぴつ1{本|ぽん}の{重|おも}さ", "g", 4, 6, 1],
    ["ノート1さつの{重|おも}さ", "g", 120, 180, 10], ["みかん1この{重|おも}さ", "g", 90, 120, 10], ["{消|け}しゴム1この{重|おも}さ", "g", 15, 25, 1], ["{教科書|きょうかしょ}1さつの{重|おも}さ", "g", 200, 300, 10],
    ["ランドセルの{重|おも}さ", "kg", 1, 2, 1], ["3{年生|ねんせい}の{体重|たいじゅう}", "kg", 25, 32, 1], ["{自転車|じてんしゃ}の{重|おも}さ", "kg", 12, 18, 1], ["お{米|こめ}1ふくろの{重|おも}さ", "kg", 5, 10, 5],
    ["{教室|きょうしつ}のいすの{重|おも}さ", "kg", 4, 6, 1], ["{先生|せんせい}の{体重|たいじゅう}", "kg", 55, 70, 1], ["すいか1この{重|おも}さ", "kg", 4, 6, 1],
    ["トラックの{重|おも}さ", "t", 2, 8, 1], ["バスの{重|おも}さ", "t", 10, 14, 1], ["ぞうの{重|おも}さ", "t", 4, 6, 1], ["{電車|でんしゃ}1{両|りょう}の{重|おも}さ", "t", 30, 35, 1], ["くじらの{重|おも}さ", "t", 20, 40, 5]
  ];
  const US = ["g", "kg", "t"];
  const weightPick = {
    id: "u.weightPick",
    instruction: "（　）にあてはまる{重|おも}さのたんいを、［ g・kg・t ］からえらんで{書|か}きましょう。",
    defaults: {},
    levels: { basic: {}, normal: {}, challenge: {} },
    generate(rng, p, ctx) {
      // たんいが かたよらない ように、たんいを さきに えらぶ
      const u0 = US[((ctx?.index ?? 0) + rng.int(0, 2)) % 3];
      const [label, unit, lo, hi, st] = rng.pick(ITEMS.filter((x) => x[1] === u0));
      const n = rng.int(lo / st, hi / st) * st;
      return {
        key: `wp:${label}:${n}`, softKey: `wp:${label}`,
        text: `${label}　${n}（　　）`,
        answer: { display: unit, value: unit, fills: [unit] },
        meta: { label, unit, n }
      };
    },
    verify(pr) {
      const { label, unit, n } = pr.meta, it = ITEMS.find((x) => x[0] === label);
      return !it || it[1] !== unit || n < it[2] || n > it[3] ? "ものと たんいが 合わない" : null;
    }
  };
  // ---- どちらが 重い ----
  const G = { g: 1, kg: 1000, t: 1e6 };
  const show = (gram) => { // グラムを いちばん 読みやすい 形に(1kg200g など)
    if (gram >= 1e6 && gram % 1e6 === 0) return `${gram / 1e6}t`;
    if (gram >= 1000) return gram % 1000 ? `${Math.floor(gram / 1000)}kg${gram % 1000}g` : `${gram / 1000}kg`;
    return `${gram}g`;
  };
  // [ひだりの 字, みぎの 字, ひだりの g, みぎの g]
  const PAIRS = {
    // おなじ 数で たんいが ちがう(100g と 100kg)
    same: (rng) => { const n = rng.pick([1, 2, 3, 5, 10, 50, 100, 200, 500]), [a, b] = rng.shuffle(rng.pick([["g", "kg"], ["kg", "t"]])); return [`${n}${a}`, `${n}${b}`, n * G[a], n * G[b]]; },
    // t と kg(5t と 500kg)
    tkg: (rng) => { const n = rng.int(1, 9), k = n * rng.pick([100, 10]) * rng.pick([1, 2, 5]); return k * 1000 === n * 1e6 ? null : [`${n}t`, `${k}kg`, n * 1e6, k * 1000]; },
    // kg と g(3kg と 300g、2kg と 1900g)
    kgg: (rng) => { const n = rng.int(1, 9), g = rng.chance(0.5) ? n * 100 : n * 1000 + rng.pick([-1, 1]) * rng.pick([100, 50, 10]); return g <= 0 ? null : [`${n}kg`, `${g}g`, n * 1000, g]; },
    // kgとg を まぜた 形(1kg200g と 1020g、2kg80g と 2800g)
    mix: (rng) => {
      const k = rng.int(1, 5), g1 = rng.pick([20, 80, 200, 300, 50, 500, 40]);
      const a = k * 1000 + g1, digits = String(g1).padStart(3, "0"), sw = Number(digits.split("").reverse().join("")) || g1 * 10;
      const b = k * 1000 + (sw >= 1000 ? g1 * 10 : sw);
      return a === b ? null : [show(a), `${b}g`, a, b];
    }
  };
  const KIND = { basic: ["same", "kgg"], normal: ["same", "tkg", "kgg", "mix"], challenge: ["tkg", "mix", "mix", "kgg"] };
  const weightCompare = {
    id: "u.weightCompare",
    instruction: "どちらの{重|おも}さが{重|おも}いですか。{重|おも}いほうに○をつけましょう。",
    defaults: { set: "normal" },
    levels: { basic: { set: "basic" }, normal: { set: "normal" }, challenge: { set: "challenge" } },
    generate(rng, p, ctx) {
      const ks = KIND[p.set] || KIND.normal;
      for (let t = 0; t < 100; t++) {
        const r = PAIRS[ks[((ctx?.index ?? 0) + t) % ks.length]](rng);
        if (!r || r[2] === r[3]) continue;
        const [sa, sb, ga, gb] = rng.chance(0.5) ? r : [r[1], r[0], r[3], r[2]];
        const k = ga > gb ? 0 : 1, W = 80, H = 20, bw = 32;
        const items = [];
        [sa, sb].forEach((s, i) => items.push({ t: "text", x: 4 + bw / 2 + i * (bw + 12), y: H / 2 + 2, s, size: 5.2, bold: true }));
        items.push({ t: "text", x: 4 + bw + 6, y: H / 2 + 2, s: "・", size: 5.2 });
        const ring = { t: "circle", cx: 4 + bw / 2 + k * (bw + 12), cy: H / 2, r: 9.5, w: 0.8, color: "#d7263d", fill: "none" };
        const fig = { type: "draw", w: W, h: H, items, scaleK: 1.3 };
        return {
          key: `wc:${sa}:${sb}`, softKey: `wc:${ks[t % ks.length]}`,
          text: "", cols: 2, noAnswerBox: true,
          figure: fig,
          answer: { display: [sa, sb][k], value: [sa, sb][k], figure: { ...fig, items: [...items, ring] } },
          workspace: { type: "none" },
          meta: { sa, sb, ga, gb, k }
        };
      }
      throw new Error("重さの くらべの 問題が 作れない");
    },
    verify(pr) {
      const { sa, sb, ga, gb, k } = pr.meta;
      const gOf = (s) => [...s.matchAll(/(\d+)(kg|g|t)/g)].reduce((a, m) => a + Number(m[1]) * G[m[2]], 0);
      if (gOf(sa) !== ga || gOf(sb) !== gb) return "字と 重さが ちがう";
      if (ga === gb) return "おなじ 重さ";
      return (ga > gb ? 0 : 1) === k ? null : "答えが ちがう";
    }
  };
  // ---- かさの たんい(2年 L・dL・mL)。数で たんいが 1つに きまる ものだけ ----
  const CAP = [
    ["バケツに{入|はい}る{水|みず}", "L", 5, 10], ["やかんに{入|はい}る{水|みず}", "L", 2, 3], ["{水|みず}そうに{入|はい}る{水|みず}", "L", 20, 40], ["おふろに{入|はい}る{水|みず}", "L", 150, 200],
    ["コップ1ぱいの{水|みず}", "dL", 2, 2], ["{水|すい}とうに{入|はい}る{水|みず}", "dL", 5, 8], ["{茶|ちゃ}わん1ぱいの しる", "dL", 2, 3],
    ["{給食|きゅうしょく}の{牛|ぎゅう}{乳|にゅう}", "mL", 200, 200], ["ジュースの かん", "mL", 350, 350], ["ペットボトル1本", "mL", 500, 500], ["スプーン1ぱいの{水|みず}", "mL", 5, 15]
  ];
  const capPick = {
    id: "u.capPick",
    instruction: "（　）にあてはまる かさの たんいを、［ L・dL・mL ］から えらんで {書|か}きましょう。",
    defaults: {},
    levels: { basic: {}, normal: {}, challenge: {} },
    generate(rng, p, ctx) {
      const u0 = ["L", "dL", "mL"][((ctx?.index ?? 0) + rng.int(0, 2)) % 3];
      const [label, unit, lo, hi] = rng.pick(CAP.filter((x) => x[1] === u0));
      const n = rng.int(lo, hi);
      return { key: `cp:${label}:${n}`, softKey: `cp:${label}`, text: `${label}　${n}（　　）`, answer: { display: unit, value: unit, fills: [unit] }, meta: { label, unit, n } };
    },
    verify(pr) {
      const { label, unit, n } = pr.meta, it = CAP.find((x) => x[0] === label);
      return !it || it[1] !== unit || n < it[2] || n > it[3] ? "ものと たんいが 合わない" : null;
    }
  };
  unitPick.push(capPick);
  var gTA = typeof gradeTopicAdds !== "undefined" ? gradeTopicAdds : (gradeTopicAdds = []);
  gTA.push(["g2-06", { label: "あてはまるたんい(L・dL・mL)", generator: "u.capPick", kinds: ["drill", "test"] }]);
  gTA.push(["g3-14", { label: "あてはまるたんい(g・kg・t)", generator: "u.weightPick", kinds: ["drill", "test"] }]);
  gTA.push(["g3-14", { label: "どちらが重い", generator: "u.weightCompare", kinds: ["drill", "test"], levels: { basic: { set: "basic" }, normal: { set: "normal" }, challenge: { set: "challenge" } } }]);
  // パッケージの 名前は unitPick(part1)。そこに 足す
  unitPick.push(weightPick, weightCompare);
})();
