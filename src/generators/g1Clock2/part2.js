  // ===== 4年 時計の はりの 角(2026/12/19、ほかの 算数プリントを 参考に。オリジナル)=====
  //  長い はりと 短い はりが つくる 角(小さい ほう)。★1 ○時ちょうど(90°・180° など)、★2 ○時ちょうど いろいろ、★3 ○時30分(短い はりが 半分 すすむ)
  const clockAngle = {
    id: "g4.clockAngle",
    grade: 4,
    instruction: "{長|なが}いはりと{短|みじか}いはりがつくる{角|かく}(小さいほう)は{何度|なんど}ですか。",
    defaults: { set: "normal" },
    levels: { basic: { set: "basic" }, normal: { set: "normal" }, challenge: { set: "challenge" } },
    generate(rng, p) {
      const half = p.set === "challenge" && rng.chance(0.7);
      const h = p.set === "basic" ? rng.int(1, 6) : rng.int(1, 11), m = half ? 30 : 0;
      const hourDeg2 = (h % 12) * 30 + m / 2, minDeg2 = m * 6;
      let a = Math.abs(hourDeg2 - minDeg2) % 360;
      if (a > 180) a = 360 - a;
      if (a === 0) return clockAngle.generate(rng, { ...p });
      const R = 15, fig = { type: "draw", w: 2 * R + 4, h: 2 * R + 4, items: clockItems(R + 2, R + 2, R, h * 60 + m) };
      return {
        key: `ca:${h}:${m}`, softKey: `ca:${half ? "h" : "0"}`,
        text: `${h}{時|じ}${m ? "30{分|ぷん}" : ""}[[br]]□°`, cols: 3,
        figure: fig,
        answer: { display: `${a}°`, value: a, fills: [String(a)] },
        meta: { h, m, a }
      };
    },
    verify(pr) {
      const { h, m, a } = pr.meta;
      let d = Math.abs(((h % 12) * 30 + m / 2) - m * 6);
      if (d > 180) d = 360 - d;
      return d === a && a > 0 && a <= 180 ? null : "角が ちがう";
    }
  };
  g1Clock2.push(clockAngle);
  (typeof gradeTopicAdds !== "undefined" ? gradeTopicAdds : (gradeTopicAdds = [])).push(["g4-04", { label: "時計のはりの角", generator: "g4.clockAngle", kinds: ["figure", "test"], defCount: 6, levels: { basic: { set: "basic" }, normal: { set: "normal" }, challenge: { set: "challenge" } } }]);
