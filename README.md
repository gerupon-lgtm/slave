# 下僕の日常

発案者　黒台ゆかり　／　構成・開発　シクミラボ

初めての朝、猫がこちらを見て鳴いた。どうしたんだろう？

猫がどこで何をしているかを見て、下僕が「何をご所望か」を推理する育成ゲーム。家では見下ろし画面で移動し、お世話のときは大きく映った猫に直接触れる。何度も応えているうちに、こちらも猫も、相手の癖を覚えていく。

## 続きから作業する

2026年12月19日　要件定義 第0.9版、基本設計 0.2、本編の試作 v0.60.1。

[猫と暮らす日々を遊ぶ](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1)　／　[試し方と実装](prototype/)　／　[ねこぱんち道場 v0.10.0](https://gerupon-lgtm.github.io/sikumilab-tests/?v=0.10.0#neko-punch)

- [引き継ぎドキュメント](HANDOFF.md) で次に決めることと初回試作の流れを確認
- [要件定義書の原本](docs/要件定義書_下僕の日常.md) ／ [閲覧用PDF・全55ページ](docs/要件定義書_下僕の日常.pdf)
- [演出の見本と音源](references/README.md) ／ [もなかのゴロゴロ研究室](https://gerupon-lgtm.github.io/sikumilab-tests/purr-touch/)

## 本編 v0.60.1　中断完了と再開の間

保存を確認したら完了の見出しが一度だけ光ります。再開時は保存した場面と固定コメントを３秒間表示し、イベント、制限時間、押印と図鑑通知を待ちます。操作すればすぐ続けられます。通常プレイで図鑑の再生中にアプリを離れた場合は、再生を閉じ、元の暮らしの再開画面に戻ります。

## 本編 v0.60.0　画面に肉球スタンプ

お世話をすると部屋の空きスペースに肉球が付き、画面下の枚数表示に飛んでいきます。追加分は金色、０個査定では前足を引っ込めます。カード全体が自動で出るのは満了・昇格時だけです。手動で見るには肉球と枚数のボタンをタップ。「イベント確認」→「スタンプ・昇格」で通常、連続、ボーナス、０個、満了、昇格を試せます。

## 本編 v0.59.0　子猫の成長

お迎えした猫はゲーム内の７日目に若猫、30日目に成猫になります（試遊用の仮値）。既に７日目以降の子猫は次の朝から若猫として最低７日過ごします。留守時間では進みません。朝の挨拶と手帳で節目を伝え、図鑑には撮影時の段階を残します。部屋での頭身、歩き方、膝へのジャンプ、昼寝や遊びの頻度が変化し、子猫時代によくした遊びやふれあいも後の行動に影響します。

## 本編 v0.58.0　食事中のお世話

食事中も水替え、扉、箱、腰掛け、掃除、障子の補修、台所への移動ができます。声や物音への反応は性格や機嫌、食いしん坊かどうかで変わります。食事中に台所に入ると、その間は猫は部屋で過ごします。押印は台所や引っ越しから戻って再開します。手帳でお迎えした猫の成長段階を確認できます。

## 保存して中断

通常プレイ中に右下の「中断」または「設定」→「保存して中断」を押します。「保存して中断しました」と出たら、そのまま閉じて大丈夫です。同じアプリか同じサイト・ブラウザーで開き、タイトルの「つづきから」で再開します。中断画面で「遊びを再開する」こともできます。保存できなかった場合は画面を閉じずに記録を書き出してください。

食事中でも右下のトイレをタップして砂を掃除できます。猫は食事中のまま、下僕との距離や視線に応じて食べたり、待ったりします。掃除が先に終わった場合は、食べ終わってからトイレへ歩きます。

## 掃除後のひと息とスタンプの表示

掃除前に砂を嗅ぐのは、トイレのそばにいる猫だけです。砂をならすときれいになった状態を1.3秒見せ、0.85秒かけて部屋へ戻ります。猫が用を足して砂をかける間は、押印と図鑑通知を待ちます。お世話の記録は完了時に付きます。

カードはゆっくり現れて消えます。続けてお世話を達成したとき、通常の追加分はコメントと肉球の数でお知らせします。満タンや昇格のときはカードも表示します。

## 画面の自動消灯を防ぐ

「設定」の「画面を消灯しない」は初期値が「入」です。対応端末ではタイトル、デモ、プレイ中に画面を点灯したままにします。別のアプリに移ると解除し、戻ると再び有効にします。電池の消費が気になるときは「切」にしてください。省電力設定などで利用できないときは設定画面に表示します。

## ホーム画面からの更新とスマホ横向き表示

起動、画面への復帰、通信の回復時に新版を確認します。必要な素材がそろってから、タイトルか保存できた休憩画面で切り替えます。お迎えやプレイの途中では再読み込みしません。オフラインではインストール済みの版で遊べます。スマホ横向きではお迎えの絵と操作を左右に並べます。

## BGMの立ち上がり

お迎えや部屋の曲を先頭から再生するときは、最初の一音が聞こえるようにフェードインを10ミリ秒に短縮しました。ジングルの途中で子猫に会いに行くと、ジングル開始から3.2秒の拍でお迎えの曲に移ります。

子猫選びから名前入力、初回の遊び方まで、スチールパンの「きみと目が合った」が流れます。朝の演出に入ると曲が止まります。お迎えの曲は試聴時の基準から全体を1.5 dB下げました。

音源クレジット　Salamander Grand Piano © Alexander Holm（[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)）、Musyng Kite（[MIDI.js Soundfonts](https://github.com/gleitz/midi-js-soundfonts)、[CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)）、TimGM6mb。各音色を演奏用に調整し、ミックスしました。

[下僕の日常](https://cat-slave.sikumilab.com/) を開いて７秒待つと、床をタップして歩く、器にごはんを入れる、頭から背中をなでる様子が順に流れます。ボタンはそのまま押せます。記録やゲーム内の時刻は変わりません。端末が視差効果の低減を指定しているときは自動デモを休みます。

起動時にマリンバのジングルが一度だけ流れます。自動再生できないときはタイトルを最初にタップしたときに鳴ります。音またはBGMがオフなら鳴りません。デモやゲームからタイトルに戻ったときも鳴りません。

## 本編 v0.54.0　愛猫理解度と取扱説明書

クイズに正解すると、その子の愛猫理解度が１上がります。「手帳」→「取扱説明書」で、性格や好物など全７項目と８段階の称号を確認できます。不正解で減ることはありません。

正解後の10％で猫が歩み寄り、手におでこをすり寄せます。「イベント確認」→「うちの子クイズ」→[正解後の甘え・すりすり](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=quiz-cuddle)では、30問目の正解と甘えを必ず見られます。確認中の記録は本編に残りません。

## 本編 v0.53.0　〈猫の名前〉クイズに６種類を追加

「このあと何をする？」と合わせて全７種類。イベント確認の「うちの子クイズ」から個別に試せます。鳴き声は消音でも吹き出しで数えられます。昨日の問題は前日の記録から出来事を再現します。イベント確認ではお皿を割った見本を使います。

[隠れ場所](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=quiz-where) ／ [飛びつく物](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=quiz-jump) ／ [お願い](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=quiz-want) ／ [鳴く回数](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=quiz-meows) ／ [好物](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=quiz-taste) ／ [昨日の思い出](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=quiz-yesterday)

## 本編 v0.52.2　前足と手の動き

[障子](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=shoji-poke)の小穴と顔出し、雨粒、ふすま、畳の隙間、荷造りのテープ、左右の関所で、体を起こしたり伏せたりして前足を出します。扉では体格に合わせて近づき、後ろ足を床につけたまま取っ手に手を掛けます。[カーテン登り](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=curtain-climb)では下僕が猫のそばまで歩き、肘を曲げて下ろします。

## 本編 v0.52.1　ソファでの爪とぎ

[反応待ち](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=sofa-tease)と[クイズ](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=quiz-scratch)で、後ろ足を床に置いたまま振り返り、左右の前足を交互に引くように修正。爪の音と糸のほつれる位置も前足に合わせました。

## 本編 v0.52.0　〈猫の名前〉クイズ

部屋で手が空いたときに「もなかクイズ」のように飼い猫の名前で出題。住まいと時間帯に合う三択から、性格や食欲などで次の行動が決まります。回答後は「せいかいは……！」に続いて猫が動きます。正解しても爪とぎは止められません。正解特典は v0.54.0 で追加しました。

イベント確認の「うちの子クイズ」で、[三択](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=quiz-play)、[ソファの爪とぎ](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=quiz-scratch)、[ごはんの催促](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=quiz-food)、[カーテンに隠れる](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=quiz-hide)を試せます。

## 本編 v0.51.0　バウンドキャッチボール

食事前か食べ終わったあとに「なでる」→「ボール遊び」。速さを選び、ボールを投げたら、返球が左の輪に入った瞬間に画面かボタンをタップ。PCはスペースキーも使えます。３点先取で、「手帳」→「スタンプ」に道場と別の勝数が残ります。

イベント確認から[通常対戦](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=ball-play)、[時間差](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=ball-delay)、[見送り](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=ball-skip)、[捕球の審議](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=ball-review)など９場面を試せます。通常対戦の審議は捕球成功ごとに0.5％、１試合１回まで。「異議あり！」による追加失点はありません。

## 本編 v0.50.1　住まいの表記と審議の頻度

最初の住まいは台所を扉で仕切るため、表記を1Kに統一。通常対戦の審議は回避成功ごとに8％から0.5％へ変更しました。イベント確認の「２対２・猫による審議」では必ず起こります。

## 本編 v0.50.0　猫による審議と異議あり

イベント確認の「ねこぱんち道場」で「２対２・審議なし」と「２対２・猫による審議」を比較できます。導入時は回避成功時に8％、１試合１回まで。判定を５秒待つか「見送る」で猫の一本。「異議あり！」で反対の前足をなめます。追加の罰点はありません。

## 本編 v0.49.1　ねこぱんち道場の先行入力

「Fight!」で長押しを受け付けます。回避やお手つきの直後から次のパーを押しておけます。判定後のゲージを残り秒数に変更。青緑の「受付済み」でそのまま待つと次の一本に入り、開始前に離すと取り消せます。３本目が決まると受付を終了します。

## 本編 v0.49.0　猫から挑まれるねこぱんち道場

関所・追いかけっこ・延長戦・猫キックから「勝負を受ける」で道場へ。イベント確認の「ねこぱんち道場」で４通りを個別に試せます。遊び方の４枚目にも入り方を追加し、道場の対戦曲だけ立ち上がりを約0.01秒に短縮しました。

## 本編 v0.48.1　遊びの再開と台所の片付け

「つづきから」の上に場所と状況を表示。遊び方の最後とスキップにも戻り先が出ます。台所で小麦粉をしまったら、ひと言のあとに調理完了の案内が出ます。片付けが済んだら黄色い「部屋に戻る」を押してください。

## 本編 v0.48.0　引っ越しと６つの住まい

部屋の「住まい」から物件を内見し、荷造り・キャリー・新居での捜索へ。転勤は断ることもできます。「今の家を歩く」で部屋を移動できます。

## 本編 v0.47.0　扉の向こうからのおねだりと部屋のいたずら

イベント確認の「部屋・窓辺」で扉を開け、猫が廊下に出たら閉めてみてください。障子やソファに爪を掛ける前に、声をかけたり、遊びに誘ったりできます。和室の障子は猫が離れてからタップで補修。窓辺、カーテン、敷物のしぐさも個別に確認できます。「広い家・引っ越し体験」は転居前の記録を変えない個別試遊です。

## 本編 v0.46.0　床材ごとのしぐさと扉のおねだり

イベント確認の「部屋・窓辺」から[フローリングでスライディング](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=floor-slide)、[畳で爪とぎ](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=tatami-scratch)、[扉を開けてほしい](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=door-ask)を個別に試せます。1Kでは助走から滑って毛づくろい。庭の見える和室では畳を嗅いで爪を研ぎ、「こら！」で一瞬こちらを見てから再開します。和室は住まいの比較からも試せます。扉の前で鳴いて取っ手に前足をかけたら、右上の扉をタップ。開けたあとは通ったり、引き返したりします。

## 本編 v0.45.1　猫の移動と掃除の画面切り替え

「イベント確認」の「膝の上で眠る」で立ち上がると、猫が膝から跳び降りてから歩き出せます。「傷だけを発見」では猫がソファの陰から歩いて出ます。「逃げる先へ回り込む」では、猫が元の位置から走り、下僕がその先へ回り込みます。

ホットケーキが焼けたら猫が調理台に近づきます。袋をしまうと、その位置から床へ降ります。床拭きや落とし物の回収後も、その場から移動します。

砂ならし後は1.3秒ほど仕上がりを見せてから、0.85秒かけて部屋に戻ります。猫が砂をかけ終えて床に砂が残ったら、部屋の右下の「掃除機」かトイレをタップ。ヘッドで砂を吸います。「持ち方」→「直接」なら砂を指でなぞれます。

## 本編 v0.45.0　庭の見える和室

「個別に検証」→「成長と住まいを見比べる」で住まいと成長段階を選択。「タイトルで見る」でロゴを重ね、「この部屋で遊ぶ」で試遊します。「設定」→「検証を終了して戻る」で元の暮らしへ。家具や扉の位置は共通です。実際の引っ越しや費用は発生しません。

## 本編 v0.44.0　成長段階の見比べ

「個別に検証」から子猫・若猫・成猫の大きさを見比べ、その姿で部屋を歩けます。通常の記録は変更しません。

## 本編 v0.43.0　下僕の髪型

命名時に下僕の性別を選ぶと、子猫の隣に髪型が表示されます。部屋を歩くときとベッドに腰を下ろしたときにも反映します。未指定と旧版は従来の姿です。

## 本編 v0.42.0　保存してタイトルへ戻る

「設定」→「保存してタイトルへ戻る」で迎えた子を確認し、「つづきから」で再開できます。保存が失敗したときは画面を閉じずに「今の記録を書き出す」を選んでください。個別検証では「検証を終了して戻る」で元の暮らしに戻ります。

[発案者向け試遊依頼文](docs/playtest.md) は公開確認後に使う下書きです。

## 本編 v0.41.0　子猫との出会いと、今の家のタイトル

初回は空いた毛布のある部屋から「子猫に会いにいく」へ。靴ひもの茶トラ、毛糸のサバトラ、棚の下の黒白から選び、名前を決めて「この子を迎える」。下僕の性別は未指定でも進めます。選び直しても入力は残ります。

再起動すると同じ家に迎えた子が現れます。旧版の記録でも「つづきから」で再開できます。「記録を残して、出会いから試す」は保存しない体験用です。「遊び方」→「検証を終了」で元のタイトルに戻ります。最初の住まいは1Kです。

## 本編 v0.40.0　掃除機を避ける３つの反応を見比べる

イベント確認の「トイレ・掃除」で、[歩いて避ける](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=avoid-walk)、[ぴょんと跳んで避ける](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=avoid-jump)、[じっと見つめてから避ける](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=avoid-watch) を選べます。掃除機は自動で近づきます。「もう一度」で同じ反応を、「次へ」で隣の項目を試せます。

## 本編 v0.39.0　掃除道具を避ける猫

部屋と台所のモップ、掃除機をゆっくり近づけると、猫は歩いてよけます。ときどき道具をじっと見てから動きます。急に近づけると、ぴょんと跳びます。壁際では内側に着地し、続けて動かしてもジャンプを連発しません。

洗った猫が小麦粉に向かう途中で粉を拭いても、台所で最後の足跡を拭いても、猫が突然小麦粉の場所に戻らないようにしました。歩いている途中ならその位置から、端まで来ていたら歩いて折り返します。

## 本編 v0.38.1　ふたの音と白い足跡

大運動会の救出結果に応じた表情を見せたあと、猫スリラーに続くときだけ、ふたが床に当たる瞬間に下僕が目を見開きます。小麦粉の足跡は台所でも部屋でも、肉球の指先が猫の進んだ方向を向きます。

## 本編 v0.38.0　猫を見ながら押印

部屋でスタンプカードが出るときは、猫と吹き出しの位置を避けます。空きが少ないときや、猫が動いてカードに近づいたときは、横長の小さなカードに切り替わります。昇格の称号も猫から離れた側に表示します。押印中の短いセリフや物音は、コメント欄に余裕があれば、お世話の結果と一緒に読めます。

## 本編 v0.37.1　台所の入口と救出操作

棚を窓と入口の間へ移し、お皿と花瓶の位置、もなかの足元、タップ範囲を合わせました。通常プレイで操作しなければ、救出の手は出ません。落下中のお皿をタップするとキャッチし、割れてから0.4秒以内に落下地点か「皿を受ける」をタップすると空振りします。空振りはお皿１枚につき１回です。

## 本編 v0.37.0　大運動会のあとで

台所では落ちるお皿をタップして受け止め、花瓶と小麦粉は倒れる前に片付けます。救出中は手だけが伸びます。最終周でもなかが床に着地したら、下僕の表情に注目してください。

[被害ゼロ](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=kitchen-intact)なら安堵の笑顔、[一部破損](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=kitchen-partial)なら呆然、[全滅](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=kitchen-lost)なら膝から崩れ落ちます。各リンクの「確認を始める」で救出から猫スリラーまでを自動再生します。通常の[大運動会](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=night)は自分で操作できます。

本編ではどの結果でも設定した確率で猫スリラーを抽選します。発生時はふたが床に当たってから1.4秒後に曲が始まります。後から落ちるふたは救出結果に含めません。

## 本編 v0.36.1　窓辺のふた

ふたは調理前から窓の下の棚に置き、猫が走って揺れたときも棚に接するようにしました。落ちないときはそのまま棚に残ります。猫スリラーでは同じ位置から落下し、拾った後は棚にも床にも表示しません。

## 本編 v0.36.0　ホットケーキから大運動会へ

部屋の台所に入り「ホットケーキを焼く」かフライパンをタップします。生地を流し、泡が出たら裏返し、火を消してフライパンを片付けます。バターをのせた皿を運び終えてから、猫が動き始めます。本編の深夜の抽選条件は従来どおりです。

[夜中の大運動会](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=night)の「ホットケーキを焼くところから」では、焼き終えると必ず1周します。「確認を始める」なら号砲から試せます。

操作ボタンの文字を上下左右中央に配置。通常のダブルタップと「いもむしごろごろ」で遠くから2回触れたときの接近を別々に試験します。

## 本編 v0.35.1　大運動会の着地

号砲から演奏までは約0.2秒を採用。台所の床から棚に飛び乗り、ふたが落ちない場合は着地した場所から片付け開始位置まで移動します。追加公演では棚に戻ります。

## 本編 v0.35.0　大運動会の号砲と専用曲

[夜中の大運動会を確認](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=night)で、曲をランダム・A・B、号砲から演奏までをほぼ同時・約0.2秒後・約0.4秒後から選べます。確認画面の指定は本編の設定に影響しません。

本編では開始ごとにA案 v4①とB案 v12を等確率で選択。号砲は効果音で最初の1回のみ。通常は約0.2秒後に演奏が始まり、設定で変更できます。1周は中盤を省略、2周は全曲、3周は中盤を反復。猫スリラーではふたの落下で演奏を止め、落下音と反応の後に専用曲に切り替えます。

## 本編 v0.34.7　猫は液体

[腕から抜ける](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=slipOut)で腰から先にすり抜け、前足、胸、あごの順に床へ。体を低く伸ばして去ります。以前の図鑑の記録も、再生時に最後の動きまで補います。

## 本編 v0.34.6　腕からすり抜ける音

[腕から抜ける](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=slipOut)で「もなかは えきたいになった！」の表示と同時に、低く滑り落ちる効果音Ｃが一度だけ鳴ります。抱く前に逃げたときは従来の４歩の足音Ａです。

## 本編 v0.34.5　いもむしごろごろの距離判定

[いもむしごろごろ](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=worm-roll)で遠くの猫をタップすると、下僕が猫のそばまで歩きます。肩からおなかまでが46以内（部屋の幅は360）のときに、仰向けのおなかをタップすると手をつかまれます。

## 本編 v0.34.4　抱っこの逃走音

[抱く前に逃げる](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=duck)で「もなかは にげだした！」の表示に合わせ、４歩の足音（Ａ）を一度だけ鳴らします。名前は選んだ猫に合わせて変わります。

## 本編 v0.34.3　猫吸い入門編の大きさ

下僕の顔に合わせて猫の縦横を従来の64％にし、鼻先と左右の肉球のタップ位置を合わせました。図鑑でも同じ比率で再生します。

## 本編 v0.34.2　猫吸い入門編の頭と耳の動き

耳と額は頭と一緒に動き、目を閉じるときは目元だけを切り替えます。鼻先を嗅ぎ返すときと、顔をそらすときの動きも緩やかにしました。

## 本編 v0.34.1　猫吸い入門編の前足の動き

左右の前足で動きを反転し、猫パンチは振りかぶってから鼻に触れ、顔を追わずに胸元に戻します。肉球は手首から離し、前足を引くときに隠れます。

## 本編 v0.34.0　匂いの図鑑と猫スリラーの選曲

猫吸い入門編の８反応を図鑑に追加し、全57種類に。初めて嗅いだ部位・左右・柄・反応を再生します。「鼻に爪、ちくっ」と「鼻にガブッ！」は別々です。左右とも肘を脇に残して前足を持ち上げ、鼻先に爪が当たります。バリバリボウルの[肉球でお断り](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=nap-push)は寝ている前足を上げて押し返します。

猫スリラーが発生したときに[メイン曲「Smooth Steps」](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=thriller-step)を90％、[従来のレア曲](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=thriller-classic)を10％で選びます。更新時は「おまかせ」から始まり、「設定」→「猫スリラーの曲」で各曲に固定できます。図鑑では初回の曲を再生します。選曲記録のない旧データは Smooth Steps です。改訂版は96 BPM。ミュートベースの合間に短いワウを入れ、オーケストラヒットは冒頭と最後の２回。最後の１拍は音を休ませてから締めます。効果音と身震いの0.32秒後から鳴り始めます。

### 猫吸い入門編

[匂いをかぐ](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=scent) ／ [鼻に爪](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=scent-claw) ／ [鼻先にガブッ](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=scent-chomp)

起きている猫の「なでる」→「匂いをかぐ」で左右の肉球か鼻先をタップ。猫吸いの権利が０回でも試せて、残り回数は減りません。どの反応でも下僕の幸福度が１上がります。

初回の肉球は爪25％、押し返す25％、引っ込める20％、堪能30％。鼻先は噛む70％、嗅ぎ返す20％、そっぽを向く10％。前回のタップからゲーム内の動作時間で10秒未満なら、続けて嗅ぐごとに猫パンチの確率が20ポイントずつ上がります（最大80％）。パンチが出なければ初回と同じ比率で反応を選びます。

### いもむしごろごろ・運動会の片づけ・道具の持ち方

[いもむしごろごろ](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=worm-roll) ／ [おなかは罠](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=worm-trap) ／ [猫じゃらしの持ち方](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=toy-grip)

部屋でくつろいでいる猫が、横向きから仰向けになり、反対側へころんと寝返ります。肩に続いて腰が回り、約７秒かけて頭の方へ少しずつ進みます。膝の上で眠る「ヘソ天」とは別に図鑑に記録します。仰向けのときにおなかを触ると、前足で手をつかんだところで接写に切り替わります。後ろ足でケリケリ、最後にガブッ。手を引いたら部屋に戻ります。「おなかは罠」として別に記録します。

[落とし物の回収](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=shards) ／ [前足を拭く](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=wipe) ／ [シャワーブラシ](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=bath) ／ [掃除機](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=vacuum) ／ [モップ](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=floor) ／ [スコップ](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=scoop)

床の物を１つずつタップして拾います。割れた皿は破片ごと、花は１輪ずつです。残りの数を表示し、「目印」で残っている物に黄色い丸を付けます。途中で部屋を離れても拾った物は戻りません。粉と足跡は「床を拭く」で拭きます。前足にタオルを当てると約1.55秒かけて拭き、手を引いてから台所に戻ります。

掃除機、モップ、スコップ、ぞうきん、タオル、シャワーブラシ、猫じゃらしの「持ち方」を選べます。自動ではタッチ縦画面は下から、横画面は左右の外側から、マウス・ペンでは道具ごとの標準位置から操作します。上下左右を指定したり「直接」で触れた場所を掃除したりできます。設定は縦・横・マウスとペンの３通りで端末に記憶します。

## 本編 v0.28.3　運動会の猫スリラー

粉をかぶった猫は、驚いて立ち上がっても額・胸・背中・前足・しっぽに粉が残ります。図鑑では初回の記録に残っている粉を再現します。３場面とも小刻みに歩いて画面外に消え、専用曲が終わってから約0.4秒待ち、同じ側の端から四つ足で戻ってきます。運動会ではそのまま足跡を付け始める位置まで歩き、昼寝ではラグの上で立ち止まります。じゃらしでは歩いて戻った猫が静止してから部屋の表示に戻ります。

[昼寝](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=thriller-nap) ／ [じゃらし](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=thriller-toy) ／ [運動会](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=thriller-race) の「確認を始める」で、抽選を待たずに試せます。柄は茶トラ・サバトラ・黒白・白から選べます。検証中は通常の記録を変更しません。

「設定と保存」→「猫スリラーの出現率」で、次の３条件を個別に１％刻みで設定できます。初期値は各５％。変更はこの端末に自動保存されます。０％はオフ、１〜99％ではゲーム内で各条件１日１回の抽選、出現後はその日お休み。100％は回数制限を受けず、条件を満たすたびに出ます。スタンプ演出待ちの間は抽選しません。

- ボウルで眠って3.7秒以上たった猫を部屋でタップする。指を離したときに抽選し、当たるとそのまま部屋で驚きます。イベント確認の「猫スリラー・昼寝」はタップ直後から始まります。
- 羽を取り逃がして着地した猫が次に跳ぶ前に、素早く振った羽が顔に触れる。
- 台所の大運動会で最終周の猫が床に着地する。猫が揺らしたふたが遅れて猫の手前に落ちる。

運動会ではふたが床に着くまで通常曲を続けます。昼寝とじゃらしは接触が合図。昼寝とじゃらしでは約0.32秒後、台所ではふたの音から1.4秒後に専用曲が始まります。手帳の「あるある図鑑」には初回の柄と場面を１件だけ記録します。音とBGMをオンにすると再生のたびに曲が流れます。図鑑から書き出す動画は従来どおり無音です。旧版の図鑑完成報酬は維持し、二重加算しません。

## 本編 v0.26.1　柄を持ってトイレ掃除

[スコップを試す](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=scoop) で黄色い柄を動かし、赤い先端で固まった砂をすくいます。３か所すくったらそのまま左右にならします。途中で指を離して持ち直したり、砂を直接タップしたりできます。

## 本編 v0.26.0　もなかの査定

[無償の愛と異議あり](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=love) ／ [気まぐれで５個おまけ](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=lucky) ／ [２枚目で昇格](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=promotion)

１枚20マス。Lv.2〜5へは各１枚、Lv.6〜8へは各２枚、Lv.9へは３枚。新しく始めた場合は合計13枚、260個。端数は持ち越し、旧版の称号は維持します。１日合計の上限はありません。同じ用事はゲーム内の１日につき１回です。

通常の査定は基本どおり65％、＋１個20％、＋２個８％、＋５個２％、０個５％。０個でもお世話の達成と猫吸いの権利は残ります。０個が累計10回で特別称号「無償の愛」。０個のうち20％はカードの査定記録から１回だけ「異議あり！」を選べます。10％で１個もらえます。再審査の救済は１日１個まで。いずれも試作用の配分です。

## 本編 v0.25.2　眠ったままのふれあい

ボウルでの猫吸いでは、下僕が斜めから身をかがめ、首元と背中の境目に鼻を寄せます。肉球で押し返す動きと猫パンチも鼻先の位置に合わせています。

寝姿のしっぽは後ろ足に沿って小さく丸め、前足が見える長さに調整。抗議するときも長さを保ったまま、しっぽを振り下ろします。

[寝ている猫に触れる](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=nap-touch) でボウルの猫をタップし、指を滑らせてなでます。ゴロゴロ、薄目、へそ天のほか、しつこくすると甘噛みしたり黙って出ていったりします。

猫吸いは「顔を寄せる」で１回使います。寝続ける、耳だけ動かす、[しっぽで二度抗議する](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=nap-tail)、肉球で押す、起きてパンチする、の５通り。普段の昼寝とトイレ後の昼寝で共通です。

## 本編 v0.24.0　気まぐれに使うバリバリボウル

部屋で次の行動を決めるとき、鳥や遊びの誘いなどを優先し、空きがあれば20％でボウルへ。通常は爪とぎだけ50％、爪とぎから寝落ち25％、直接昼寝25％。眠いときは順に25％、25％、50％。ボウルから離れたら60秒間は自発的に戻らない。トイレ後の抽選は別に行う。

[気まぐれに爪とぎ](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=idle-claws) ／ [爪とぎから寝落ち](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=idle-curl) ／ [まっすぐ昼寝](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=idle-nap)

## トイレの後のバリバリボウル

ラグ左側に丸い段ボールの爪とぎを置いた。トイレの砂かき後に行き先を一度だけ決める。猛ダッシュのみ35％、ボウル直行30％、猛ダッシュからボウルへ20％、毛づくろい15％。ボウルでは交互に爪をとぎ、40％でそのまま眠る。お世話のスタンプは掃除時だけ。

[直行](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=bowl-direct) ／ [猛ダッシュから爪とぎ](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=bowl-dash) ／ [爪をといで寝落ち](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=bowl-nap) ／ [毛づくろい](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=after-tray-groom)

## 掃除したばかりのトイレ

砂を少し掘って向きを変え、前足をそろえて静止。腰を落とすか、お尻を少し上げるかは半々です。虹色のモザイクが見えたら、振り返ってにおいを確認。掃除前と同じトイレの設定（初期値20％）と反応後の待ち時間を使います。砂を飛ばすかどうかは姿勢と別に決まり、盛大にかくときは見上げた後に10回、３粒ずつ床へ飛ばします。静かに埋めるときは床に砂が落ちません。姿勢と砂かきの確認項目では最後の猛ダッシュも再生する。

[腰を落として盛大に](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=tray-low) ／ [腰を落として静かに](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=tray-clean) ／ [お尻を上げて盛大に](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=tray-dash) ／ [お尻を上げて静かに](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=tray-high) ／ [自分のにおいでフレーメン](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=tray-sniff)

## 柄を変えて同じしぐさを確認する

[イベント確認](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#events)の「柄」で、茶トラ・サバトラ・黒白・白猫を選んでから場面を開く。詳細画面でも選べる。検証を終了すると元の暮らしに戻る。通常プレイの猫や既存の図鑑は変わらない。

[黒白の毛づくろい](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1&coat=tuxedo#event=flehmen-groom) ／ [サバトラの爪とぎ](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1&coat=silver#event=caught) ／ [白猫のスタンプカード](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1&coat=snow#event=card)

### 毛づくろいの途中で、ぴたっ

前足をぺろぺろ。ぴたっと止まって、しばらくそのまま。顔が大きく映るころには、丸い目のまま口をぽかんと開けて、さらに約２秒半そのまま。指、ごはん、トイレでは顔を拡大せず、そのままの大きさで反応を見られます。下の４件は「確認を始める」で必ず再生できます。通しの記録は変わりません。

| フレーメン反応を試す | 通常の初期値 |
| --- | --- |
| [毛づくろい](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=flehmen-groom) | 5％ |
| [差し出した指をすんすん](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=flehmen-finger) | 10％ |
| [完食した猫のそばでごはんを追加](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=flehmen-food) | 15％ |
| [汚れたトイレを掃除する前](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=flehmen-tray) | 20％ |

「設定」→「フレーメン反応の出現率」で場面ごとに変更できます。0％はオフ、100％は条件を満たすたびに出ます。1〜99％の場面は、反応が出た後のプレイ時間60秒間、抽選を休みます。図鑑の「フレーメン反応」には最初に見た場面が残ります。

### ごはんを足す

[まだ残っている器](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=top-up)でも、[完食したあと](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=seconds)でも、器をタップして「器に足す」。食事中に離れたときは「器のそばへ」で戻ると「ごはん追加」が出ます。何度でも足せます。盛り上がりは３段階まで。追加分は翌朝まで残り、食事の結果やスタンプは変わりません。

### スタンプカードと固定コメント

[２個押して繰り越し](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=rollover)では、もなかが最後のマスに寄って前足でポン。次のカードの最初のマスにも押します。固定コメントは「空き箱を置いた」と昇格のひと言が出たとき、背景と上下の線が金色に光ります。同じ文のまま２個目を押すときは光りません。

### 夜中の大運動会

[大運動会・追加公演](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=encore)は、最初の皿を守り、花瓶と小麦粉が落ちた２周目から。木べら、お玉と順に落ちていきます。２枚目の皿が割れると、破片が手前まで飛び散ります。「もう一度」で、受け止めた場合と見比べられます。

終演後は落ちたものを１つずつタップ。小麦粉と肉球の跡は「床を拭く」で拭き取ります。途中で部屋に戻っても台所はそのままです。

### 猫じゃらしとソファの爪とぎ

[おしりフリフリ](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=toy-wiggle)では、前足を踏ん張って頭を下げ、左右の後ろ足に交互に体重を移します。最初は２往復。もう一度飛びつくときや、部屋で自分で羽を弾いたときは１往復です。

[爪とぎを目撃](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=caught)では、下僕が横に立ち、猫は左右の前足を交互に引きながらお尻を振ります。[傷だけを発見](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=clue)では、左上のソファの布に残った３本の爪痕を拡大します。図鑑の結末はそれぞれ「現行犯」と「疑わしきは罰せず」です。

[しっぽが見えてる](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=tail)では、ソファの下から胴の一部と顔がのぞきます。近づくと横っ跳び。[捜索BGMの試聴](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=search)は部屋で曲を聴くための項目です。猫が隠れるところから試すには「しっぽが見えてる」を選んでください。

[へそ天](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=belly)は寝返りであごが胸側を向きます。[指に鼻ちょん](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=nose)と猫吸いは、顔と胴の絵が重ならないようにしました。[白い前足](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=paw)と[お風呂あがり](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=dryer)では、青い袖を動かすと手が画面の外側を向き、タオルが猫の側に来ます。これまでどおり、白いところや水滴を直接なぞっても拭けます。

抱っこでは左右の手のひらが猫の方を向きます。[抱く前に逃げる](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=duck)では手が届く前に猫が逃げ、[腕から抜ける](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=slipOut)では持ち上げたあとに両手が開きます。[身を預ける](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=cuddle)と見比べてください。

膝乗りでは両手を膝に置き、部屋で猫に触れるときは猫の方を向いて片手を伸ばします。[逃げる先へ回り込む](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=around)では「もなかは逃げた！」のあとにひと呼吸。下僕が行く手をふさぐと「しかし、まわりこまれてしまった！」。名前は飼っている猫に合わせて変わります。

### 猫のしぐさと後片づけ

小麦粉を踏み直した猫が部屋に戻ると、歩いたところにも白い肉球の跡が残ります。足跡を押して掃除を始め、柄を指で動かして、先端を汚れに通してください。掃除機も柄を持ちます。落ちた皿の破片や花は「片づける」まで残ります。

[扉を閉めた直後](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=powder-door) ／ [部屋に続く足跡](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=room-prints) ／ [運動会のあと](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=shards) ／ [風が苦手な猫](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=dryer)

砂をかいて、斜め上を見てから、もうひと掘り。膝の上では丸くなる寝姿と、寝返りを打って肉球を見せる姿を見比べられます。遊びを切り上げた下僕の前に猫が横っ跳びで回り込み、じゃらしを取りに行くことも。

[こぼさずに猛ダッシュ](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=tray-clean) ／ [砂がこぼれる場合](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=tray-dash) ／ [掃除機](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=vacuum) ／ [膝乗り](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=lap) ／ [へそ天](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=belly) ／ [延長戦・横っ跳び](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=again)

固定コメント欄は新しい文が出たときに一度だけ、背景・文字・上下の線が約0.68秒間光ります。台詞の合間の空欄、朝夕やごはんを出す演出、メニュー表示中、端末で動きを減らしているときは光りません。スタンプカードは台紙を透かさず、図鑑登録と称号の背景は半透明にしています。


横置きは左に部屋、右に操作を配置。床を短く押すとそこまで歩き、長押ししてから指を滑らせると離すまで歩きます。赤い鍋を押すと台所へ。料理のあとは、袋に注目。

お世話の一言は下のコメント欄に表示。初めてのお世話と満タンでは猫がカードを押します。昇格のときはカードが消えてから新しい称号が出ます。下の欄には下僕のひと言を残します。手帳では好きなだけ眺められます。

[いつものひと遊び](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=quiet-stamp) ／ [満タンから昇格](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=promotion) ／ [２個の繰り越し](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=rollover) ／ [図鑑の連続登録](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=again)

[袋がずれる](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=flour) ／ [前足だけ白い](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=paw) ／ [洗って乾かす](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=bath) ／ [洗ったばかりなのに](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=white-again) ／ [夜中の大運動会](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=night) ／ [追加公演](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=encore)

[横置きや通知を静止画で比べる](https://gerupon-lgtm.github.io/sikumilab-tests/tests/cat-days-layout.html?v=0.60.1)　画面サイズと場面を選択。下に16サイズの測定結果が出ます。

## 本編 v0.17.0・単体版 v0.10.0　ねこぱんち道場の開始音声

[ねこぱんち道場から本編への引き継ぎ](docs/neko-punch-handoff.md)

本番と再戦で試聴版Bを採用。「レディーーー」のあと約0.18秒空けて「Fight!」。曲の長さ、入力開始のタイミング、単体版のデモ中の効果音は従来どおり。

## 本編 v0.16.1　日別・種類別の日記

「手帳」を開くと、日ごとの件数と直近の記録が読めます。見出しを押すと開閉できます。「日別」では遊びだけを日ごとに追えます。「種類別」では昨日の出来事だけに絞ることもできます。日付はゲーム内の「何日目」です。

[30日分の日記を試す](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=diary)。「確認を始める」を押すと150件の見本が開きます。「閉じる」→「終了」で元に戻ります。普段の記録には加わりません。

イベント確認は14分類・81件。

## 本編 v0.15.0　あるある図鑑の登録通知

初めて見たしぐさや結末が「あるある図鑑」に増えると、画面上部に肉球の本、見出し、集めた数と全種類が出ます。「手帳」→「あるある図鑑」で残りの数を確認でき、初めて見たときの様子を再生できます。

[連続登録を試す](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#event=again)。「確認を始める」を押してそのまま待つと、「延長戦」「横っ跳び」が順に出ます。普段の記録は変わりません。

## 本編 v0.14.2　イベント確認と画面配置

[イベント確認を開く](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.60.1#events)。タイトルの「個別に検証」またはプレイ中の「設定」からも開ける。18分類・121件。名前を押した場面から動かせる。やり直し、検索結果の次の場面、一覧への復帰と終了に対応。撮影する映像に確認用の操作ボタンは入らない。コメントの行数や称号の長さが変わっても、部屋と操作欄の位置を保つ。

## 本編 v0.13.1　スタンプ係、もなか

あと１個で「一人前の下僕」。ごはんを出すと猫が最後のマスに肉球を押す。２日目を振り返ったら３日目の朝へ。水替え、トイレ掃除、膝で眠る猫、ソファの陰の物音、足首の関所、ねこぱんち道場を同じ家で試せる。「撮影」から一枚を残すこともできる。

「個別に検証」→「あと１個・ごはん」で、通常の保存を変えずに昇格を試せる。[試し方と未確認の項目](prototype/README.md) も参照。

## 本編 v0.12.1　開けてほしかっただけ

扉を開けても、通るとは限らない。通販の箱は中身を出して少し離れてみる。なでる接写で抱っこと猫吸いを試せる。肉球のカードで昇格を、手帳の「あるある図鑑」で初めてのしぐさを振り返る。設定の「個別に検証」から、追加した12通りを保存なしで試せる。

## 第0.9版　基本設計へ

「疑わしきは罰せず」までを付録Ｈに収録。[基本設計サマリ](基本設計サマリ.md) と [実装順・試験の対応](docs/tasks.md) を参照。

## 第0.8版　家の時計とクエストの続き

夜のお風呂を翌朝に開けば、昨夜のシャンプーの続きから。乾かして家に戻ると、窓の外はもう明るい。長く留守にしても、また同じ猫に会える。

付録Ｇ（41〜49頁）に、時計の進み方、中断と再開、膝乗り、広い家を移動するときの擬音、[操作画面５点の比較](references/mockups/ui-overview.png)と確認手順を収録。速度や効果音は検討中。

## 第0.7版　見下ろしと接写の画面案

トイレの前に散らばった砂を下僕が踏む。新居で猫が隠れたら、箱の陰の耳としっぽを探す。要件定義書の付録Ｅ（33〜38頁）に遊びの流れ、付録Ｆ（39〜40頁）に４枚のモックを収録。車移動は通院と転居の長さを確認してから採否を決める。

| トイレの後 | 新居の捜索 | 鼻チョン | 車窓を眺める子 |
|---|---|---|---|
| ![猫砂](references/mockups/01-litter.png) | ![捜索](references/mockups/02-new-home.png) | ![鼻チョン](references/mockups/03-nose.png) | ![車窓](references/mockups/04-drive.png) |

[４枚の画面案を個別に開く](references/README.md)　／　いずれも本編実装前のイメージ。

## 第0.6版で加わった遊び

食事中に下僕が背を向けると食べ始める。振り返るとピタッ。そっと離れると今度は呼びに来る。距離と視線の好みを猫ごとに持たせ、接し方で変わるようにする。初回には猫じゃらしも加えた。

用事のないときも猫と遊べる。指先に鼻が触れる瞬間の振動、なでるのをやめた後の催促、抱っこからの脱出、ガチ噛みからのケリケリ、称号で変わる下僕の心の声などは要件定義書の付録Ｄ（25〜32頁）にまとめた。いずれも本編では未実装。

## 昇格シーンの比較動画

[６案を同時に見る・7.8秒](references/archive/下僕の日常_昇格6案_同時に比較.mp4)　／　[ＡからＦまで順番に見る・46.8秒](references/archive/下僕の日常_昇格6案_順番に比較.mp4)

| 案 | 絵柄 | 順番に見る場合の開始位置 |
|---|---|---|
| **Ａ** | **ファミコン風・採用** | 0秒 |
| Ｂ | スーファミ風 | 7.8秒 |
| Ｃ | 手描き風 | 15.6秒 |
| Ｄ | PS1風 | 23.4秒 |
| Ｅ | PS2風 | 31.2秒 |
| Ｆ | 弾幕駆動風 | 39秒 |

<img src="references/stills/styles.png" width="450" alt="全６案の同じ場面を並べた一覧">

## 採用した見本

[狙ってから飛びつく動き v2](references/video/下僕の日常_おしりフリフリ_v2.mp4)　／　[ファミコン風Ａの昇格シーン](references/video/下僕の日常_称号昇格_ファミコン風A.mp4)　／　[昇格音 C7-B](references/audio/下僕の日常_称号昇格_C7B.wav)

![後ろと斜め前から見た、狙う、ためる、飛びつく動作](references/stills/pounce.png)

## 企画当時の資料

[構想たたき台](docs/archive/構想たたき台_下僕の日常.md) ／ [同PDF](docs/archive/構想たたき台_下僕の日常.pdf) ／ [発案者向けゲーム構想・５ページ](docs/archive/下僕の日常_発案者向けゲーム構想.pdf)

当時の仮称や検討案も残している。正式名称と現在の判断は要件定義書を優先する。リポジトリ名の slave は slave of cat に由来する。

