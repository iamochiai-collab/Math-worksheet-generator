// デジタルの とけい(g1.clockDigital、g1Clock2/part3.js)を 単元の いちばん うしろに 足す(26/12/24)。
// noAll:「ぜんぶ」には 入れない。noStage:段階の「g1-08」まるごとには まぜず、下で 段階の いちばん うしろに 足す(前の 番号が かわらない ように)
var gradeTopicAdds = typeof gradeTopicAdds !== "undefined" ? gradeTopicAdds : [];
(() => {
  const NAME = "デジタルの とけい(むすぶ・かく)";
  const lv = (a, b, c, n) => ({ basic: { tk: a, pairs: 3, example: true }, normal: { tk: b, pairs: 3, example: true }, challenge: { tk: c, pairs: n, example: false } });
  const add = (uid, levels) => gradeTopicAdds.push([uid, { label: NAME, generator: "g1.clockDigital", kinds: ["figure"], options: DIGI_OPTS, defCount: 2, noAll: true, noStage: true, levels }]);
  add("g1-08", lv("0", "30", "30", 4));
  add("g1-16", lv("15", "5", "1", 3));
  // 特別支援(小学部3段階・中学部1段階)と 分野べつの 測定
  for (const st of [tokushiStages.find((s) => s.key === 23), tokushiStages.find((s) => s.key === 24), sokuteiStage]) {
    const u = st.units.find((x) => /^とけい/.test(x.name));
    if (!u) throw new Error("とけいの 単元が ない");
    u.from.push(["g1-08:digital", null, "デジタルの とけい(なんじ・なんじはん)"], ["g1-16:digital", null, "デジタルの とけい(なんじなんぷん)"]);
  }
})();
