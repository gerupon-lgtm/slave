# 下僕の日常　実装の入口

要件定義書 第0.9版の０章と３章を読み、docs/tasks.md から対象の画面・データ・試験を引く。初回は猫を直接操作せず、食事４分岐と猫じゃらしを下僕の視点で試す。合意済みの検証項目を独断で外さない。

- 【想定】静的なPWA、TypeScript、Canvas 2Dと通常のHTML操作部、IndexedDB。サーバーやアカウントは不要。試作は prototype 内で python3 build.py、node test.cjs、node smoke.cjs、node daily-test.cjs、node music-test.cjs、node camera-test.cjs。単体HTMLを同時出力できる。要件PDFの再生成は python tools/render_requirements.py 。
- 版は major.minor.patch。本編の試作 v0.19.2 は build.py で版を管理。配布用のREADMEと検証室の入口も同じ版にそろえる。機能追加で中央、修正で末尾を上げ、下位は０。単一の版定義から画面、静的URL、Service Workerとキャッシュ名をそろえ、配布前に差を検出する。検証版と通常版は別領域とする。
- 日時・タイムゾーンは要件15.1を優先。実時刻はUTC、実日付境界は端末の現地、地域はIANA名、不明時はAsia/Tokyo。CIはTZ=Asia/TokyoとUTCで日付切替を再現。ゲーム内の日付とは分離。
- 前提の根拠は要件０章・10章・付録Ｇ。本人の操作なしに外部送信しない。復元失敗で暮らしを消さない。留守で猫と別れない。検証版のクエスト選択を通常版に出さない。
- 検証用PWAの振動例は特定の端末の観察。道場の単体版と本編は記録を分ける。どちらも本編の実機合格とは扱わない。試験結果と設計案を分けて残す。
