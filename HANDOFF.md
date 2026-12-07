# 引き継ぎメモ(ほかの会話で続きをするとき)

この会話をはじめたら、まずこのファイルを読んでください。作っている人は 落合聡一(小学校の先生)。返事はやさしい日本語(ひらがな多め・短め)で。

## 1. これは何か
- 1ファイルで動く算数・数学プリントのアプリ「算数プリント」(いまは 第4版)。
- GitHub: `iamochiai-collab/Math-worksheet-generator`(main ブランチ)
- 公開ページ: https://iamochiai-collab.github.io/Math-worksheet-generator/ (Settings → Pages → main の `/docs`)
- 前の版の保存: ブランチ `backup-v3`(特別支援モードを足す前の第3版)
- 著作権は 落合聡一。プログラムは MIT。`assets/chara/`(キャラクター)と `assets/money/`(お金の絵)は MIT の外。

## 2. できること(いまの状態)
- 学年べつ: ようじ・小1〜6(東京書籍の単元順)・中1〜3・高校(数学Ⅰ・A・Ⅱ・B・Ⅲ・C)
- 種類: 計算ドリル・文章題・図形/グラフ・単元まとめテスト(ようじは絵のプリント)。難易度 ★1〜3
- 小単元: 小学校と特別支援の段階は、単元の中の「小単元」だけのプリントも作れる(見出しは「単元名 番号」「◎ 小単元名」)
- 特別支援学校(知的障害)の段階: メニューのバナーから。小学部1〜3段階・中学部1・2段階・高等部1・2段階。学習指導要領の段階と内容(A〜D)ごとに、いまある単元の問題をならべなおしたもの
  - 小学部1段階むけの絵のプリント(ある・ない/おなじものをむすぶ/なかまあつめ/おおきい・ちいさい=1もん1くらべ)
  - お金(いくらかな/ぜんぶで いくら/ちょうど はらおう/おつり)。こうかは本物と同じ大きさの絵、おさつは約1/3。答えの四角は高さ18mm
  - プリントに「何学部何段階」は書かない(先生の希望)
- プリントの形(すらすらぷりんと風): 単元名のカード・星のページ番号・日にちと名前。キャラクターと右下の「算数プリント」は出さない(先生の希望)
- 答えのページ: 問題のプリントに答えをオレンジで書きこむ形(1ページずつ対応)。「答えだけの一覧」もえらべる
- お手本(うすい字)・ヒント・ふりがな・習っていない漢字をひらがなに
- まとめて作る: ページ数ちょうどで、まとめて印刷/PDF/JPG(zip)。星の番号は通し番号
- スマホ・タブレット: パネルは固定しない、プリントは画面のはばに縮めて表示(印刷はA4のまま)
- メニューの上の「さがす」: 単元名・小単元名・内容のことばで、学年をこえてさがせる(カタカナ/ひらがな、全角/半角は同じとみる。特別支援の画面では段階の中をさがす)。`renderSearch()`
- 設定のパネルは右上の「▲ 小さく」で1行にできる(「▼ ひらく」でもどる。えらんだ形はブラウザがおぼえる)

## 3. フォルダとしくみ
- `src/template.html` … アプリ本体(画面・プリントの組み立て・小学校の問題など。とても大きいので grep で場所をさがす)
  - `buildSheet()` … 問題を作る(`topicNo` で小単元、`gradeData.stage` で特別支援の段階)
  - `sheetHtml()` … プリントのHTML。答えの書きこみは `keyFills/lineKeys/keyFigure`、四角に私用文字の目じるしを入れてあとで答えを入れる
  - `paginate()` … ページ分け。答えのページは問題のページを写して(`keyed`)作る。`fitKeys/fitWide` ではみ出しを直す
  - 特別支援の段階は `tokushiStages` を `GRADES[21〜27]` に入れる(`gradeData.grade` は漢字・字の大きさ用の近い学年)。28 は高等部の「くらしの数学」(メニューのボタンは「くらし」= `btn`)
- `src/generators/<名前>/*.js` … 問題の部品(chu1〜3・kou0〜kouC・g3MergeTables・g4LineGraph・tokushi・yoji)。フォルダ名の順につながる。各フォルダは `var <フォルダ名> = [...]` が必要
  - `g3MergeTables/` … 3年「ぼうグラフと表」5「1つの表にまとめよう」(3〜4つの表を二次元表にまとめ、ア・イの意味を答える)。`topics.json` で g3-06 の小単元をおきかえている
  - `unitPick/` … 「あてはまるたんい」(先生の手の長さ 18(　)に cm などを書く)。2年 g2-14・3年 g3-05・4年 g4-05 の小単元。設定「えらぶたんい」(mm・cm/mm・cm・m/km まで)、「たんいのへんかん」(なし/あり 1m53cm の形/あり 小数 1.53m の形)。四角が文をまたぐので `answer.fills` で答えを四角の順に入れる
  - `g2TapeLen/` … 2年「長さのたんい」5「テープの長さをはかる」(ものさしの上に灰色のテープ、はしから点線。答えは「□cm□mm」を図の下に)。★1 は0から、★2 は cm の目もりから、★3 は mm の目もりから(8cm)。問題の `ansBox`(図の下の答えの四角)・`sideNo`(番号を図の左に)・`compact`(四角を少しひくく)を使う。小単元の `options`(パネルにえらぶ欄が出る:テープのはじまり・答え 何cm何mm/何cmだけ・1ページの問題数3〜6)。えらんだ値は buildSheet の `opts` から params に入る
  - `g5PieRead/` … 5年「帯グラフと円グラフ」3「円グラフとは」(すらすらぷりんと風の1ページ1問。大きな円グラフと ①②③ の問い、右に「［　%］」の答えらん=workspace type `qa`)。★1 は10ごと・★2 は5ごと・★3 は1ごと。`topics.json` で g5-15 の小単元をおきかえている
  - `tokushi/part1.js` … 特別支援の絵・お金の部品と、段階ごとの単元のならび(`from: [["単元id" か "単元id:小単元番号" か "t.○○", ★ごとのしぼりこみ, 名前や種類]]`)
  - `puzzle/part1.js` … 「計算・パズル」(特別支援の画面の「分野べつ」→ ボタン「計算」= GRADES[30])。F9(Excelの計算プリント)にある形を参考に、ぜんぶ作りなおしたもの(F9のデータは使っていない)。マス計算 `pz.masuAdd/Sub/Mul`(25・49・100マス、設定「マスの 数」)、虫くい算 `pz.mushi.add/sub/mul`(□は同じ位に1つまで、答えが1つにきまるものだけ)、魔方陣 `pz.magic`(3×3・4×4)、たし算クロス `pz.cross`、上の数 `pz.stack`(2段・3段)、数独 `pz.sudoku`(4×4・6×6・9×9)。答えは answer.figure に答えの色で書く。段階の from では `pz.○○` も部品としてそのまま使える。tokushi/part9.js で段階に入れる。まだ入れていないF9の形:ピラミッド(△)・市松・5つのマーク・時間の筆算・つるかめ算・漢字の大きな数のかけわり
  - `sokutei/part1.js` … 「測定」(メニューの特別支援の画面の「分野べつ」→ ボタン「測定」= GRADES[29])。はかりを読む `t.scaleDial`(1kg、はりは細い線)、計量カップを読む `t.cupRead`(200mL/500mL)。どちらも「1目もりは何g」はきかず、さしている数を読むだけ。★1 数字の目もりちょうど、★2 あいだ(はかりは50ごと)、★3 どの目もりでも(設定「はりの いち」「水の 高さ」でもえらべる)。`sokuteiStage` に 長さ(テープ・たんいを むすぶ)・重さ・かさ・とけい の単元。`tokushi/part9.js` で段階のならびの いちばん後ろに入れる。小単元が1つだけの単元は、単元のままでも設定(options)がパネルに出る
