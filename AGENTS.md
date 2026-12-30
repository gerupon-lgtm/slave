# 下僕の日常　実装の入口

要件定義書 第0.9版の０章と３章を読み、docs/tasks.md から対象の画面・データ・試験を引く。初回は猫を直接操作せず、食事４分岐と猫じゃらしを下僕の視点で試す。合意済みの検証項目を独断で外さない。

- 【想定】静的なPWA、TypeScript、Canvas 2Dと通常のHTML操作部、IndexedDB。サーバーやアカウントは不要。試作は prototype 内で python3 build.py、node test.cjs、node smoke.cjs、node daily-test.cjs、node music-test.cjs、node camera-test.cjs、node stamp-test.cjs、node finance-test.cjs、node work-test.cjs、node living-test.cjs、node goods-storage-test.cjs、node watch-test.cjs、node calendar-test.cjs、node diary-test.cjs、node delivery-test.cjs、node social-test.cjs、node offer-test.cjs、node fan-test.cjs、node privacy-test.cjs、node nyasa-test.cjs、node fire-test.cjs、node economy-test.cjs、node clinic-test.cjs、node economy-checks-test.cjs。家計の統合は本編ルートで node tools/check-phone.cjs、node tools/check-work.cjs、node tools/check-diary.cjs、node tools/check-household.cjs、node tools/check-calendar.cjs、node tools/check-economy.cjs、node tools/check-clinic.cjs と node tools/check-save.cjs。単体HTMLを同時出力できる。要件PDFの再生成は python tools/render_requirements.py 。
- 版は major.minor.patch。本編の試作 は build.py で版を管理。配布用のREADMEと検証室の入口も同じ版にそろえる。機能追加で中央、修正で末尾を上げ、下位は０。単一の版定義から画面、静的URL、Service Workerとキャッシュ名をそろえ、配布前に差を検出する。検証版と通常版は別領域とする。
- 日時・タイムゾーンは要件15.1を優先。実時刻はUTC、実日付境界は端末の現地、地域はIANA名、不明時はAsia/Tokyo。CIはTZ=Asia/TokyoとUTCで日付切替を再現。基本設計0.7は付録Ｎ・Ｏ・Ｐ・Ｑと docs/api-design.md を参照。ゲーム暦で暮らしと収支を進め、端末の日付は手帳に使う。日付だけで旧精算を走らせない。
- 前提の根拠は要件０章・10章・付録Ｇ。本人の操作なしに外部送信しない。復元失敗で暮らしを消さない。留守で猫と別れない。検証版のクエスト選択を通常版に出さない。
- 検証用PWAの振動例は特定の端末の観察。道場の単体版と本編は記録を分ける。どちらも本編の実機合格とは扱わない。試験結果と設計案を分けて残す。
- v0.119.0 の手帳とスマホは [作業表](docs/tasks.md) を参照。ビルド後に `node tools/check-phone-return.cjs`、`node tools/check-connections.cjs`、`node tools/check-guide-spec.cjs`、`node tools/check-album-sns.cjs` を実行する。
- v0.118.0 の営業部は [作業表 D71～85](docs/tasks.md) を参照。15本の仕事と勤務の接続は prototype 内で `node sales-test.cjs`、`node sales-games-test.cjs`、クレーム対応の15種と３段階は `node call-test.cjs`、査定と転勤は `node career-test.cjs`、`node branch-test.cjs`。ビルド後に本編ルートで `node tools/check-sales.cjs`。実機では出社と在宅の両方で、１画面の操作、猫の飛び入り、音、中断・再開、終業後の暮らしを確認する。
- v0.131.0 の休日と受信は要件付録Ｑ・基本設計0.7の39～49頁・D86～96を参照。「prototype」で `python3 build.py`、`node holiday-test.cjs`、`node daily-test.cjs`、`node bulletins-test.cjs`。本編ルートで `node tools/check-holiday-play.cjs`、`node tools/check-jigsaw.cjs`、`node tools/check-inbox.cjs`。着信だけで勤務の私用時間を増やさず、未読の集約でベルの用件を失わない。詳細は docs/api-design.md。

## 変更禁止事項（根拠つき）

営業部は付録Ｐに従い、任せた依頼と担当して０点になった依頼を混ぜない。全件委任の査定を誤るため。復元で査定や賞与を再適用せず、勤務実績・有休の日数と昇進延期の回復を分ける。特進した役職は辞令と着任の記録で保つ。勤続日数だけで復元すると降格してしまうため。

## テストサイトへの反映

依頼者の希望により、実装・修正後は保留や範囲の指定がない限り、テスト、コミット、本編の `main` へのプッシュ、テストサイトへの反映、公開後の動作確認まで続けて行う。相談・調査のみの場合は公開しない。[検証室の公開手順](HANDOFF.md#検証室の公開手順)に従う。

1. 本編 `gerupon-lgtm/slave` の対象版をビルド・テストし、検証室 `gerupon-lgtm/sikumilab-tests` の `cat-days/` と入口の版をそろえる。
2. 検証室の開発用 `main` を更新し、**公開元の `gh-pages`** も検証済みの同じコミットまで早送りする。強制プッシュは使わない。リモートの両ブランチの先頭を照合する。
3. 本編のルートで `node tools/check-pages.cjs` を実行する（初回は `npm ci --prefix tools`、ブラウザーの準備は [HANDOFF.md](HANDOFF.md#公開urlで動作を確認する) を参照）。公開URLで入口、配信HTMLとビルドの一致、ゲーム開始、Service Worker、キャッシュ、オフライン再読み込みを確認する。確認が済むまで公開完了と報告しない。未確認の項目と理由は明記する。
4. 公開後は毎回、引数なしの `node tools/check-pages.cjs` で GitHub Pages と独自ドメイン `https://cat-slave.sikumilab.com/` を両方検査する。`--local` は公開前専用。独自ドメインでは他のテストページを配信していないことも確かめる。両方の結果を個別に報告し、片方でも失敗・未確認なら公開確認完了としない。
