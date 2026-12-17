// 数検(実用数学技能検定)の れんしゅう(2026/12、先生の ねがい「数検verも作れる？」)。
// 問題は ぜんぶ この アプリの 部品で 作る オリジナル(数検の 問題・文・図は つかわない)。
// 級と 学年:11級=1年 … 6級=6年(算数検定)、5級=中1・4級=中2・3級=中3(数学検定。1次=計算、2次=数理)。
// 本番と 同じように、下の 学年の 問題も 3わりくらい まぜる。
// 1つの リストから「本番」と「ミニ」を 作る。items は [部品, 本番の 数, ミニの 数, params]。1つの 部品が 1つの 大問。
// 学年の さいごに「数検○級れんしゅう」の 単元を 足す(番号の しくみは かわらない)。
var kenteiUnits = (() => {
  const ALL_DANS = { dans: [2, 3, 4, 5, 6, 7, 8, 9] };
  // [学年, 級, 単元ID, [[部の名前, 本番の 時間(分), 合格の わりあい, items], …]]
  const DEFS = [
    [1, 11, "g1-kentei", [[null, 40, 0.7, [
      ["g1.carryAdd", 3, 2], ["g1.borrowSub", 3, 2], ["g1.bigCalc", 2, 1], ["g1.numSeq120", 1, 1],
      ["g1.clockMinute", 1, 1], ["g1.lengthGrid", 1, 0], ["g1.solidCount", 1, 0], ["g1.pgCount", 1, 0],
      ["g1.carryAddWord", 1, 1], ["g1.borrowSubWord", 1, 0]
    ]]]],
    [2, 10, "g2-kentei", [[null, 40, 0.7, [
      ["g1.carryAdd", 2, 1], ["g1.borrowSub", 2, 1],
      ["g2.hissanAdd2", 2, 1], ["g2.hissanSub2", 2, 1], ["g2.kuku", 3, 2, ALL_DANS], ["g2.numCompose", 1, 1],
      ["g2.measureConv", 1, 1, { systems: ["cmmm"] }], ["g2.measureConv", 1, 0, { systems: ["LdL"] }],
      ["g1.clockMinute", 1, 0], ["g2.clockAfter", 1, 0], ["g2.fracShape", 1, 0],
      ["g2.kukuWord", 1, 1, { dans: [2, 3, 4, 5, 6, 7, 8, 9] }], ["g2.addSubWord2", 1, 1], ["g1.orderWord", 1, 0]
    ]]]],
    [3, 9, "g3-kentei", [[null, 40, 0.7, [
      ["g2.kuku", 2, 1, ALL_DANS], ["g2.hissanSub2", 1, 0],
      ["g3.hissanAdd", 1, 1], ["g3.hissanSub", 1, 0], ["g3.hissanMul", 1, 1], ["g3.hissanMul2", 1, 1], ["g3.divBasic", 1, 0], ["g3.divRem", 2, 1],
      ["g3.decAddSub", 1, 1], ["g3.fracAddSub3", 1, 0],
      ["g2.measureConv", 1, 1, { systems: ["mcm"] }], ["g3.weightConvert", 1, 1], ["g3.timeBetween", 1, 0], ["g3.circleRD", 1, 1], ["g2.fracShape", 1, 0],
      ["g2.addSubWord2", 1, 0], ["g3.divRemWord", 1, 1], ["g3.mulWordBig2", 1, 0]
    ]]]],
    [4, 8, "g4-kentei", [[null, 50, 0.7, [
      ["g3.hissanMul2", 2, 1], ["g3.divRem", 2, 1], ["g3.decAddSub", 1, 0], ["g3.fracAddSub3", 1, 1],
      ["g4.div1", 2, 1], ["g4.div2", 2, 1], ["g4.mul3x3", 1, 1], ["g4.decAddSub", 2, 1], ["g4.decMul", 1, 1], ["g4.decDiv", 1, 1],
      ["g4.fracAddSub", 2, 1], ["g4.ruleOrder", 2, 1], ["g4.roundOff", 1, 1], ["g4.bigRead", 1, 0],
      ["g3.weightConvert", 1, 0], ["g4.areaUnit", 1, 0], ["g4.angleCalc", 1, 1], ["g4.areaRect", 1, 1], ["g4.areaComposite", 1, 0], ["g3.circleRD", 1, 0],
      ["g3.timeWord", 1, 0], ["g4.divWord", 1, 1], ["g4.decWord", 1, 0]
    ]]]],
    [5, 7, "g5-kentei", [[null, 50, 0.7, [
      ["g4.div2", 2, 1], ["g4.ruleOrder", 2, 1], ["g4.decMul", 1, 1], ["g4.fracAddSub", 1, 1],
      ["g5.decMul", 2, 1], ["g5.decDiv", 2, 1], ["fraction.addSub", 2, 1], ["fraction.reduce", 1, 0], ["fraction.commonDenom", 1, 1],
      ["g5.multiples", 1, 1], ["g5.divisors", 1, 0], ["g4.roundOff", 1, 0], ["average.compute", 1, 1], ["rate.convert", 1, 1], ["unitRate.speedFormula", 1, 0],
      ["g4.areaRect", 1, 0], ["area.formula", 1, 1], ["g5.volFormula", 1, 1], ["g4.angleCalc", 1, 0], ["g5.angleCalc", 1, 0], ["circle.circumference", 1, 0],
      ["rate.word", 1, 1], ["unitRate.wordSpeed", 1, 1], ["average.word", 1, 0], ["g5.multWord", 1, 0]
    ]]]],
    [6, 6, "g6-kentei", [[null, 50, 0.7, [
      ["fraction.addSub", 2, 1], ["g5.decDiv", 1, 1],
      ["g6.fracMul", 2, 1], ["g6.fracDiv", 2, 1], ["g6.fracDecMix", 1, 1], ["g6.reciprocal", 1, 0], ["g6.ratioSimplify", 2, 1], ["g6.exprSolve", 1, 1],
      ["g5.multiples", 1, 0], ["area.formula", 1, 1], ["g5.angleCalc", 1, 0], ["g6.circleArea", 1, 1], ["g6.prismVolume", 1, 0], ["g6.scaleMap", 1, 0],
      ["g6.dataStats", 1, 1], ["g6.propFormula", 1, 0], ["g6.circleFigure", 1, 0], ["g6.symIdentify", 1, 0],
      ["rate.word", 1, 1], ["unitRate.wordSpeed", 1, 1], ["average.word", 1, 1],
      ["g6.ratioWord", 1, 1], ["g6.propWord", 1, 0], ["g6.fracDivWord", 1, 0], ["g6.combChoose", 1, 1], ["g6.combOrder", 1, 0]
    ]]]],
    [7, 5, "c1-kentei", [
      ["1次", 50, 0.7, [
        ["g6.fracMul", 2, 1], ["g6.fracDiv", 2, 1], ["g6.fracDecMix", 1, 0], ["g6.ratioSimplify", 2, 1], ["g6.exprSolve", 1, 1], ["g6.circleArea", 1, 0],
        ["c1.addSub", 3, 2], ["c1.mulDiv", 3, 1], ["c1.fourOps", 3, 2], ["c1.linear", 4, 2], ["c1.exprValue", 2, 1], ["c1.eqSolve", 4, 2], ["c1.ratioEq", 2, 1]
      ]],
      ["2次", 60, 0.6, [
        ["g6.ratioWord", 1, 1], ["g6.propWord", 1, 0], ["g6.circleFigure", 1, 1], ["g6.prismVolume", 1, 0], ["g6.combChoose", 1, 1], ["g6.dataStats", 1, 0],
        ["c1.eqWord", 2, 1], ["c1.exprWrite", 1, 1], ["c1.relation", 1, 0], ["c1.propFormula", 2, 1], ["c1.graphEq", 1, 1], ["c1.coord", 1, 0],
        ["c1.sector", 2, 1], ["c1.solidVol", 1, 1], ["c1.solidSurf", 1, 0], ["c1.stats", 1, 1], ["c1.construction", 1, 0]
      ]]
    ]],
    [8, 4, "c2-kentei", [
      ["1次", 50, 0.7, [
        ["c1.fourOps", 3, 2], ["c1.linear", 2, 1], ["c1.eqSolve", 2, 1], ["c1.ratioEq", 1, 1], ["c1.sector", 1, 0],
        ["c2.polyAddSub", 4, 2], ["c2.monoMulDiv", 4, 2], ["c2.exprValue2", 2, 1], ["c2.solveFor", 2, 1], ["c2.simulSolve", 4, 2],
        ["c2.linFormula", 2, 1], ["c2.polygonAngle", 1, 0], ["c2.probDice", 2, 1]
      ]],
      ["2次", 60, 0.6, [
        ["c1.eqWord", 1, 1], ["c1.propFormula", 1, 0], ["c1.solidVol", 1, 1], ["c1.stats", 1, 0], ["c1.sector", 1, 1], ["c1.construction", 1, 0],
        ["c2.simulWord", 2, 1], ["c2.linWord", 1, 1], ["c2.linGraph", 1, 0], ["c2.intersection", 1, 1], ["c2.rateChange", 1, 0],
        ["c2.parallelAngle", 1, 1], ["c2.triAngle", 1, 0], ["c2.congCond", 1, 0], ["c2.isosceles", 1, 1],
        ["c2.probPick", 1, 1], ["c2.quartile", 1, 0], ["c2.boxplot", 1, 1], ["c2.proofExpr", 1, 0]
      ]]
    ]],
    [9, 3, "c3-kentei", [
      ["1次", 50, 0.7, [
        ["c2.polyAddSub", 2, 1], ["c2.monoMulDiv", 2, 1], ["c2.simulSolve", 2, 1], ["c2.exprValue2", 1, 1], ["c2.probDice", 1, 1], ["c2.linFormula", 1, 0],
        ["c3.sqrtCalc", 4, 2], ["c3.sqrtSimplify", 2, 1], ["c3.rationalize", 2, 1], ["c3.expand", 4, 2], ["c3.factor", 4, 2], ["c3.quadSolve", 4, 2], ["c3.sqFormula", 1, 0]
      ]],
      ["2次", 60, 0.6, [
        ["c2.simulWord", 1, 1], ["c2.linWord", 1, 0], ["c2.probPick", 1, 1], ["c2.parallelAngle", 1, 0], ["c2.boxplot", 1, 1], ["c2.isosceles", 1, 0],
        ["c3.quadWord", 2, 1], ["c3.sqRate", 1, 1], ["c3.sqGraph", 1, 0], ["c3.sqWord", 1, 0], ["c3.simRatio", 1, 1], ["c3.simLines", 1, 0],
        ["c3.areaVolRatio", 1, 1], ["c3.inscribedCalc", 1, 1], ["c3.inscribed", 1, 0], ["c3.pythag", 1, 1], ["c3.specialTri", 1, 0],
        ["c3.sampleEst", 1, 1], ["c3.exprUse", 1, 0]
      ]]
    ]],
    // 準2級(高1=数I・A)。中3の 問題を 4わり くらい
    [10, "準2", "k1-kentei", [
      ["1次", 50, 0.7, [
        ["c3.expand", 1, 1], ["c3.factor", 1, 0], ["c3.sqrtCalc", 1, 0], ["c3.rationalize", 1, 0], ["c3.quadSolve", 1, 1], ["c3.sqFormula", 1, 0],
        ["k1.factor", 1, 1], ["k1.surd", 1, 1], ["k1.ineq", 1, 1], ["k1.setOps", 1, 0], ["k1.vertex", 1, 1], ["k1.trigVal", 1, 1],
        ["k1.quart", 1, 0], ["kA.permCalc", 1, 1], ["kA.base", 1, 0]
      ]],
      ["2次", 90, 0.6, [
        ["c3.quadWord", 1, 1], ["c3.pythag", 1, 1], ["c3.inscribedCalc", 1, 0], ["c3.sampleEst", 1, 0],
        ["k1.maxWord", 1, 1], ["k1.measWord", 1, 0], ["kA.prob", 1, 1], ["kA.comb", 1, 0], ["k1.variance", 1, 1], ["kA.centers", 1, 0]
      ]]
    ]],
    // 2級(高2=数II・B)。高1の 問題を 4わり くらい。2次は 必須2題と、5題から 3題 えらぶ
    [12, 2, "k2-kentei", [
      ["1次", 50, 0.7, [
        ["k1.factor", 1, 1], ["k1.surd", 1, 0], ["k1.quadIneq", 1, 1], ["k1.trigRel", 1, 0], ["k1.cosLaw", 1, 1], ["kA.permCalc", 1, 0],
        ["k2.binom", 1, 0], ["k2.complex", 1, 1], ["k2.remThm", 1, 0], ["k2.circleEq", 1, 0], ["k2.addForm", 1, 1], ["k2.logCalc", 1, 1],
        ["k2.deriv", 1, 1], ["k2.defint", 1, 1], ["kB.sigma", 1, 0]
      ]],
      ["2次", 90, 0.6, [
        ["k2.maxminD", 1, 1], ["k2.area", 1, 0],
        ["k2.lp", 1, 1], ["kB.recur", 1, 0], ["k1.maxWord", 1, 1], ["kA.expect", 1, 1], ["k2.logWord", 1, 0]
      ], { must: 2, pick: 3, miniMust: 1, miniPick: 2 }]
    ]],
    // 準1級(高3=数III・C)。1次 7問 60分、2次は 必須2題と 5題から 2題 えらぶ(120分)。数II・B も 少し まぜる
    [14, "準1", "k3-kentei", [
      ["1次", 60, 0.7, [
        ["k2.logCalc", 1, 0], ["k3.funcLim", 1, 1], ["k3.diffRules", 1, 1], ["k3.intSub", 1, 0], ["k3.defInt", 1, 1],
        ["kC.dot", 1, 1], ["kC.deMoivre", 1, 0]
      ]],
      ["2次", 120, 0.6, [
        ["k3.extreme", 1, 1], ["k3.area", 1, 0],
        ["k3.volume", 1, 1], ["kC.divPos", 1, 0], ["kC.locusC", 1, 1], ["kC.conic", 1, 1], ["kB.recur", 1, 0]
      ], { must: 2, pick: 2, miniMust: 1, miniPick: 2 }]
    ]]
  ];
  const out = {};
  for (const [grade, kyu, id, parts] of DEFS) {
    const topics = [];
    // 本番を さきに、ミニを あとに(「ぜんぶ」の ときは 1ばんめ=本番)
    for (const mini of [false, true]) for (const [part, min, rate, items, ch] of parts) {
      const list = items.map(([gid, n, m, params]) => [gid, mini ? m : n, params || {}]).filter((x) => x[1] > 0);
      // 必須と 選択(2級の 2次):はじめの must 題が 必須、のこりから pick 題 えらぶ
      const choose = ch ? { must: mini ? ch.miniMust : ch.must, pick: mini ? ch.miniPick : ch.pick } : null;
      const total = choose ? choose.must + choose.pick : list.reduce((a, x) => a + x[1], 0);
      const time = mini ? Math.max(15, Math.round(min / 2 / 5) * 5) : min;
      const label = `${part ? part + " " : ""}${mini ? "ミニ" : "本番"}(${choose ? `必須${choose.must}題+選択${choose.pick}題` : `${total}問`})`;
      topics.push({
        label, generator: list[0][0], kinds: ["review"],
        review: list.map(([gid, n, params]) => ({ items: [[gid, n, null, params]] })),
        kentei: { kyu, part, mini, time, total, pass: Math.ceil(total * rate - 1e-9), rate, choose }
      });
    }
    out[grade] = { id, name: `数検${kyu}級れんしゅう`, rubyName: `{数検|すうけん}${kyu}{級|きゅう}れんしゅう`, sheetTitle: `{数検|すうけん}${kyu}{級|きゅう}`, domain: "総復習", kentei: kyu, topics, testPlan: null };
  }
  return out;
})();
var kentei = [];
