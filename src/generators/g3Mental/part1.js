// 3年「暗算」を ふやした 生成器。テンプレートの carries・borrows を つかう。
var g3Mental = (() => {
  // 暗算の しかた:十の位と 一の位に 分けて □ を うめる
  const mentalWay = {
    id: "g3.mentalWay",
    grade: 3,
    instruction: "{暗算|あんざん}のしかたを{考|かんが}えます。□にあてはまる{数|かず}を{書|か}きましょう。",
    defaults: { ops: ["add"], carry: false },
    levels: { basic: { ops: ["add", "sub"], carry: false }, normal: { ops: ["add", "sub"], carry: true }, challenge: { ops: ["add", "sub"], carry: true, three: true } },
    generate(rng, p) {
      for (let t = 0; t < 300; t++) {
        const op = rng.pick(p.ops);
        const a = op === "add" ? rng.int(12, 79) : rng.int(31, 98), b = rng.int(12, op === "add" ? 89 - a + (p.three ? 40 : 0) : a - 11);
        if (b < 12 || b % 10 === 0 || a % 10 === 0) continue;
        const c = op === "add" ? carries(a, b) : borrows(a, b).count;
        if (!p.carry && c > 0 || p.carry && c === 0 && rng.chance(0.75)) continue;
        const tens = b - b % 10, ones = b % 10;
        const mid = op === "add" ? a + tens : a - tens, res = op === "add" ? mid + ones : mid - ones;
        if (res >= 100 && !p.three || res > 150) continue;
        const s = op === "add" ? "＋" : "－";
        return {
          key: `mw:${a}${s}${b}`,
          text: `${a}${s}${b}[[br]]${a}${s}${tens}＝□　→　□${s}${ones}＝□`,
          answer: { display: `${mid}　${mid}　${res}`, value: [mid, mid, res] },
          workspace: { type: "none" },
          meta: { op, a, b }
        };
      }
      throw new Error("暗算の しかたの 問題が つくれない");
    },
    verify(pr) {
      const { op, a, b } = pr.meta, [m1, m2, r] = pr.answer.value;
      const tens = b - b % 10;
      if (m1 !== m2 || m1 !== (op === "add" ? a + tens : a - tens)) return "とちゅうの 数が ちがう";
      if (r !== (op === "add" ? a + b : a - b)) return "答えが ちがう";
      return null;
    }
  };

  // 100(1000)から ひく 暗算・あと いくつで 100
  const mentalHundred = {
    id: "g3.mentalHundred",
    grade: 3,
    instruction: "{暗算|あんざん}でしましょう。",
    defaults: { forms: ["sub"], big: false },
    levels: { basic: { forms: ["sub"], big: false }, normal: { forms: ["sub", "fill"], big: false }, challenge: { forms: ["sub", "fill"], big: true } },
    generate(rng, p) {
      for (let t = 0; t < 100; t++) {
        const form = rng.pick(p.forms), big = p.big && rng.chance(0.5);
        const top = big ? 1000 : 100, b = big ? 10 * rng.int(11, 98) : rng.int(11, 98);
        if (b % (big ? 100 : 10) === 0) continue;
        const r = top - b;
        return form === "sub"
          ? { key: `mh:${top}-${b}`, text: `${top}－${b}＝`, answer: { display: String(r), value: r }, workspace: { type: "none" }, meta: { form, top, b } }
          : { key: `mh:${b}+?=${top}`, text: `${b}＋□＝${top}`, answer: { display: String(r), value: r }, workspace: { type: "none" }, meta: { form, top, b } };
      }
      throw new Error("100から ひく 問題が つくれない");
    },
    verify(pr, p) {
      const { form, top, b } = pr.meta;
      if (!p.forms.includes(form) || top === 1000 && !p.big) return "はんいの そと";
      if (pr.answer.value + b !== top) return "答えが ちがう";
      return null;
    }
  };

  // くふうして 計算(10の まとまりを つくる・99 を 100 と みる)
  const mentalSmart = {
    id: "g3.mentalSmart",
    grade: 3,
    instruction: "くふうして{暗算|あんざん}でしましょう。",
    defaults: { forms: ["three"] },
    levels: { basic: { forms: ["three"] }, normal: { forms: ["three", "near"] }, challenge: { forms: ["three", "near", "nearSub"] } },
    generate(rng, p) {
      for (let t = 0; t < 300; t++) {
        const form = rng.pick(p.forms);
        if (form === "three") {
          // b＋c が 10の なんばいか に なる(b,c の どちらかを 先に)
          const a = rng.int(12, 49), b = rng.int(11, 49), k = rng.int(Math.ceil((b + 11) / 10), Math.floor((b + 49) / 10)), c = 10 * k - b;
          if (b % 10 === 0 || c < 11 || (a + b) % 10 === 0 || a + b + c > 120) continue;
          return { key: `ms:${a}+${b}+${c}`, text: `${a}＋${b}＋${c}＝`, answer: { display: String(a + b + c), value: a + b + c }, workspace: { type: "none" }, meta: { form, nums: [a, b, c] } };
        }
        if (form === "near") {
          const k = rng.pick([99, 98, 49, 48, 29]), b = rng.int(12, 89);
          if (b % 10 === 0 || k + b > 199) continue;
          return { key: `ms:${k}+${b}`, text: rng.chance(0.5) ? `${k}＋${b}＝` : `${b}＋${k}＝`, answer: { display: String(k + b), value: k + b }, workspace: { type: "none" }, meta: { form, nums: [k, b] } };
        }
        const a = rng.int(120, 199), k = rng.pick([99, 98, 49, 29]);
        if (a - k < 10) continue;
        return { key: `ms:${a}-${k}`, text: `${a}－${k}＝`, answer: { display: String(a - k), value: a - k }, workspace: { type: "none" }, meta: { form, nums: [a, -k] } };
      }
      throw new Error("くふうする 暗算が つくれない");
    },
    verify(pr) {
      const { form, nums } = pr.meta;
      if (nums.reduce((x, y) => x + y, 0) !== pr.answer.value) return "答えが ちがう";
      if (form === "three" && (nums[1] + nums[2]) % 10 !== 0) return "10の まとまりが できない";
      return null;
    }
  };

  // 暗算で とく 文章題
  const MW = [
    { op: "add", u: "{円|えん}", t: "{{a}}{円|えん}のノートと{{b}}{円|えん}のえんぴつを{買|か}います。あわせて{何円|なんえん}ですか。" },
    { op: "add", u: "{人|にん}", t: "{公園|こうえん}に{子|こ}どもが{{a}}{人|にん}、おとなが{{b}}{人|にん}います。あわせて{何人|なんにん}ですか。" },
    { op: "add", u: "ページ", t: "{本|ほん}をきのう{{a}}ページ、きょう{{b}}ページ{読|よ}みました。あわせて{何|なん}ページ{読|よ}みましたか。" },
    { op: "sub", u: "{円|えん}", t: "{{a}}{円|えん}{持|も}っています。{{b}}{円|えん}のおかしを{買|か}うと、{何円|なんえん}のこりますか。" },
    { op: "sub", u: "まい", t: "シールが{{a}}まいあります。{{b}}まい{使|つか}うと、{何|なん}まいのこりますか。" },
    { op: "sub", u: "cm", t: "{{a}}cmのテープから{{b}}cm{切|き}りとりました。のこりは{何|なん}cmですか。" },
    { op: "diff", u: "{人|にん}", t: "{赤|あか}{組|ぐみ}は{{a}}{人|にん}、{白|しろ}{組|ぐみ}は{{b}}{人|にん}です。{赤|あか}{組|ぐみ}は{白|しろ}{組|ぐみ}より{何人|なんにん}{多|おお}いですか。" }
  ];
  const mentalWord = {
    id: "g3.mentalWord",
    grade: 3,
    instruction: "{暗算|あんざん}で{答|こた}えをもとめましょう。",
    defaults: { carry: false },
    levels: { basic: { carry: false }, normal: { carry: true }, challenge: { carry: true, hundred: true } },
    generate(rng, p) {
      for (let t = 0; t < 300; t++) {
        const i = rng.int(0, MW.length - 1), sc = MW[i];
        let a, b, r;
        if (sc.op === "add") { a = rng.int(12, 79); b = rng.int(12, 79); r = a + b; if (r >= 100 || (!p.carry && carries(a, b))) continue; }
        else {
          a = p.hundred && sc.op === "sub" && rng.chance(0.5) ? 100 : rng.int(31, 98); b = rng.int(12, a - 8); r = a - b;
          if (a !== 100 && !p.carry && borrows(a, b).count) continue;
        }
        if (a % 10 === 0 && b % 10 === 0) continue;
        const sym = sc.op === "add" ? "＋" : "－";
        return {
          key: `mwd:${i}:${a}:${b}`,
          softKey: `w${i}`,
          text: fill(sc.t, { a, b }),
          answer: { display: `{式|しき} ${a}${sym}${b}＝${r}　{答|こた}え ${r}${sc.u}`, value: r },
          workspace: { type: "lines", labels: ["{式|しき}", "{答|こた}え"] },
          meta: { i, a, b }
        };
      }
      throw new Error("暗算の 文章題が つくれない");
    },
    verify(pr) {
      const { i, a, b } = pr.meta, sc = MW[i];
      const r = sc.op === "add" ? a + b : a - b;
      if (r !== pr.answer.value || r <= 0) return "答えが ちがう";
      return null;
    }
  };

  return [mentalWay, mentalHundred, mentalSmart, mentalWord];
})();
