# ねこぱんち道場から『下僕の日常』本編への引き継ぎ

2026年12月17日　対象は本編 v0.17.0、単体版 v0.10.0。要件 F-064、実装区分 D11、試験 T78。

**本編の道場には試聴版Bを組み込み済み。** 同じ合成音声で「レディーーー」と伸ばし、約0.18秒空けて「Fight!」。対戦曲「一撃必敗」の長さ、既存の「Fight!」の位置、長押しを受け付ける時点はそのまま。

[本編を開く](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.17.0) ・ [単体版を選ぶ](https://gerupon-lgtm.github.io/sikumilab-tests/?v=0.10.0#neko-punch) ・ [採用した試聴版BのMP3](../references/audio/neko-punch-ready-B.mp3)

## 試合開始の声を確認する

1. 本編のタイトルで「個別に検証」→「ねこぱんち道場」欄の「３本勝負」を選ぶ。普段の暮らしの記録には書き込まれない。
2. 音全体・BGM・効果音を入れた状態で、画面の「〈猫の名前〉と遊ぶ」を押す。約３秒間は触れずに、２つの声と曲の位置を試聴版Bと比べる。
3. ３本先取後、結果表示が終わってから「もう一回」を押す。前の音が残らず、曲頭から声が一度ずつ入ればよい。

「イベント確認」の「すぐに対戦」は手を出せるところから始まる。開始音声を聴くには上の「３本勝負」を使う。通常プレイでは猫をダブルタップして接写に入り、指を引き、食事や猫の反応が落ち着いているときに「ねこぱんち」を選ぶ。

## 採用したタイミングと音源

試聴版Bは比較用の約3.06秒の音源。ゲームでは下表の各ファイルを同じ再生時計に合わせて鳴らす。曲に声を含めると周回時にも開始音声が重なるため、声は開始と再戦のときだけ予約する。

| 素材 | 再生位置と扱い |
| --- | --- |
| [一撃必敗](../prototype/src/music/dojo.mp3) | 156 BPM。冒頭のループ用余白0.2秒を飛ばした位置を0秒とする。最初の拍は約0.045秒。音量係数0.42 |
| [Ready](../prototype/src/music/ready.mp3) | 44,389サンプル目、約1.007秒でファイル再生。声は約1.07〜2.23秒。音量係数0.46 |
| [Fight](../prototype/src/music/fight.mp3) | 103,754サンプル目、約2.353秒でファイル再生。声は約2.41〜2.85秒。音量係数0.46 |
| [下僕の勝ち](../prototype/src/music/win.mp3)・[下僕の負け](../prototype/src/music/lose.mp3) | 下僕から見た勝敗。勝ちは悲しいファンファーレと猫の不機嫌な反応、負けは前向きなジングル |

位置は44.1 kHz換算。各音源の先頭にも短い余白がある。実際の声の間は約0.184秒。試聴版だけ全体を3 dB持ち上げ、最後を短くフェードしている。本編は通常音量のまま曲を続ける。

音声は Flite の rms を使用。再生成する場合は単体版の [Ready用スクリプト](https://github.com/gerupon-lgtm/sikumilab-tests/blob/main/tools/dojo-ready.py) と [Fight・勝敗用スクリプト](https://github.com/gerupon-lgtm/sikumilab-tests/blob/main/tools/dojo-results.py) を使う。音を差し替える際は両方の配置先をそろえる。

## 本編と単体版で異なる動作

| 項目 | 『下僕の日常』本編 | 単体版 |
| --- | --- | --- |
| 開始前 | 接写から入り、選んだ猫と対戦する。自動デモなし | ５秒待つと効果音だけのデモ。BGM・開始音声・勝敗音声は鳴らさない |
| 猫の名前と記録 | 今の暮らしの名前・日記・試合を使う | 同じブラウザの本編から名前だけを読む。取得できなければ「もなか」。戦績は別に保存し、デモの結果は記録しない |
| 10秒間、手を出さない | 勝敗なしで猫が立ち去り、部屋へ戻る | 勝敗なしで効果音だけのデモへ戻る |
| 猫が２本取って飽きる | 途中で立ち去ることがある。部屋でまた誘われる「延長戦」につながる | この分岐は本編で扱う |

## 判定と記録

- 冒頭２小節は手を出せない。入力待ちに入るたびに10秒を計り、長押しを始めたらその待ち時間の判定を終える。試合全体に10秒の制限はない。
- 長押しでパー。飛び出す前に離すとお手つきで猫に一本。飛び出してから着地するまでに離すと下僕に一本。フェイントで離すと早い。
- かわすと猫が不機嫌になる。３本目の判定から結果表示終了までは再戦を受け付けない。下僕が負けたときは猫の満足度と下僕の幸福度が上がる。本編の幸福度は猫の勝利数から計算するため、表示時に再加算しない。
- 本編の試合中の状態は `s.match`、決着は `s.diary.catWins` と `s.diary.myWins`、不機嫌さは `s.diary.sulks` に記録する。単体版の戦績を本編に合算しない。

## 変更箇所と回帰確認

| 作業 | 本編の参照先 |
| --- | --- |
| 試合進行、入力、勝敗、10秒待機 | [match.js](../prototype/src/match.js) ・ [match-art.js](../prototype/src/match-art.js) |
| 開始音声の予約、再戦、一本ごとの効果音 | [match-ui.js](../prototype/src/match-ui.js) の `scheduleIntroCalls`、`matchCues`、`startHand` ・ [match-effects.js](../prototype/src/match-effects.js) |
| 曲の開始位置、消音、停止 | [music.js](../prototype/src/music.js) ・ [scene-music.js](../prototype/src/scene-music.js) ・ [ui.js](../prototype/src/ui.js) ・ [events.js](../prototype/src/events.js) |
| 版番号とオフライン保存 | [build.py](../prototype/build.py) ・ [sw.js](../prototype/src/sw.js) |
| 仕様と単体版 | [要件定義書](要件定義書_下僕の日常.md) の F-064・S24・T78 ・ [単体版の説明](https://github.com/gerupon-lgtm/sikumilab-tests/blob/main/neko-punch/README.md) |

本編のリポジトリ直下から以下を実行する。配布時は生成した `prototype/dist/` の内容を検証室の `cat-days/` に反映する。単体版の配布先は検証室の `neko-punch/`。音源の追加時は両方のキャッシュ対象、画面の版番号、入口のURLを確認する。

```bash
cd prototype
python3 build.py
node music-test.cjs
node daily-test.cjs
node test.cjs
node smoke.cjs
node camera-test.cjs
```

**確認済み**　本編の自動試験は日本時間とUTCで実行。両版の冒頭の音源と再生位置を試聴版Bと照合し、単体版で消音、一時停止、再開、読み込み遅延、デモ、本編でBGMと効果音の個別設定を確認した。検証室では `node tests/music.cjs` と `node tests/neko-punch.cjs` で再確認できる。

**実機での確認事項**　スマホのスピーカーで「レディー」の語尾と「Fight!」の頭が分かれて聞こえるか、初回読み込みや再戦でも声が重ならないかを確認する。曲の読み込み待ちは最大約1.2秒。遅れて届いた声は次の合図にかぶせない。
