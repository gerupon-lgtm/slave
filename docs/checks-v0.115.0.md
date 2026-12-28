# 下僕の日常　営業部の試し方　v0.115.1

[いつもの暮らしから始める](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.115.1)と、出社・在宅勤務の日に営業部から依頼が届きます。スマホの「仕事」から「始業まで進める」を選べます。依頼のある日は「終業まで進む」を押すと、何の仕事が残っているか分かります。そのまま依頼の時間まで進められます。

[出社の朝７時](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.115.1&morning=office) ／ [在宅勤務の朝７時](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.115.1&morning=home)

朝７時の試遊は検証版だけの一時記録です。再読み込みすると朝からやり直せます。初日は必ず１件依頼が届きます。出社のカメラは２台で、URLの末尾に `&camera=one` で１台、`&camera=none` で写真だけにできます。

1. スマホ → 仕事 → 始業まで進める。勤務中は右下に「終業まで進む」があります。
2. 「終業まで進む」→「依頼の時間まで進める」。開始前に左上で戻り、左下の同じ依頼をもう一度開きます。
3. 「仕事を始める」→ 結果 →「仕事に戻る」。在宅で猫が現れたときは時計も止まり、そのまま続きを遊べます。

以下は**個別に試す入口**です。リンク先で「確認を始める」を押してください。試遊中の査定・転勤・所持金は普段の暮らしに反映されません。通常プレイの中断・再開は上の入口でお試しください。

## まずは３件

| 場面 | 試すこと |
| --- | --- |
| [商談・価格交渉](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.115.1#event=job-sales) | 「ほかの店舗でも配りますか？」から２店舗分を見積もる。標準単価・原価・利益を確認。別の回では1,000枚のまま赤字で契約して比べる。 |
| [間違い探し](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.115.1#event=job-proof) | 原稿と校正刷りを見比べ、気になる場所に赤丸をつけて提出。校了印と、次の原稿を選んでも貢献点が重複しないことを確認。 |
| [出荷前の検品](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.115.1#event=job-inspect) | 見本と違う箱だけタップ。在宅の試遊では猫が来たときに時計が止まり、答えが変わらずに再開するか確認。 |

## ほかの12件

| 場面 | 試すこと |
| --- | --- |
| [クレーム対応](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.115.1#event=job-call) | 相手の要望を聞き、返事を３回選ぶ。 |
| [業務改善](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.115.1#event=job-flow) | 一番遅い工程を探し、応援２人を割り振る。 |
| [納品ルート](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.115.1#event=job-route) | ３店を回る順番を選ぶ。短い経路が複数あればどれでも成功。 |
| [ぴったり発注](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.115.1#event=job-order) | ３つの箱で注文数に合わせる。 |
| [電話メモ](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.115.1#event=job-memo) | 店名、品物、枚数を覚えてメモに移す。 |
| [版ずれ直し](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.115.1#event=job-ink) | ２枚の印刷の色を重ねる。 |
| [日程調整](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.115.1#event=job-meet) | ３人の空き時間を探し、結果で開始・終了時刻を確認。 |
| [仕入れ比べ](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.115.1#event=job-cost) | 送料を含む総額で仕入れ先を選ぶ。 |
| [荷台パズル](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.115.1#event=job-load) | 荷物を載せる。置き直しによる減点はない。 |
| [カタログ撮影](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.115.1#event=job-photo) | ロゴと反射を見て撮影し、使う１枚を選ぶ。 |
| [展示会の実演](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.115.1#event=job-demo) | ３つの道具を実演する。 |
| [プレゼン](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.115.1#event=job-pitch) | 合図の言葉を聞いて資料を送る。 |

## 査定と転勤

| 場面 | 試すこと |
| --- | --- |
| [全件お任せの予告](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.115.1#event=job-warning) | 今期４件目。１件でも自分で担当すれば全件委任の減点はない。 |
| [営業部の業績](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.115.1#event=job-review) | 「前回までの査定」から各期の点数と賞与の増減を確認。 |
| [昇進の遅れを取り戻す](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.115.1#event=job-recovery) | 勤務実績23日。私用による延期が１日、今期３点。あと２点を取って査定まで保てば１日回復。 |
| [業績不振での打診](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.115.1#event=job-poor) | ２期連続Ｄ。猫ヶ岳の庭付き二階建ては家賃１コイン。断っても追加減点なし。 |
| [地方営業所の応援](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.115.1#event=job-support) | ２期連続Ａ。役職を変えずに応援に行く条件を確認。 |
| [二階級特進の打診](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.115.1#event=job-lead) | ２期連続Ｓ。主任のまま行くか、課長として引き受けるかを選ぶ。内見と承諾の後に辞令が出て、着任時に特進する。 |
| [責任者の初仕事](https://gerupon-lgtm.github.io/sikumilab-tests/cat-days/?v=0.115.1#event=job-manager) | 後輩から見積もりの相談を受ける。スマホの「仕事」で任期と報告日の自由時間を確認。 |

## 通常の暮らしで確かめること

- １件の持ち時間は「ゆっくり」でも最長120秒。中断画面で速さを変えても、すでに使った時間は変わりません。結果を読んでいる時間や猫の飛び入りは勤務時間に足しません。
- 10勤務日ごとの査定はＳが８点以上、Ａが５～７点、Ｂが０～４点、Ｃが−３～−１点、Ｄが−４点以下です。４件以上をすべて任せた期だけ合計が−４点になります。Ｓ・Ａで回復するのは私用による延期だけです。
- 賞与は20勤務日ごとに基本給２日分と２期分の査定差額を合わせます。１期につきＳは＋３、Ａは＋２、Ｄは−２コインです。
- 立て直しの責任者を引き受けると、20勤務日のあいだ週４件。週の２・５勤務予定日は自動報告で自由時間が１時間短くなります。任期が終わると役職と日給を保って通常勤務に戻ります。
