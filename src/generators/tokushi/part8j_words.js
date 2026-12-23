// ことばを 書く くらべ(pz.cmpWord、puzzle/part3.js)を 単元に 足す:おもい・かるい/おおきい・ちいさい/ながい・みじかい。
// 先生「どっちが 重いかとか じゃなくて、おもい、かるいって 言葉を 入れる バージョン」(26/12/23)。
// noAll なので「ぜんぶ」には 入らず、まえの 番号の プリントは かわらない
var gradeTopicAdds = typeof gradeTopicAdds !== "undefined" ? gradeTopicAdds : [];
(() => {
  const NAME = { weight: "ことばを かく(おもい・かるい)", size: "ことばを かく(おおきい・ちいさい)", len: "ことばを かく(ながい・みじかい)", mix: "ことばを かく(3つの くらべ)" };
  const COUNT = { weight: 6, size: 6, len: 5, mix: 6 };
  const WRITE = { key: "write", label: "かきかた", choices: [["auto", "★に合わせる(★なぞる・★★見て かく・★★★ことばなし)"], ["trace", "うすい 字を なぞる"], ["bank", "ことばを 見て かく"], ["box", "したの わくの 中から えらんで かく"], ["free", "ことばを 出さない"]] };
  const lv = (set) => ({ basic: { set, write: "trace", near: false }, normal: { set, write: "bank", near: false }, challenge: { set, write: "free", near: true } });
  const tp = (set, kinds) => ({ label: NAME[set], generator: "pz.cmpWord", kinds, options: [WRITE], defCount: COUNT[set], noAll: true, levels: lv(set) });
  // 学年
  for (const set of ["len", "size", "weight", "mix"]) gradeTopicAdds.push(["y-13", tp(set, ["yoji"])]);
  gradeTopicAdds.push(["g1-05", tp("len", ["figure"])]);   // → 小学部3段階 にも 入る
  // 特別支援の 段階・分野べつ
  const plain = (x) => x.replace(/\{([^{}|]+)\|[^{}]*\}/g, "$1");
  const addTo = (st, re, sets, kinds) => {
    const u = st.units.find((x) => re.test(plain(x.name)));
    if (!u) throw new Error(`単元が ない: ${re}`);
    for (const set of sets) { const { generator, levels, ...o } = tp(set, kinds); u.from.push([generator, levels, o]); }
  };
  const stage = (k) => tokushiStages.find((s) => s.key === k);
  addTo(stage(21), /^おおきい・ちいさい$/, ["size"], ["yoji"]);
  addTo(stage(21), /^ながい・みじかい$/, ["len"], ["yoji"]);
  addTo(stage(22), /^ながさ・かさ・ひろさくらべ$/, ["len", "size"], ["figure"]);
  addTo(stage(22), /^おもさくらべ/, ["weight", "mix"], ["figure"]);
  addTo(stage(23), /^おもさくらべ/, ["weight", "mix"], ["figure"]);
  addTo(puzzleStage, /^てんびん/, ["weight", "size", "len", "mix"], ["figure"]);
})();
