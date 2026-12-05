// ===== くらしの数学:レストラン(メニュー・セット)と 給与(アルバイト代・1年の 手取り)。2026/12 ふやした =====
(() => {
  const { NAMES, sum, comma, SA, lv, P, hasAns, htable } = kurashiLib;

  // ----- メニューを 見て 注文する(合計・おつり) -----
  const MAINS = [["ハンバーグ", 980], ["オムライス", 850], ["カレーライス", 780], ["ラーメン", 720], ["パスタ", 890], ["からあげ定食", 920], ["チャーハン", 680], ["ピザ", 1050]];
  const SIDES = [["サラダ", 320], ["スープ", 250], ["ポテト", 290], ["ぎょうざ", 350]];
  const DRINKS = [["オレンジジュース", 280], ["コーラ", 250], ["ウーロン茶", 220], ["アイスコーヒー", 300]];
  const DESSERTS = [["プリン", 300], ["ソフトクリーム", 260], ["ケーキ", 420]];
  const menuTable = (list) => htable(["メニュー", "ねだん(円)"], list.map(([n, v]) => [n, comma(v)]));
  const kMenu = {
    id: "t.kMenu",
    instruction: null,
    defaults: { n: 2, pay: false },
    levels: lv({ n: 2, pay: false }, { n: 3, pay: true }, { n: 4, pay: true }),
    generate(rng, p) {
      for (let t = 0; t < 200; t++) {
        const main = rng.shuffle(MAINS.slice()).slice(0, 3), side = rng.shuffle(SIDES.slice()).slice(0, 2), drink = rng.shuffle(DRINKS.slice()).slice(0, 2), des = rng.shuffle(DESSERTS.slice()).slice(0, 1);
        const list = [...main, ...side, ...drink, ...des];
        const order = [main[0], drink[0], side[0], des[0]].slice(0, p.n);
        const total = sum(order.map((x) => x[1]));
        const bill = [1000, 2000, 5000].find((b) => b >= total);
        if (p.pay && (!bill || bill - total < 10)) continue;
        const name = rng.pick(NAMES);
        const q = p.pay
          ? `${name}さんは、${order.map((x) => x[0]).join("と")}を注文しました。${comma(bill)}円さつで払うと、おつりはいくらですか。`
          : `${name}さんは、${order.map((x) => x[0]).join("と")}を注文しました。代金はいくらですか。`;
        const ans = p.pay
          ? SA(`${order.map((x) => comma(x[1])).join("＋")}＝${comma(total)}、${comma(bill)}－${comma(total)}＝${comma(bill - total)}`, `${comma(bill - total)}円`)
          : SA(`${order.map((x) => comma(x[1])).join("＋")}＝${comma(total)}`, `${comma(total)}円`);
        return P({ key: `kmn:${list.map((x) => x[0]).join(",")}:${p.n}`, softKey: order[0][0], text: `下は、レストランのメニューです。[[br]]${q}`, figure: menuTable(list), lines: true, ans, meta: { order, bill: p.pay ? bill : 0 } });
      }
      throw new Error("メニューの問題が作れない");
    },
    verify(pr) {
      const { order, bill } = pr.meta, total = sum(order.map((x) => x[1]));
      return hasAns(pr, comma(bill ? bill - total : total));
    }
  };

  // ----- セットと 単品、どちらが 安い -----
  const kSetMenu = {
    id: "t.kSetMenu",
    instruction: null,
    defaults: { ask: "diff" },
    levels: lv({ ask: "single" }, { ask: "diff" }, { ask: "two" }),
    generate(rng, p) {
      for (let t = 0; t < 200; t++) {
        const [m, mv] = rng.pick(MAINS), [s, sv] = rng.pick(SIDES), [d, dv] = rng.pick(DRINKS);
        const single = mv + sv + dv, set = Math.floor((single - rng.int(10, 25) * 10) / 10) * 10;
        if (set <= mv) continue;
        const fig = htable(["メニュー", "ねだん(円)"], [[m, comma(mv)], [s, comma(sv)], [d, comma(dv)], [`${m}セット(${s}・${d}つき)`, comma(set)]]);
        const head = `下は、レストランのメニューです。${m}と${s}と${d}を食べたいと思います。[[br]]`;
        if (p.ask === "single") return P({ key: `kst:s:${m}:${s}:${d}:${set}`, softKey: m, text: `${head}3つを単品で注文すると、代金はいくらですか。`, figure: fig, lines: true, ans: SA(`${comma(mv)}＋${comma(sv)}＋${comma(dv)}＝${comma(single)}`, `${comma(single)}円`), meta: { mv, sv, dv, set, want: single } });
        if (p.ask === "diff") return P({ key: `kst:d:${m}:${s}:${d}:${set}`, softKey: m, text: `${head}単品で注文するより、セットで注文するほうが何円安くなりますか。`, figure: fig, lines: true, ans: SA(`${comma(mv)}＋${comma(sv)}＋${comma(dv)}＝${comma(single)}、${comma(single)}－${comma(set)}＝${comma(single - set)}`, `${comma(single - set)}円`), meta: { mv, sv, dv, set, want: single - set } });
        const n = rng.int(2, 3);
        return P({ key: `kst:t:${m}:${s}:${d}:${set}:${n}`, softKey: m, text: `${head}${n}人で行って、${n}人とも同じものを食べます。全員セットにすると、単品で注文するより何円安くなりますか。`, figure: fig, lines: true, ans: SA(`(${comma(single)}－${comma(set)})×${n}＝${comma((single - set) * n)}`, `${comma((single - set) * n)}円`), meta: { mv, sv, dv, set, want: (single - set) * n } });
      }
      throw new Error("セットの問題が作れない");
    },
    verify(pr) {
      const { mv, sv, dv, set, want } = pr.meta;
      if (set >= mv + sv + dv) return "セットが 安く ない";
      return hasAns(pr, comma(want));
    }
  };

  // ----- アルバイト代(時給 × 時間) -----
  const JOBS = ["コンビニ", "スーパー", "パン屋", "レストラン", "清掃", "倉庫"];
  const kWage = {
    id: "t.kWage",
    instruction: null,
    defaults: { mode: "hour" },
    levels: lv({ mode: "hour" }, { mode: "half" }, { mode: "month" }),
    generate(rng, p) {
      const rate = rng.int(100, 125) * 10, job = rng.pick(JOBS), name = rng.pick(NAMES);
      if (p.mode === "hour") {
        const h = rng.int(2, 6), pay = rate * h;
        return P({ key: `kwg:h:${rate}:${h}`, softKey: job, text: `${name}さんは、${job}で時給${comma(rate)}円で働いています。${h}時間働くと、アルバイト代はいくらですか。`, lines: true, ans: SA(`${comma(rate)}×${h}＝${comma(pay)}`, `${comma(pay)}円`), meta: { want: pay } });
      }
      if (p.mode === "half") {
        const h = rng.int(2, 5), pay = rate * h + rate / 2;
        return P({ key: `kwg:m:${rate}:${h}`, softKey: job, text: `${name}さんは、${job}で時給${comma(rate)}円で働いています。${h}時間30分働くと、アルバイト代はいくらですか。(30分は 0.5時間です)`, lines: true, ans: SA(`${comma(rate)}×${h}.5＝${comma(pay)}`, `${comma(pay)}円`), meta: { want: pay } });
      }
      const h = rng.int(3, 6), days = rng.int(8, 16), fare = rng.int(2, 6) * 100, pay = rate * h * days + fare * days;
      return P({ key: `kwg:t:${rate}:${h}:${days}:${fare}`, softKey: job, text: `${name}さんは、${job}で時給${comma(rate)}円で働いています。1日${h}時間、1か月に${days}日働きます。交通費は1日${fare}円もらえます。1か月にもらえるお金は、全部でいくらですか。`, lines: true, ans: SA(`${comma(rate)}×${h}×${days}＋${fare}×${days}＝${comma(pay)}`, `${comma(pay)}円`), meta: { want: pay } });
    },
    verify(pr) { return hasAns(pr, comma(pr.meta.want)); }
  };

  // ----- 手取りと 1か月の くらし(生活費・ちょきん) -----
  const COSTS = [["家賃", 40000, 60000], ["食費", 25000, 40000], ["電気・ガス・水道", 8000, 14000], ["スマートフォン", 3000, 8000], ["交通費", 5000, 10000], ["日用品", 3000, 6000]];
  const kLiving = {
    id: "t.kLiving",
    instruction: null,
    defaults: { ask: "rest" },
    levels: lv({ ask: "rest" }, { ask: "save" }, { ask: "year" }),
    generate(rng, p) {
      for (let t = 0; t < 200; t++) {
        const net = rng.int(140, 175) * 1000, n = p.ask === "rest" ? 3 : 5;
        const items = rng.shuffle(COSTS.slice()).slice(0, n).map(([k, lo, hi]) => [k, rng.int(lo / 1000, hi / 1000) * 1000]);
        const cost = sum(items.map((x) => x[1])), rest = net - cost;
        if (rest < 10000) continue;
        const fig = htable(["1か月に使うお金", "金額(円)"], items.map(([k, v]) => [k, comma(v)]));
        const head = `${rng.pick(NAMES)}さんの、1か月の手取り(実際に受け取るお金)は${comma(net)}円です。下の表は、1か月に使うお金です。[[br]]`;
        if (p.ask === "rest") return P({ key: `klv:r:${net}:${JSON.stringify(items)}`, text: `${head}使うお金をはらったあと、残るお金はいくらですか。`, figure: fig, lines: true, ans: SA(`${comma(net)}－(${items.map((x) => comma(x[1])).join("＋")})＝${comma(rest)}`, `${comma(rest)}円`), meta: { want: rest } });
        const save = Math.floor(rest / 2 / 1000) * 1000;
        if (save < 5000) continue;
        if (p.ask === "save") return P({ key: `klv:s:${net}:${JSON.stringify(items)}:${save}`, text: `${head}残ったお金のうち、毎月${comma(save)}円をちょきんします。ちょきんしたあと、自由に使えるお金はいくらですか。`, figure: fig, lines: true, ans: SA(`${comma(net)}－${comma(cost)}－${comma(save)}＝${comma(rest - save)}`, `${comma(rest - save)}円`), meta: { want: rest - save } });
        return P({ key: `klv:y:${net}:${JSON.stringify(items)}:${save}`, text: `${head}毎月${comma(save)}円をちょきんします。1年間(12か月)で、ちょきんはいくらになりますか。また、1か月に使うお金の合計はいくらですか。`, figure: fig, labels: ["ちょきん", "使うお金"], ans: `ちょきん ${comma(save)}×12＝${comma(save * 12)}　${comma(save * 12)}円　使うお金 ${comma(cost)}円`, meta: { want: save * 12, cost } });
      }
      throw new Error("生活費の問題が作れない");
    },
    verify(pr) { return hasAns(pr, comma(pr.meta.want)); }
  };

  kurashiGens.push(kMenu, kSetMenu, kWage, kLiving);
})();