- とけい(1年):針は細いまっすぐな針(`hand()`)。読む問題は 答えの四角を時計の下に(図の中の四角はやめた)。針をかく問題の答えは同じ大きさの時計で、かく針だけ答えの色(`keyClock`)。中学部1段階には「とけいを よもう」(時計を読む・針をかく)を「時こくと時間」より前に入れた。段階の from で「単元id:番号」の3つめに名前を書くと小単元名をかえられる
  - `tokushi/part6.js` … 中学部1段階「長さ」の「たんいを せんで むすぼう」(`t.unitMatch`)。左に ものの絵(あり・てんとうむし/えんぴつ・けしゴム/くるま・バス/やままでの みち・となりの まちまで)、右に たんい。つかわない たんいは出さない。★1 cm・m、★2 mm・cm・m、★3 km まで(設定「たんい」でもえらべる。段階の from の3つめに `options` を書ける)
  - `tokushi/part2〜8.js` … 高等部「くらしの数学」(GRADES[28]、23単元・43の部品 `t.k○○`)。part2 は共通の道具(`kurashiLib`:ふりがな辞書 DICT と `K()`、表・お金・答えの四角 `BX()`)と「Ⅰ 自分の身の回りのこと」、part3 は「Ⅱ 毎日の生活」、part4 は「Ⅲ 楽しむ」、part5 は「Ⅳ 生活を豊かに」「Ⅴ 将来の生活に向けて」、part7 は「自分の記録・調べて書く」記録シート(`t.r○○`、答えは「自分の記録を書きます」など。kind は `record`、メニューの「記録シート」で単元の記録シートを全部出す)。段階の `pdf: {href, label}` があると、メニューの段階の説明の下に PDF をひらくボタンを出す(くらしは docs/pdf/kurashi-matome.pdf、本ににせた62ページ・答えつき。作りなおしたら ここに入れかえる)。kind `matome`(まとめプリント)は、単元の小単元を順に(文章題・図は1問、計算は6問、記録シートも)1つのプリントにする。part8 の kinds に "matome" を入れた小単元が対象(小単元だけのプリントには出さない)。ページがあまるときは `fillMatome()` が文章題・図を1問ずつふやす(`extra`)、part8 で段階に入れる(ファイル名の順に読みこむので、段階に入れるのはいちばん後ろ)。単元名・小単元名は {漢字|かな} で書ける(`rubyName`・`rubyLabel`)
  - くらしの数学は `fill: true`(`gradeData.fill`)。`filledSheet()` が、最後のページの中身が `FILL_MIN`(70%)より少ないとき、問題数をふやして作りなおす(問題数の欄もかわる)。`.fillpage` のシートは、ページに入りきらない問題があるとき、そのページの図をみんな同じだけ小さくして(`tryShrinkAll`、68%まで)もう1問入れる
  - くらしの数学の文は K() で辞書からふりがなをつける。新しいことばを使ったら `node tools/test/kurashi.js` で「ふりがなのない漢字: なし」になるまで DICT に足す
- `assets/illust/*.webp` … イラスト116こ(先生がチャッピーで作った13まいを切りぬいたもの。外がわの白はとうめい)。`sizes.json` に大きさ。build で `{{ILLUST_MAP}}` に まとめて入る → `ILLUST[名前]`、`illust(名前, cx, cy, s)` で draw の image 部品になる。`icon()` はイラストがあれば それを使う(りんご・ねこ など15こ)。ほかに 1日の場面(sc_○○:とけいの問題)、身の回りの もの(1年 かたちあそび `SOLID_PICS`)、おさら・クッキー(2年 おさらの図)、天気(くらし 天気予報)、長さ・重さ・かさの たんいを むすぶ(`tokushi/part6.js` の DIMS)。いらいリストは 会話の「イラスト依頼リスト.md」
- とけい(1年 g1-08・g1-16 の4つの小単元、`CLOCK_OPTS`):設定「時こく」(ちょうど/なんじはん/5ふんごと/1ぷんごと/まちがえやすい。`TK_OK`)、「ほじょの 数字」(なし/5ふんごと/1ぷんごと)、「場面」(あり/なし)、「1ページの問題数」(2/4/6。1ぷんごとは2まで。`clockLayout`)。答えを書く欄は 時計の下の まん中(`ansCenter`)。6問は compact。図の scaleK が1より小さいときは 小さくする。単元のまま作るときも、小単元の設定をまとめてパネルに出す
- 特別支援の画面の「分野べつ(段階を こえて 見る)」:数量の基礎〜データの活用 のボタンで、その分野の単元を 段階の じゅんに ならべる(`renderDomain`、`domainOf`)。測定(29)は 測定、計算・パズル(30)は 数と計算 に入る。「まとめ」の列に 測定・計算 のボタン
- `assets/icon/*.png` … サイトのアイコン(`{{ICON:icon32}}` などで head に入る。build で docs/apple-touch-icon.png・favicon.png もコピー)
- `assets/money/*.webp` … お金の絵(`{{MONEY:coin10}}` などで data URI になる)。`assets/chara/` … メニューのキャラクター
- `tools/build.py` … 1ファイルにまとめる → `docs/index.html`(公開用)と `build/test.html`(検査用、`window.__T` あり)

## 4. 作り直しと検査(変えたら必ず)
```sh
python3 tools/build.py
node tools/test/generators.js build/test.html all 120      # 答えが合うか・重複・漢字(0 failures になること)
node tools/test/layout.js docs/index.html 結果.json 4,5,6    # はみ出し・番号のずれ・番号のかさなり(学年をしぼれる。21〜27 は特別支援)
node tools/test/subunits.js docs/index.html 結果.json 1,2,3  # 小単元ごと(21〜28 も可)
node tools/test/kurashi.js build/test.html                  # くらしの数学:ふりがなのない漢字・いちばん多い問題数で作れるか
node tools/test/firstopen.js docs/index.html                # メニューから開いたときと「作成」で同じになるか
node tools/test/render.js build/test.html 単元id 種類 難易度 問題数 シード 出力名-   # 画像にして目で見る
```
- layout.js は時間がかかるので、学年をわけて並べて動かすとよい。ぜんぶ 0 になってから commit。
- 注意: `pkill -f` や `grep ... | kill` で検査を止めると、自分のシェルまで止まることがある(コマンドの文字が一致するため)。止めるときは PID を見て `kill 番号`。

## 5. GitHub への反映
- git の名前は `Claude` / `noreply@anthropic.com`。push すると CI(.github/workflows/check.yml)と Pages が動く。
- コミットの最後に次の2行(セッションのURLは新しい会話のものにする):
  ```
  Co-Authored-By: Claude …
  Claude-Session: …
  ```
- タグの push はできない(403)。保存はブランチで。

## 6. これまでの先生の希望(大事)
- 1ページの形はすらすらぷりんと(surapuri.jp)のような感じ。問題は少なめ・大きめ
- 小問の番号(10)以上が式とかさならないこと
- 特別支援: 段階名をプリントに書かない/大小は1もん1つずつ/お金は本物っぽい絵で、答えの四角は大きく
- 今までのファイルは消さない(前の版は backup-v3)

## 7. まだやっていないこと(案)
- 特別支援: 答え方(○をえらぶ・線でむすぶ・書く)や数の範囲を細かくえらぶ設定、年齢に合った題材(買い物の場面などをふやす)
- お金の絵の利用条件の確認(公開リポジトリにのせてよいか)
- お金のプリントで4問えらぶと2まい目に1問だけになることがある(3問なら1まい)

- 1年「なんじなんぷん」「はりを かく」: ★1 = ちょうど(6じ)、★2 = 5ふんごと、★3 = 1ぷんごと(なんじなんぷん)。
- 特別支援 分野べつ:分野を おすと「○○の 中で しぼる」(小分類チップ)が出る。DOMAIN_SUBS(template.html)に {label, re, name?, g?}。単元名・小単元名に re をあてる。まざった単元(名前に「・」)は あう小単元を カードに直接ならべる。
- ホーム:「計算ドリル」や小単元の ボタンに カーソルを おくと、そのプリントの 1ページめの 見本が ポップアップで出る(hovPage/hovShow。PCだけ。seed 2024、homeLevel。結果は hovCache に)。
- とけい「ほじょの 数字」に "near"(1ぷんごと・はりの ちかくだけ)。5ふんごとの数字+長いはりの ある 5ふんの 間の 1ぷんの数字(ちょうど5の倍数のときは なし)。CLOCK_R.near=24, pad 11。6問(scaleK 0.74)まで できる。
- 下の あき対策(くわしい設定「下が あいたら 問題を ふやす・図を 大きくする」id=autoFit、ふだんON、localStorage autoFit):
  - filledSheet:くらしの数学 いがいも、ページ数を ふやさずに さいごのページが 85% に なるまで 問題を ふやす(per を えらんだとき・まい数の単元・テスト・記録・まとめは しない)。はかるときは growHold で 図を 大きくしない。ふえた数は 問題数の らんに「○問(下が あいたので ふやした)」で出す。
  - stretchPage → growFigures:あきが 18% より 多いページは 図を 1.5ばいまで 大きくする(よこに はみ出さない・下に 7% のこす)。
  - balanceTail:さいごのページが 前のページの 6わり より すくないときは、前のページの さいごの 大問を まるごと うつす(差が へるときだけ)。
