// チラシを見て、予算内で買おう（くらしの数学「買い物をしよう」）。
(() => {
  const { K, T, line, round, draw, P, lv } = kurashiLib;
  const BREADS = ["あんパン", "メロンパン", "ロールパン", "チーズパン", "ジャムパン", "サンドイッチ", "クリームパン", "ホットドッグ", "カレーパン"];
  const DRINKS = ["お{茶|ちゃ}", "ジュース", "{牛乳|ぎゅうにゅう}", "{水|みず}", "サイダー", "りんごジュース", "ミルクティー"];
  const W = 166;
  const YEN = "{円|えん}";
  const budgetText = b => `{予算|よさん}：${b}${YEN}`;
  const menuLabel = (bread, drink) => `${bread.name} と ${drink.name}`;

  function makeFigure(budget, breads, drinks, options) {
    const items = [
      round(1, 1, W - 2, 38, 3, { fill: "white" }),
      T(7, 7.4, "お{店|みせ}のチラシ", 4.1, { anchor: "start", bold: true }),
      T(W - 7, 7.4, budgetText(budget), 4.5, { anchor: "end", bold: true }),
      line(6, 10.5, W - 6, 10.5, 0.45),
      line(W / 2, 11, W / 2, 36, 0.35)
    ];
    [["パン", breads, 7], ["{飲|の}み{物|もの}", drinks, W / 2 + 6]].forEach(([label, products, x]) => {
      items.push(T(x, 16.2, label, 3.7, { anchor: "start", bold: true }));
      products.forEach(({ name, price }, i) => {
        const y = 22.4 + i * 6.3;
        items.push(T(x, y, name, 3.6, { anchor: "start" }), T(x + W / 2 - 15, y, price + YEN, 3.7, { anchor: "end", bold: true }));
      });
    });
    if (options) {
      options.forEach(({ bread, drink }, index) => {
        const y = 44 + index * 11;
        items.push(round(1, y - 1, W - 2, 10, 2, { fill: "white" }),
          T(6.5, y + 5.7, index === 0 ? "ア" : "イ", 4, { anchor: "start", bold: true }),
          T(19, y + 5.7, menuLabel(bread, drink), 4, { anchor: "start" }));
      });
    }
    return draw(W, options ? 66 : 40, items);
  }

  const shape = lv({ choose: true, minBudget: 400, maxBudget: 600, priceStep: 10 }, { choose: false, minBudget: 400, maxBudget: 600, priceStep: 10 }, { choose: false, minBudget: 450, maxBudget: 700, priceStep: 5 });
  const kFlyerBudget = {
    id: "t.kFlyerBudget",
    instruction: null,
    defaults: shape.basic,
    levels: shape,
    generate(rng, p) {
      for (let attempt = 0; attempt < 80; attempt++) {
        const step = p.priceStep;
        const price = (lo, hi) => rng.int(Math.ceil(lo / step), Math.floor(hi / step)) * step;
        const budget = rng.int(p.minBudget / 50, p.maxBudget / 50) * 50;
        const breads = rng.shuffle(BREADS.slice()).slice(0, 3).map((name, i) => ({ name, price: i === 0 ? price(150, 230) : i === 1 ? price(230, 340) : price(340, 530) }));
        const drinks = rng.shuffle(DRINKS.slice()).slice(0, 3).map((name, i) => ({ name, price: i === 0 ? price(90, 140) : i === 1 ? price(140, 200) : price(200, 280) }));
        const all = breads.flatMap(bread => drinks.map(drink => ({ bread, drink, total: bread.price + drink.price })));
        const affordable = all.filter(x => x.total <= budget);
        const tooDear = all.filter(x => x.total > budget);
        if (affordable.length < 2 || !tooDear.length) continue;
        const example = rng.pick(affordable);
        const options = p.choose ? rng.shuffle([example, rng.pick(tooDear)]) : null;
        const answerIndex = options ? options.indexOf(example) : -1;
        const answer = options ? (answerIndex === 0 ? "ア" : "イ") : null;
        const question = `チラシを{見|み}て、パンと{飲|の}み{物|もの}を1つずつ{買|か}います。[[br]]` +
          (options ? "{予算内|よさんない}で{買|か}えるくみあわせは、ア・イのどちらですか。" :
            "{予算内|よさんない}で{買|か}えるくみあわせを1つ{選|えら}び、ぜんぶで{何円|なんえん}か{書|か}きましょう。");
        const exampleAnswer = `パン ${example.bread.name}（${example.bread.price}${YEN}）　{飲|の}み{物|もの} ${example.drink.name}（${example.drink.price}${YEN}）　ぜんぶで ${example.total}${YEN}（{例|れい}）`;
        const answerDisplay = options ? `${answer}（${example.bread.price}＋${example.drink.price}＝${example.total}${YEN}）` : exampleAnswer;
        const pr = P({
          key: `flyerBudget:${budget}:${JSON.stringify(breads)}:${JSON.stringify(drinks)}:${options ? answerIndex : example.total}`,
          text: question, figure: makeFigure(budget, breads, drinks, options), ans: answerDisplay,
          ...(options ? { lines: false } : { labels: ["パン", "{飲|の}み{物|もの}", "ぜんぶで"], noBox: true }),
          meta: { budget, breads, drinks, options, example, answerIndex }
        });
        if (options) pr.answer.value = answer;
        return pr;
      }
      throw new Error("よさんのチラシの問題が作れない");
    },
    verify(pr) {
      const { budget, breads, drinks, options, example, answerIndex } = pr.meta;
      const valid = breads.flatMap(bread => drinks.map(drink => bread.price + drink.price)).filter(v => v <= budget);
      if (valid.length < 2 || example.total !== example.bread.price + example.drink.price || example.total > budget) return "予算内の例が合わない";
      if (options && (options.filter(x => x.bread.price + x.drink.price <= budget).length !== 1 ||
          options[answerIndex].bread.price + options[answerIndex].drink.price > budget ||
          pr.answer.value !== (answerIndex === 0 ? "ア" : "イ"))) return "二択の答えが合わない";
      if (!pr.answer.display.includes(K(`${example.total}${YEN}`))) return "合計が答えと合わない";
      return null;
    }
  };
  kurashiGens.push(kFlyerBudget);
})();