- ホーム「🆕 あたらしく なったこと」:template.html の CHANGES(あたらしい ものを 上に。10こまで 出す)。{d:"YY/MM/DD", t:文, g, unit, sub, kind, opts?, level?, domain?}。「つくる▶」で openPrint(unit, kind, sub, opts)。domain は 分野べつを ひらく。**機能を 足したら ここにも 1行 足すこと**。ふだんは 3こ、「もっと見る」で10こ(localStorage newsOpen)。
  - (11/24 よる)1行1つ・3行ぶんの わくで スクロール。タグ(中学部1・1年 など)は 学年の色。行ぜんたいが ボタン(カーソルで 見本も出る)。スマホは 日づけ・タグの 下に 文。
- ホームの つくりなおし(11/24):上の帯(ロゴ assets/ui/logo.webp・教科・さがす)/タブ〔学年べつ・特別支援(段階べつ)・分野べつ〕(goTab、homeTab() は homeGrade と homeDomain から きまる)/わく(①学年・段階・分野 ②難易度)/右の列(あたらしく なったこと+キャラ)。スマホは キャラなし、「🆕あたらしく」ボタン(news-open)で ひらく。
  - アイコンは assets/ui/*.webp(tab_*, dm_*, ds_*, new, bell)。{{UI:名前}} で data URI(build.py)。
  - 古い #tkBanner は hidden で のこしてある(テストの firstopen.js が click する)。
- とけい「なんじなんぷんを よむ」(g1.clockMinute)の 設定に「答えの らん」(afmt: auto/jifun/kanji)。CLOCK_READ_OPTS。ansBox "□じ□ふん"/"□時□分"、answer.fills [時, 分(0は"00")]。なんじ・なんじはん(clockHour)には まだ ない。
- うごく UI(11/24):segSlide(box) で .on の うしろに .seg-thumb を おいて すっと うごかす(homeLevels・homeTabs。box._seg に まえの 場所)。ホームに もどったとき・画面の 大きさが かわったときは reSeg()。問題数は .stepper(−/＋ ボタン → el.count の selectedIndex を うごかして change)。ボタンは :active で scale、もどりは はねる cubic-bezier。prefers-reduced-motion では うごかさない。
- お気に入り(11/25):プリント画面の「☆お気に入り」(btnFav)で いまの 設定(学年・単元・小単元・種類・★・問題数・opts)を localStorage "favs"(30こまで)に。ホームの 帯の 下に #homeFavs(チップ。×で はずす。カーソルで 見本)。同じかは favKey(学年|単元|小単元|種類|★)。端末ごとの ほぞん(ほかの 端末には うつらない)。
- 単元カードの 見本(11/25):カードの 右下に ほんものの プリント1ページめを 小さく かたむけて おく(国語プリントの .kind-card .thumb と おなじ 見せ方)。thumbSpan/thumbWatch(IntersectionObserver で 見えたら)/thumbRun(requestIdleCallback で 1まいずつ)。hovPage(…, fast=true)は buildSheet だけ。hovPage は formSnap/formRestore で プリント画面の 設定を こわさない。
- 見た目の 検査(11/25):tools/test/overlap.js(図の 字の かさなり・図の わくの 外・問題の わくから 字が 出る・問題どうしの かさなり・下の あき)。`node tools/test/overlap.js docs/index.html 結果.json 学年 1`(さいごの 1 で 小単元も)。
  - なおしたもの:svgDraw が 字に あわせて viewBox を 広げる(赤い 答えの字は 数えない)/ぼうグラフ(svgBarChart)の 目もり数字の 間かく/「→」と 答えの 四角を [[nw]] で はなさない/.item.has-figure は 横へ 折りかえさない(計算らんが 右へ 出ていた)/ます目の 答えメモが はみ出すと 字を 小さく/中2 直線の ①② と 数II 面積の 直線の 式を じくの 数字から よける/散布図の x/直方体の おくゆきの 長さ/ようじ「なんばんめ」8ひきの はば・点つなぎの「スタート」/つぎの 図が 入らず 下が 4わり あくときは 0.7ばいまで ちぢめて 入れる。
- 11/25 ごご:
  - とけい:なんじ・なんじはん(clockHour)にも「答えの らん」(CLOCK_HOUR_OPTS、clockHourFmt:□じ□ で はんは 2つめの □)。時こくに "15"(TK_OK[15] = m%15===0)。svgClocks(2・3年・特別支援の「clocks」図)の 針を hand() と 同じ 細い 針に。
  - プリント画面:下に うかぶ ページの ボタン #pager(buildPager。IntersectionObserver で いま 見ている ページに 色。segSlide を つかう)。スマホの ボタンは 1行(☆だけ)。
  - 計算・パズル:puzzle/part2.js に pz.pyramid(ピラミッド)・pz.ichimatsu(市松)・pz.marks(5つのマーク)・pz.timeCalc(時間の筆算)・pz.tsurukame(つるかめ算)。どれも 答えが 1つに きまる ものだけ(countFill/digHoles)。puzzleStage.units に 5つ たした(s30-07〜11)。
  - 「→」と 答えの 四角は、さいしょの 四角だけ くっつける(四角が いくつも あるとき 折りかえせるように)。.item > .ws-lines は 行いっぱい。
  - balanceTail:さいごのページが あいているとき、前のページの 大問の うしろの 問題を「(つづき)」で うつす/前のページに 1問だけ のこった 大問を まるごと うつす(差が へるときだけ)。
- 11/25 よる:
  - たしざん・ひきざん「数の 下の 絵」(PIC_OPT、key pics。auto=なし/on=あり):make3 で picify(式の 左の 数を [[pic:N:icon]] に。20より 大きい 数が あれば しない)。picHtml は 数の 下に 小さい 絵を 5こずつ ならべる(ILLUST の 絵。.pic-<名前> の background-image。印刷は print-color-adjust:exact)。g1.add10・g1.sub10・g1.three・g1.carryAdd・g1.borrowSub に options。
  - とけい「せんで むすぶ」(g1.clockMatch、template.html の clockDrawMinute の すぐ下):左に とけい(clockItems、g:"c0"…)、右に よみかたの カード。★1・★2 は 1つめの とけいに うすい「れい」の 線(p.example)。答えは 赤い 線(from=とけい, to=カード)。verify は 針を 読んで 時こくと カードを たしかめる。設定 CLOCK_MATCH_OPTS(時こく tk・くみの数 pairs 3/4・字 moji ひらがな/漢字)。g1-08 は ★1 ちょうど/★2・★3 なんじはん まで、g1-16 は ★1 ちょうど/★2 5ふんごと/★3 1ぷんごと(topic.levels)。3くみは scaleK 0.84 で 1ページ 2問。特別支援 s24-12・測定 s29-04 にも from で 足した。お金の 絵の プリントは 先生の いけんで つくらない。
  - とけいの 針が 数字に かさなっていた → 針を 数字の 手前で とめる(clockItems:numR = R-5.2、長い針 = numR - 字の大きさ×0.66 - 0.4、短い針は その 0.72。svgClocks・ようじの clock も おなじ 考え)。たしかめ:scratchpad の clockov.js(針の 線の 上の 点が 数字の はこに 入らないか)。
  - ついでに:数C 放物線の F(焦点が マイナスの とき 左に)/ます目の 答えメモの はば(width:auto)/答えの 線の 字は 問題の はしまで つかい、0.38まで 小さく/直方体の ちょうてんの 名前を 長さの 字から よける。
  - とけいの 見た目(先生の 見本に あわせて):ふち 太め(1.2)・5ふんの 目もり 太く 長く(R×0.12)・数字は 小さめ(3.2〜4)で 目もりの すぐ 内がわ・はりは 根もと 太く 先 細く(hand の 5点は そのまま)。色は CLOCK_COL(みじかい #d93b2b、ながい #2f7fd6)。設定「はりの 色」hcol(auto=いろつき/bw=くろ)は CLOCK_OPTS の さいご。生成器の generate の はじめで clockColor(p)。svgClocks(2・3年)と ようじの とけいも 同じ 色。
  - (15:46)先生:「赤青 やめて、白黒で わかるように」→ 色は なし(CLOCK_COL.on=false、hcol の 設定も けした)。みじかい はりは 太く(はば1.35)みじかく(0.64)、ながい はりは 細く(0.6)長く。
  - (15:50)先生:「時計が大事なので 大きく」→ CLOCK_R none 25(5・near は 27)。場面の 絵は 図の 中から 出して、問題の 文の 前に [[ill:sc_○○]](.ill 11mm、compact は 7.5mm。.pic-名前 の CSS は picCss を setTimeout で さいごに つくる)。clockLayout の scaleK を 合わせなおし(2問 1.4/5ふん 1.02/near 0.92、near4問 0.78、6問 0.84・5ふん 0.6・near 0.56)。どれも 1ページの 問題数は まえと おなじ(per.js で たしかめ)。
  - せんで むすぶ は 上に とけい(R 19、4くみは 16)・下に カード、たての 線。1ページ 2問。
  - (17:35)ページボタン(#pager)の「もんだい」「こたえ」も button.pg-cap(data-pg=その はじめの ページ)に。クリックは .pg, .pg-cap の どちらも。
  - (17:37)まとめて作る に 出し方「画面に 出す」(bOut=view、さいしょから えらばれている)。print と おなじ ように #preview に ならべ、window.print() は せず、dialog を とじて buildPager。国語プリントの「画面に 出す」と おなじ。
  - (17:41)ページボタン:りょうはしに ‹ ›(.pg-arr、nav._cur から ±1)。ページの 数字が 入りきらない(または 12まい より 多い)ときは .compact:数字ボタンを 出さず、いまの なかまの .pg-cap に「3/10」(.pg-cnt)、.on で すべる 板。
  - (18:14)おしらせ ポップアップ(#noticeDlg、NOTICE={id:"fav-2611", until:"2026-12-09T23:59:59+09:00"}):ホームを ひらいて 0.7びょう あとに 出す。「とじる」は sessionStorage(この タブの あいだ 出さない)、「今後 表示しない」は store "notice:fav-2611"=hide。navigator.webdriver(テスト)の ときは 出さない。?notice=1 で いつでも 出せる。画像は assets/ui/how_fav1〜3.webp(scratchpad の probe/favslides.js で スマホ画面から つくった)。3まいを 3.5びょうごとに じどうで めくる・‹ ›・点・スワイプ。つぎの おしらせは NOTICE の id と until と 中身を かえれば よい。
  - (18:21)おしらせは「ご要望に合わせて！」コーナー(.nt-badge)。右上に キャラ(chara-idea、ときどき はねる)と ふきだし「つかってみてね！」。
- 11/26 よる(先生「やってみて」:ほかの サイトに あって ない もの。月ごとの おすすめは「いらない」):
  - puzzle/part3.js:pz.numMaze(数の めいろ。MAZE の seq:t10/t20/t30/s2/s5/s10。道は となりどうしで まがり角 3つ いじょう、まわりの 数は じゅんばんに 入らない 数だけ → 道は 1つ。答えの 線は 数の 下)、pz.bingoAdd/Sub/Mul(6問、答え 4つが 4×4 カードの 1れつに ならぶ。のこり 2つは ほかの マス、まわりは にた 数)、pz.balance(WT の 重さ表で じっさいに 近い じゅん。★1 おもい ほう、★2 おもい/かるい まぜ、★3 てんびん 2つから いちばん おもい もの)。puzzleStage s30-12〜14。特支 s22 かずの じゅんばん・おもさくらべ、s23 20までの かず・100までの かず・おもさくらべ、測定 重さ にも from で。
  - マス計算:hand(left=たての 数を 右に)、rec(タイム・点数 らん。[[nw]]で きれない)。
  - 木曜 18:43 の 定期タスク「算数プリント 毎週の アイデアさがし」(trig_01WQvc5Xogjc8Uqy4rU2DNjL):しらべて 報告だけ。ご要望フォーム(回答)が あれば 1週間ぶんを まとめる。
- 11/26 しんや:タブレット学習モード と オフライン
  - ホームの 上に「🖨️ プリントを つくる / 📝 タブレットで とく」(#modeSw、store "mode"、body[data-mode])。タブレットの ときは 単元の ボタンで openSolve() → body[data-view="solve"](#solve)。
  - makeSolveQs:いまの 設定で buildSheet(ドリル10問・ほかは5問)→ sheetHtml を #svWork に 出して、ol.items の li(なければ section)を 1問ずつに。.kbox .kv(文章題は「答え」行の .key-line)の 字を svTok で 数と ことばに わけ(「8じ30ぷん」→ ます・じ・ます・ぷん)、数だけを 数字ボタンで 入れる。式・分数・図の 答え(.key-fig)は「こたえを みる」→ じぶんで ○×(keyed で 答えを 見せる)。
  - まちがい:1回目は ×「もう1回」(まちがった ますだけ けす)、2回目は 正しい 答えを 赤で 出して「つぎへ」。さいごに 点数と ○×の ならび、「まちがえた もんだいを もう1回」「ちがう もんだいで もう1回」。キーボード(数字・Backspace・Enter)も OK。
  - オフライン:assets/pwa/sw.js(ネット優先・つながらない ときは キャッシュ)と manifest.webmanifest、icon-192/512 を build.py が docs へ コピー。https か localhost の ときだけ 登録。たしかめ:docs を http.server で 出して playwright の setOffline(true) で ひらける こと。
- 11/27 あさ(先生「ある・ないも 押したら ○」「線結びも 引っ張れる」「スクロール しない」):
  - svTargets(pr):答えの 図の 赤い ものが ぜんぶ ○(fill なしの circle)なら type "ring"、ぜんぶ 線で 両はしが 問題の dot なら type "line"(灰色の れいの 線は given)。sheet.sections と DOM の section(data-sec)を あわせて pr を とる。
  - ring:svg を おすと ○(もう いちど で けす)。正解=答えの ○ ぜんぶに ゆびの ○が あり、ほかに ない。line:点から 点へ ドラッグ(pointer、touch-action:none)。点を おすだけで その 線を けす。れいの 点は つかえない。
  - 1回目 まちがい:まちがった ○/線を あかく ゆらして けす。2回目:正しい 答えを あかい 点線で。
  - スクロール しない:solve は 100dvh・overflow hidden、ほかの 要素(help・footer)は かくす、touchmove を とめる。svFit は .sv-wrap の 高さ・はばに あわせて 拡大/縮小(上下 まんなか)。「こたえを みる」は 問題と 入れかえ。
  - 問題が つくれない ときは 10→5→3問 と へらす。たしかめ:scratchpad の probe/sweep.js(学年ごとに ぜんぶの ボタンで ひらいて、keypad/ring/line/self と スクロールを 数える)。
  - (07:06)「答えがない」:幼児・特支の 絵の プリントは 答えの 図が 答えページに しか ない(filled)→ q.afig(figureHtml(answer.figure))を 「こたえを みる」で 問題の 図と 入れかえ。答えの 図の 赤い 字が ぜんぶ 数なら type "num":図の 上に .sv-fslot(rect+text)を おいて 数字ボタンで 入れる。○の 当たりは 半径 9 いじょう。
- 11/27 あさ(先生「答えが 書いてない ところ ない?」):tools/test/answers.js を 追加(build/test.html で ぜんぶの 単元・小単元・種類・★1/★3 を つくり、答えが 1つも ない 問題/答えの 入らない 四角 を さがす。SEED=11 などで たね を かえられる)。2992 ケース × たね 4つ で 0 に した。
  - なおした:ansify で「□と○」の ような しるしの □ は 四角に しない(変わり方)/生成器が 書いた [[box]] は「を」「に」が つづいても 答えの 四角(g5.intDecShift の「□を10倍すると」)/g4.findParallel に answer.fills/g1.areaTiles は 図の 中に 四角が あるので OWN_ANSWER。
- 11/27 ゆうがた(先生「3けたの 筆算、まとめて出すと 大きさが かわる」):
  - 原因:3けたの たし算は くり上がりの マスで 5マス(53.5mm)、ひき算は 4マス(43mm)。3れつだと 1れつ 47mm しか なく、5マスは ちぢんで 字が 小さく なっていた。さらに ページごとに「下が あいたら 図を 大きく」が ちがう わりあいで かかっていた。
  - なおし:5マスの 筆算は 2れつ(cols: マス<=4 ? 3 : 2。g3 hissan()・小数の 筆算・14846/14898)。図を 大きくする のは unifyGrow(pages) で ページ ぜんぶ 同じ わりあい(下が 18% いじょう あいた ページ だけの ときに)。まとめて作る(runBatch)の あいだは growHold で 大きく しない。filledSheet の growHold は もとの 値に もどす。
- 11/27 よる(先生「ほかにも 同じ バグ ない?」):tools/test/figsize.js を 追加(まとめて 3まい 作って、おなじ data-gen+svg class の 図の「viewBox 1 あたりの px」を くらべる。8% いじょう ちがうと 出す)。さいしょ 146 件。
  - なおし:unifyFigs(pages)(paginate の さいご と runBatch の ぜんぶの ページで)。おなじ 問題の 図は いちばん 小さい 図に あわせて zoom を 下げる だけ(大きく しない)。はばが 入りきらない 図は zoom を 下げても そのまま ちぢまないので、はかりなおして 8回まで くりかえす。
  - 角・三角形・四角形・立体・面積の 形 など(FIG_SHAPE の 正規表現)は 1問ごとに 形が ちがうので、1マスの 大きさ では なく ページの zoom だけ そろえる(figsize.js も おなじ 正規表現で のぞく)。
  - runBatch の pdf/jpg は、ページを ぜんぶ 作って stage に ならべ、unifyFigs してから 1まいずつ capture(toCap)。print/view は fitPreview の あとで unifyFigs。
  - けっか:figsize 146 → 0、layout(1,3,4,5)・overlap(1〜5,22〜26)・generators・answers・firstopen すべて 0。
- 11/27 よる2(先生「ほか、バグ ありそうな ことは?」):あたらしく けんさ。
  - 番号(たね):tools/test/seed.js を 追加。おなじ 番号で 2かい 作ると ちがう 問題に なる ものが 14 あった。原因:render で「下が あいたので ふやした」数が ふつうの らん(5問 など)と おなじ ときは その らんを えらんで いたので、つぎの 作成で そこから また ふえて(4→5→6…)いた。なおし:countBase()(dataset.base が あれば それ)を currentSpec・まえの 数・お気に入り・履歴 で つかう。render では まえの「ふやした」らんを けして、ふえた ときは いつも「○問(ふやした)」らんを 足して えらぶ。→ 0。
  - いんさつの ページ数:scratchpad の probe/printcount.js(page.pdf の ページ数 と 画面の article 数)863 ケース ちがい 0。
  - 答えの ページ:probe/anskey.js。ページから はみ出す・答えどうし かさなる は 0。答えが 線や 四角より 長い もの(高校の 長い 答え、4年 漢数字、5年 帯分数の 答え)は 41 ケース あるが、読める(見た目だけ)。
  - スマホ(iPhone SE・Pixel 7・iPad mini):よこ スクロール なし、エラー なし。
- 11/27 よる3(先生「まとめて 出力の とき、次の ページも 1ページと 同じ レイアウトに」):runBatch で 1まいめの プリントの sig(ページごと・ブロックごとの「sec:問題数:れつ数」)を tpl に おぼえる。2まいめ からは seed を かえて(seedNext++)作りなおし、tpl と おなじ ものを えらぶ(40回まで・1まい 1.5びょう まで。2回に 1回は 1まいめの 問題数 tplCount で 下うめ なし)。いちばん にて いる ものを つかう。unit.per(すうじを かこう)は いままで どおり。
  - tools/test/batchsame.js:まえ 3年で 64 中 12 → ぜんぶの 学年 863 中 8(のこりは さいごの プリントが ページ数で きれる ものと、ページ数の 多い テスト)。
- 11/27 よる4:先生から「これからも イラストが ほしく なったら いらいして」。→ 絵が あった ほうが よい ところが 出たら、Claude から 先生に チャッピー用の いらい文(3×3 で 9こ、/home/claude/イラスト依頼リスト*.md と おなじ 形・共通の 文つき)を わたす。プリントの 絵は「白黒の 線画」、ボタン・UIの アイコンは「ロゴと おなじ 紺の線+クリーム+水色・黄色」の 文を つかう。
  - イラスト依頼リスト_タブレット.md の 9こが とどいた → assets/ui/ic_print・ic_tablet・ic_pdf・ic_maru・ic_retry・ic_look・ic_erase・ic_next・ic_medal.webp(160px・外は とうめい)。モードの ボタン、タブレットの 単元ボタン(::before)、くらしの PDF リンク、svFx(SV_FX:ok=はなまる・ng=くるっと・look=虫めがね(2回 まちがえた とき))、けす・こたえを みる・つぎへ ボタン(.sv-go .ic は 白い まるの 上)、さいごの 画面の メダル(.sv-medal)。
- 11/28 あさ(先生「大きな数の とき タブレットモードだと 丸の位置が 変・上の方しか 正解に ならない・答えが 出てたり」):
  - 原因:svType で 1つの 四角に 7けた までしか 入らなかった(4年 大きい数の しくみ など 9〜10けたの 答えは、上の 7けた だけ 入って かならず ×、2回で 答えが 出ていた)。→ 答えの けた数+3(すくなくとも 7)まで。
  - ○×の 絵(svFx)は 画面の まん中 → 問題の カード(#svStage)の まん中に(横長では 数字ボタンに かぶっていた)。
  - tools/test/tablet.js を 追加:ぜんぶの 単元で 正しい 答えを 入れて ○に なるか。13184 問 ぜんぶ ○(数字 7150・図の中の 四角 238・○を つける 225・せんで むすぶ 137・じぶんで ○× 5434)。まえの ばんでは 4年 大きい数で × が 出た。
- 11/28 ひる(先生の スクショ:小学部2段階「10までの かず」6/10 で、もう 赤い 線が ついている):
  - 原因:makeSolveQs が work の「article.sheet section.block」を ぜんぶ 問題に して いた。えの プリント(yoji・filled)は 答えの ページ(article.answers)が べつに 作られるので、5問 + 答え 5問 = 10問 に なり、6問めから 答えの 図が 出ていた。→「article.sheet:not(.answers)」。えの プリントは 10問 作る(ドリルと おなじ)。
  - tools/test/tablet.js に「問題が 出た とき 赤い もの・答えの 字が 見えて いないか(LEAK)」を 足した。
- 11/28 よる(先生「サイト ひらいた しゅんかん タブレットモードに なるから プリントの 方で」):appMode は store("mode") を つかわず、いつも print。URL に ?mode=tablet が あれば タブレット から。
- 11/30(先生「問題数を 多く したら 1まいに 入らない ことが ある。それは やめたい」):
  - しらべ:3年だけで 206 ケース(ドリル 20・30問で 2〜3まい、文章題 6問で 2まい など)。
  - なおし:filledSheet の さいしょで「1まいに 入る ぶん」に へらす(capOn)。めやすの まい数 = いちばん 少ない 問題数(spec.minCount、currentSpec で select の いちばん 小さい 数)で 作った ときの まい数(ふつう 1。ぜんぶの 小単元を まぜた 図の プリント などは 2の ことも ある)。2ぶんたんさくで 入る いちばん 多い 数に して、filledCount + capped。らんは「○問(1まいに 入る ぶん)」。「1ページの問題数」を えらんだ とき・すうじを かこう(unit.per)・テスト・きろく は そのまま。
  - autoFit(下が あいたら ふやす)が オフでも 1まいに 入る ように へらす。
  - scratchpad の probe/cnt1p.js:ぜんぶの 問題数で まい数を はかる。
  - 1まいに 入るか はかる ときは 本番と おなじ withAnswers で(答えつきの ときは 問題の ページも すこし かわる)、問題の ページだけ かぞえる。ふやす(下うめ)ほうも おなじ。
  - けんさ:cnt1p.js で ぜんぶの 学年 0 件。layout(1,3,5,23)・seed・batchsame・firstopen OK。layout 28 は まえの ばんでも「Target crashed」(メモリ。いままで どおり)。
- 12/02(先生の 手づくりプリントの しゃしん「おかねの しゅるい」:左に マジックテープ つきの わく、右に 1えん・500えん…):
  - t.moneyKind(src/generators/tokushi/part8b.js)。左は からの わく(お金の 絵は つかわない)、黒い ●、右に 赤い ● と「10えん」。左・右とも ばらばら。答えの ページは わくに 赤で 金がく+赤い 線(わくに はる じゅんばんの めやす)。
  - 小単元の えらべる設定:お金(c3 1・10・100/c6 こうか6/bill おさつ3/all 9)・わくの 中(なにも かかない/はる お金を 小さく かく(先生用))・かきかた(10えん/10円)。
  - 小学部2段階・小学部3段階「お金」、中学部1段階「お金と かいもの」の さいごの 小単元。★ごとの しゅるいは part1.js の from。
  - topic の 新しい しるし:paper(タブレットでは ボタンを かくす。makeSolveQs でも pr.paper を とばす)、onePage(問題数は 1問だけ)。
  - 同じ日(先生「四角に お金の イラスト」「出す お金を えらべるように」):わくの 中は ふつう お金の 絵(MONEY_IMG。こうかは 本物の 大きさ、おさつは 1/3。わくに 入らない ときは こうか どうし・おさつ どうし おなじ わりあいで ちぢめる)。guide: pic(絵)/none(から)/show(から+先生用の 小さい 字)。絵の ときは タブレットでも 出す(pr.paper は から の ときだけ)。名前は「おかねの しゅるい(せんで むすぶ)」。
  - 小単元の えらべる設定に「チェック」の 形を 足した(option の checks: [[値, 名前]…], note)。currentOpts では えらんだ 値を「,」で つなぐ(なしは "auto")。お気に入り・履歴・まとめ表示も 対応(optChecksGet/optChecksSet)。t.moneyKind の coins(2つ いじょう)が set より 先。
  - tools/test/tablet.js の LEAK は 赤い ●(circle.e)を 数えない(右の ● が 赤い ため)。
- 12/02 よる(先生「国語プリントの 宿題機能 まねしたい」+ 新しい キャラ):
  - キャラ:assets/chara の banzai/cheer/guide/idea/maru/think を メガネの ロボットに 入れかえ。hello(三角じょうぎ)・hwhold(プリントを かかえる)・hwput(入れる)・hwdone(そろった)を 足した。ロゴ(assets/ui/logo.webp)と アイコンは まだ まえの まま。
  - 宿題作り(国語プリントと おなじ):右はしの つまみ #hw-tab → #hw-start(題・まい数)→ プリント画面で #hw-bar の「＋ この プリントを 入れる」→ #hw-list(ならびかえ・はずす・題・まい数・答えを うしろに)→ 画面に 出す・印刷 / PDF。
    - ほぞん:store "hw" = {title, n, items:[hwSnap()]}。hwSnap = formSnap()+from+seed+ansStyle+trace+hints+furigana+excl+autoFit。出す ときは 1まいずつ hwApply → render() して ページを あつめ、さいごに もとの 設定に もどす(おなじ 番号なので おなじ 問題)。
    - 見出し:h1 を 宿題の 題に、もとの 単元名は .hd-sub の さいしょ(.hw-unit)。星の 中は 問題ページの 通し番号、答えは「答」。宿題の ページには data-hwp(この ときは「入れる」を つかえない)。
    - タブレットで とく・solve では かくす。印刷では かくす。スマホは 下に バー。
  - おしらせ(NOTICE)を「宿題作り」(hw-2612、12/22 まで)に かえた。見本の 画像は assets/ui/how_hw1〜3.webp(この アプリの 画面を とった もの)。
- 12/03 あさ(先生「宿題モード じゃなくて「まとめて宿題」に」):画面の 名前を ぜんぶ「宿題作り」→「まとめて宿題」(つまみ・バー・ダイアログ・やめる ボタン・おしらせ・あたらしく なったこと)。how_hw1〜3.webp も とりなおし。中の 名前(hw-…、store "hw")は そのまま。
- 12/03(先生「折れ線グラフの やつが めちゃくちゃ いいので、棒グラフも 同じように」):src/generators/g3BarGraph(4年 g4LineGraph と おなじ つくり)。
  - part1:題材 THEMES(14。order size=多い順+その他 / natural=曜日・月・組・学年)、barChart(たて・よこ、目もりの数・単位・項目の 出し入れ、表題らん、うすい たて線、2つの 系列+はんれい)、readBars(検算)、makeData(1目もりに のる 数。half で はんぱ)。
  - part2:問いの 部品 askOf/answerOf(value・offValue・per・max・min・diff・which・range・total・order・times・yWhat・xWhat・otherWhat)。生成器 bgRead・bgAxis・bgCompare・bgSide。
  - part3:bgDraw(表→ 目もりの数つき 方眼。ふつう から 多い順に ならべかえ)・bgDrawScale(表題・目もりの数・単位・項目も 書く)・bgScale(1目もりを えらぶ)・bgTwo(目もりの ちがう 2つの グラフ。ぼうの 長さだけ だと まちがえる 項目を かならず 入れる)・bgGroup(ならべた ぼう)・bgToTable(グラフ→表)。
  - g3-06 の topics は g3BarGraph/topics.json(13こ。正の字・組ごとの表・1つの表にまとめよう は もとの まま)。g3MergeTables/topics.json は けした。
  - ついでに なおした バグ:表+グラフ(multi)の 問題で、答えの ページの グラフが とても 小さく なっていた(key-fig の 大きさを 1つめの 図=表 に あわせていた)。4年の 折れ線グラフを かく も おなじ だった。fig-wrap ぜんたいに あわせる。
- 12/03 ごご(先生「ほかに 応用できる やつ ない?」→「お願い!」。じゅんばん:①2年 グラフとひょう+1年 えグラフ ②6年 データの調べ方 ③4・5年 変わり方 ④中2 箱ひげ図+5年 帯グラフ):
  - ① src/generators/g2MaruGraph(2年 g2-01):THEMES 9(fruit/play/animal/color/veg/car/book・ball=natural/weather)、maruChart(たて・よこ、values:null で からの マス、itemsShown:false で 点線の わく、labelColor、ながい 名前は マスを ひろげる 14〜20)、countMaru(検算)。生成器 mgRead・mgCompare・mgSide・mgDraw(ふつう=表→からの マス、むずかしい=多いじゅんに ならべて 名前も 書く。答えの 名前は 赤)・mgToTable・mgTwo(1組/2組・男の子/女の子)・mgPicCount(ばらばらの え → 表+○グラフ)。topics は g2MaruGraph/topics.json。
  - ① src/generators/g1PicGraph(1年 g1-06。小学部2・3段階の えグラフも ここを つかう):pgCount(えグラフ → かずを かく)・pgCompare(ちがい・あわせて・おなじ かず・○こより おおい)・pgSide(よこむきの えグラフ。sideGraph/countSide)。テンプレートの picGraph/qLines/icon/KINDS6 を つかう。
  - ついでに:g1.graphMake・g1.graphRead に いらない「こたえ」の わくが 出ていた(qLines の 四角は 正方形で ないので figBox が 見つけない)→ OWN_ANSWER に 足した(pg* も)。
  - ② src/generators/g6DataStudy(6年 g6-07。小学部3段階・中学部の「データの調べ方」も g6-07 から):dsTwoDot(1組・2組の ドットプロット。med/mean/mode/spread と くらべる medCmp/meanCmp/spreadCmp、over。params.chu で「範囲」)・dsFreqRead(度数分布表を 読む:classOf/top/over/under/pct/med/rank/between)・dsHistDraw(度数分布表 → からの 方眼に ヒストグラム。答えは 赤い 柱。答えの 図も 表+グラフの multi)・dsGraphPick(ぼう・折れ線・円・(帯)・ヒストグラムを えらぶ。場面は SITU)。テンプレートの THEMES5・bell・meanText・medianText・modeOf・dotPlotFigure・classAns・classRow を つかう。
  - 中1 c1-07 は chu1/part5.js に T("ヒストグラムをかく")・T("2つのデータをくらべる", params:{chu:true}) を 足した(topics.json では chu の 単元は おきかえられない)。
  - ③ src/generators/g4Change(4年 g4-11・5年 g5-16):chRule(表 → □が1ふえると○は/和・差・何倍は いつも/式/□が○のとき)・chGraph(表 → □と○の 点を うって 直線で つなぐ。ふつうは のばして 読む。むずかしいは グラフ → 表と 式。relGraph/readPts/graphFrame。mul は 1目もり=k)・chExprPick(場面 PICK に あう 式を ア〜 から。f=sum/diff/mul/lin/dec。まぎらわしい 式 decoy は □=1,2,3 で 1つに きまる ときだけ)。5年は topics.json の levels で lin・dec を 出す。
  - ④ 5年 g5-15:src/generators/g5BandGraph の g5.bandCalc(帯・円グラフで top/sum2/times/count/sum2Count/frac/whole/diffCount。whole が ある ときは 全体を 問題文に 書かない)。topics は g5PieRead/topics.json に 足した(g5-15 の topics.json は g5PieRead が もっている)。graph.draw の 答えに 図(表に 百分率+赤で 区切った グラフ)。svgBand/svgPie に color(答えの 赤)と pad(帯グラフの 下に 名前の ぶんの すきまを いつも とる。問題と 答えの 高さを そろえる)。
  - ④ 中2 c2-06:chu2/part4.js に c2.boxHist(ヒストグラム 3つ(histRow)と 箱ひげ図 ア〜ウを 対応。形は low/high/mid/wide)・c2.boxTruth(箱ひげ図から ○×△)。chu の 単元は 小単元を えらべないので、しらべる ときは scratchpad/probe/find.js(seed を かえて 文字で さがす)。
  - けんさ:overlap 5,8 の space 2 は まえの ばんでも 出る(いままで どおり)。
- 12/03 よる(先生が ワークブックの しゃしん 4まい「こんな プリントを いれて ほしい」:もしゃ・じゅんばんめいろ):src/generators/tokushi/part8c.js(形は ぜんぶ ここで つくった もの。本の 絵は つかわない)。
  - t.copyShape(おなじ かたちを かこう:2×2の わく、上が おてほん・下に かく。COPY の basic/normal/challenge に 形の 部品)・t.copyRow(左の おてほん+右に 3つ。3×3の 点を むすぶ 線)・t.seqRow(AB/ABC/AAB/ABB/ABCD の ならび。かく マス・うすい なぞり)・t.seqMaze(○●/○△□ の じゅんに となりへ。★★★は はしで つながった めいろ。道は 1つに きまる ものだけ(countWays)。○● は 道どうしが くっつくと ちかみちに なるので induced な 道)。
  - なぞり せん(guide):★は あり。小単元の えらべる 設定で かえられる。どれも 1まいに 1問(onePage。autoFillOn も onePage は ふやさない)、紙だけ(paper)、wide。
  - 入れた ところ:小学部1段階(C 図形)・小学部2段階(B 図形)に「おなじ かたちを かこう(もしゃ)」「かたちの じゅんばん・めいろ」、計算・パズル(puzzleStage)に「みる・うつす・じゅんばん」。
- 12/04(先生:木曜の アイデア報告から「がんばり表 いがいは いる」):src/generators/tokushi/part8d.js(単元への 入れ方も この ファイルの さいご。tokushiStages の units を さがして from に 足す/addAfter)。
  - t.dotCopy 点図形(4×4・5×5 の 点。みほん → 右の 点を むすぶ。ひとふでの 線、おなじ 辺は 2回 とおらない。★1 は はじめの 点に ◎)。設定:点の かず(3/4/5)・ななめの 線。
  - t.posCopy おなじ ところに ○(3×3〜5×5。答えは 赤い ○ → タブレットでも ○を つける 形で とける)。設定:マスの かず。
  - ものの かぞえかた:t.counterMatch(絵 ↔ ほん・ひき…を むすぶ)・t.counterPick(「3びき/3ぼん/3まい」に ○。1・3・6・8・10 の 音の かわりは CTR.say)・t.counterWrite(□に「3びき」、ヒント「(ひき)」)。設定:かぞえかた(チェック)。絵は assets/illust(pencil・fish・car・cookie・notebook・apple など)。小学部2段階(むすぶ・○)・3段階(ぜんぶ)の「ものの かぞえかた」。
  - t.calcCard きって つかう けいさんカード:1まいに 12まい。左半分=しき、右半分=こたえ(左右 はんてんの いち)。まん中で たてに おって はり、てんせんで きる。うらの すみに 小さく しき(先生の たしかめ用)。設定:けいさん(add10/sub10/addC/subC/kuku)・九九の だん・こたえの ブロック。小学部3段階の たしざん/ひきざん/くりあがり/くりさがり、中学部1段階 九九。
  - t.dentaku でんたくを つかおう:でんたくの 絵+しき(★3 は かいものの 文)、おす じゅんばんの □ と こたえ。答えの ページは がめんにも 赤で こたえ。中学部1段階「お金と かいもの」・2段階「かいもの」。
  - 点図形・おなじ ところ は 小学部1(○だけ)・2段階「おなじ かたちを かこう(もしゃ)」、3段階「てんずけい・おなじ ところ」、計算・パズル「みる・うつす・じゅんばん」にも。
  - けんさ:answers(21〜25,30)0・tablet 21〜25 ぜんぶ ○/LEAK なし・overlap 22〜25 sub problems 0(space は まえと おなじ)。subunits.js は まえの ばんでも Target crashed(メモリ)。
  - ご要望フォーム:先生が Googleフォームを 作った。回答の シートは「算数プリントご要望フォーム（回答）」(id 1-ZMSqLCcjkfGqnHK4nEBKQykTiepWcEG4WGfWO_20tE、シート「フォームの回答 1」)。木曜の 定期タスクで 読む。
- 12/05(先生「単元の 少ない ところ ない?」→ 5つ 提案 →「全部 やってほしい」。じゅんに ①2年 たし算とひき算+3年 暗算 ②2・3年 ひっ算・わり算 ③1年 かたちあそび・どちらがひろい ④中2 確率・中3 円・標本調査 ⑤くらしの数学 レストラン・給与明細):
  - ① src/generators/g2AddSub(g2-15):g2.tapeFill(テープ図の 四角に 数を 書く → 式と 答え。わからない 数は ？)・g2.exprPick(式を ア・イ(・ウ)から)・g2.relation(図から たし算1つ・ひき算2つ。らべるは ①② で わける)・g2.checkCalc(たしかめ算で ○か 正しい 答え)。src/generators/g3Mental(g3-07):mentalWay(十の位と 一の位に 分けて □)・mentalHundred(100/1000 から ひく、□＋b＝100)・mentalSmart(10の まとまり、99・98 を 100 と みる)・mentalWord。
  - 文に □ を 書くと 答えの 四角に なる(ansify)。「わからない数」は ？ に した。
  - ② src/generators/g2Hissan(g2-02・g2-03。特別支援4段階 s24-02/03 も):hsMushikui(虫くい算。□の 答えが 1つに きまる ものだけ solveCount)・hsMistake(くり上がり わすれ・大きい ほうから ひく まちがい)・hsCards(4まいの カードで いちばん 大きい/小さい 答え)。ひき算は sub() で op を かえた *Sub。ひっ算の 図は hissanDraw(draw で かく)。src/generators/g3DivMore(g3-03。s25-04 も):divFact(わる数の だんの 九九で □)・divZeroOne・divPic(おさらに 同じ数ずつ / q こずつ かこむ 図 → 式と 答え)。
  - ③ src/generators/g1Shape(g1-12・g1-15):solidCount(絵を 2だんに ならべて かたちごとに かぞえる)・solidGuess(ヒント HINTS で あ〜え。★★★は ヒント 2つ つなぎ・3もん(4もんは テストで はみ出た))・areaOverlap(かどを そろえて すっぽり かさねる)・areaGrid3(3つの ますの かたち)。topics の じゅんばんは もとの 小単元の 番号を かえない(特別支援が "g1-15:1" の ように 番号で よぶ)。小学部2段階に g1-12:3・g1-15:3 を 足した。
  - テストの はみ出し:overlap.js の free が マイナスの ページ。/home/claude/work/free.js(seed ごとの あき)で しらべた。
  - ④ 中2 c2-07:chu2/part4.js に c2.caseCount(場合の数 CASES:line/pick2/role2/coins/num2/sum/pick3/num3/food)・c2.probNot(1−p、少なくとも)。中3 c3-06:chu3/part3.js に c3.inscribed2(直径+円周角 / 二等辺三角形 OAB → ∠x・∠y)・c3.concyclic(円周角の定理の逆)。c3-08:chu3/part4.js に c3.sampleMean(標本平均 → 全体の 重さ)・c3.sampleGood(標本の 取り出し方 ア〜エ)。CHU_WORK に 考えるスペースを 足した。中学の 文は R() で ルビ。テストの「raw kanji」は RUBY に ことばを 足して なおす。
  - ⑤ くらしの数学:src/generators/tokushi/part5b.js に t.kMenu(メニュー表 → 代金・おつり)・t.kSetMenu(単品と セット、何円 安い、n人ぶん)・t.kWage(時給×時間、30分、1か月+交通費)・t.kLiving(手取り − 生活費、ちょきん、1年)。part8.js の「レストランへ行こう」「給与明細」に 足した。ふりがなは part2.js の DICT(Object.assign の ところ)に ことばを 足す。tools/test/kurashi.js で「ふりがなのない漢字」を たしかめる。
- 12/06(先生が とけいの ドリルの PDF を 見せて「こういう 教材も つくれる?」→「うん」):src/generators/g1Clock2。g1.clockPickTime(とけい + ア・イ・ウ。まちがいは じ±1・はりの 数字を そのまま ふんに など)・g1.clockPickClock(じかん + 4つの とけい。はりの 反対・みじかい はりが 数字に ぴったり など。clockAt で 角度から かく)・g1.clockTicks(大きな とけいの まわりの やじるし → □ふん/ぷん。onePage)。答えは 赤い まる(タブレットは ring)・赤い 数字(num)。g1-08 に 4・5ばん、g1-16 に 4・5・6ばん(テンプレートの 単元に 直接 足した。tk の えらびかた つき)。特別支援 s24-12 と 分野べつ(sokutei)の とけいにも 足した。「ながい はりだけ かく」は もともと g1.clockDraw(hand: minute)で できる。
- 12/07(先生「算数の あたらしく も 国語の あたらしく も 同じように」):CHANGES の さいきんの 行に g・unit・sub・kind(または tag・hw)を つけて、国語と おなじく 学年の タグと「つくる ›」が 出るように した。goChange に hw(まとめて宿題を ひらく)を 足した。.home-mascot .nw-text に line-height 1.5(国語と おなじ)。これからも CHANGES に 足す ときは かならず タグと リンクを つける(コメントに 書いた)。
- 12/07:版の 表示(ロゴの よこ・フッター・meta app-version)を 自動に。template は {{VERSION}}、build.py が「第N版(日づけ)」を 入れる。N = 更新した 日の 数(git の コミット日(日本時間)と CHANGES の 日づけ)、日づけ = その いちばん 新しい 日。手で かきかえなくて よい。
- 12/07(先生の 手づくりプリント「くらしの数学/電車に乗ろう」(西舞鶴→福知山 4ページ)を もとに →「実際の駅で。まずは舞鶴・綾部・福知山」):
  - src/generators/tokushi/part5c.js に くらしの数学「電車に乗ろう」(s28-12。part8.js で「友達との待ち合わせ」の うしろ。うしろの 単元の id が 1つずつ ずれた → CHANGES の レストランを s28-14 に)。
    - t.kTrainFare きっぷを買う(運賃表。★1 片道/★2 往復・何人・こども(半分、1の位は切り捨て)/★3 おつり・家族で往復)・t.kTrainTable 時刻表(★1 平日だけ/★2 平日・土休日の欄+行き先で えらぶ+特急に乗らない/★3 待つ時間)・t.kTrainBoard 発車案内(くろい 板。★1 のりば・種類/★2 乗る電車と のりば/★3 方面が まざった 板で 行き先も)・t.kTrainTransfer 乗りかえ(★1 いる・いらない に○、★2 乗りかえなしで 行ける 電車に○(答えの 図に 赤い ○=タブレットでも ○を つける)、★3 乗りかえで 待つ時間と 着く時刻)・t.kTrainArrive 列車の時刻(★1 着く時刻/★2 かかる時間/★3 ○時までに着く いちばん おそい 電車。とちゅうまでしか 行かない 電車の ひっかけ)・t.rTrain おでかけメモ(記録シート)。
    - 設定「出発する駅」(kurashiLib.TRAIN_OPT、key eki):西舞鶴(ふつう)・東舞鶴・綾部・福知山・4つの駅を まぜる(mix)・れんしゅう用の駅(kaku、架空)。
    - 駅と きっぷ代は 本物(MZ・MZ_FARE。2026年12月に 駅探で 1つずつ たしかめた 大人・片道)。走る時間は 本物に 近い(MZ の pos=東舞鶴から 何分)。時刻・のりばは れんしゅう用に 毎回 つくる(ダイヤ改正で かわるため)。運賃が かわったら MZ_FARE を なおす。
    - 図の 駅の名前は いつも 漢字+ふりがな(\u0001漢字\u0002かな\u0003 の 形。ひらがなに すると 図に 入らない)。tools/test/kurashi.js は この 形も ふりがなあり と みる。
    - ふりがな:part2.js の「電車に乗ろう」の DICT。
  - (同じ日 ごご、先生「足して欲しい!」)駅を ふやした:
    - 山陰線の 京都がわ(綾部から 山家・立木・安栖里・和知。MZ_K)。運賃表は 綾部から 下の だんに 左むきに かく(R.branch)。綾部・福知山から 出るときは「園部・京都方面」(K)の 時刻表・発車案内も(特急は この 駅には とまらない=reach -1)。西舞鶴・東舞鶴から は 運賃表だけ。
    - 京都丹後鉄道 宮舞線(ROUTES.ktr、西舞鶴→四所…宮津→天橋立。乗りかえ駅は 宮津、行き先は 宮津・網野・豊岡、特急なし)。運賃は 丹鉄の 運賃表(駅探の いまの 運賃と 同じ)。こどもは 10円 未満を 切り上げ(childUp。JR は 切り捨て)。
    - 設定の えらぶもの:西舞鶴・東舞鶴・綾部・福知山(JR)・西舞鶴(京都丹後鉄道)・ぜんぶまぜる・れんしゅう用。
    - K()(part2.js)は \u0001漢字\u0002かな\u0003 の 中を さわらない ように した(山家の 家、立木の 木 などが 辞書で こわれていた)。
  - (同じ日 ゆうがた、先生「たして!」)福知山から 出る 路線を 2つ ふやした(lineRoute() で 作る まっすぐな 路線。出発駅の 左右に 方面):
    - ROUTES.fukuS:山陰線(上川口〜和田山〜養父、G は 福知山線 G の しるし)と 福知山線(丹波竹田・市島)。運賃は 駅探で たしかめた。乗りかえ駅は 和田山(和田山ゆき → 豊岡ゆき)。
    - ROUTES.ktrf:京都丹後鉄道 宮福線(F)。とちゅうの 駅は おもな 駅だけ(牧・公庄・大江・大江山口内宮・喜多・宮村・宮津・天橋立)。運賃は 丹鉄の キロ帯(1〜3km 150円 … 34〜36km 800円)と 営業キロから。こどもは 切り上げ。
    - 長い 駅名は nmSize() で 字を 小さく。
