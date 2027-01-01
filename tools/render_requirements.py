"""要件定義書と基本設計書（--design）のPDF生成。Python 3.10+、PyMuPDF、fonttools、Noto Sans CJK JP。"""
from pathlib import Path
from functools import lru_cache
from io import BytesIO
from fontTools.ttLib import TTFont
from fontTools.subset import Subsetter, Options
import pymupdf as pdf
import re, os, sys

src = Path(__file__).resolve().parents[1] / 'docs/要件定義書_下僕の日常.md'
md = src.read_text(encoding='utf-8')
pages = md.strip().split('\n---\n')
version, date = re.search(r'^\| ([0-9.]+)(?: 追記)? \| ([0-9-]+) \|', md, re.M).groups()
names = '目次 目的と範囲 最初の一話 翌日と再開 初回の機能 遊びの広がり 原案の11場面 個性と家計 用事の連鎖 小麦粉事件 通院の理由 画面と操作 品質と保存 端末と運用 試作と確認 実機試験 未決事項 付録Ａ　個別開始 付録Ａ　分岐 付録Ｂ　昇格 付録Ｂ　育成 付録Ｃ　しぐさ 付録Ｃ　実機確認 付録Ｃ　絵柄比較 付録Ｄ　追加機能 付録Ｄ　食事の個性 付録Ｄ　猫じゃらしと合図 付録Ｄ　指と催促 付録Ｄ　抱っこといたずら 付録Ｄ　ケリケリと心の声 付録Ｄ　試験１ 付録Ｄ　試験２'.split(' ')
names += ['付録Ｅ　追加機能', '付録Ｅ　猫砂と掃除', '付録Ｅ　引っ越し', '付録Ｅ　新居', '付録Ｅ　車移動の候補', '付録Ｅ　試験', '付録Ｆ　見下ろし', '付録Ｆ　接写']
names += ['付録Ｇ　追加機能', '付録Ｇ　日常の時計', '付録Ｇ　再開の選択', '付録Ｇ　お風呂の例', '付録Ｇ　再会と膝乗り', '付録Ｇ　広い家と擬音', '付録Ｇ　操作５画面', '付録Ｇ　中断の試験', '付録Ｇ　操作の試験']
names += ['付録Ｈ　基本設計へ','付録Ｈ　動きと遊び','付録Ｈ　初めて見た日','付録Ｈ　道場と延長戦','付録Ｈ　捜索と図鑑','付録Ｈ　追加の試験','付録Ｉ　審議と競技']
names += ['付録Ｊ　来客と名付け', '付録Ｊ　猫との距離', '付録Ｊ　住まいと来客', '付録Ｊ　たまに来る３人', '付録Ｊ　配達と試験']
names += ['付録Ｋ　' + item for item in (
    '家計の方針', '追加機能', '現在の収支', '買い物と修繕', '仕事と昇給',
    '下僕のSNS', 'ビューと収益', 'ファンと来客', '機材と猫の時間', 'NYASA',
    '暴落とFIRE', '日報と時計', '記録の保護', '身バレ転居', '試作と暮らしの決定',
    '発信と投資の決定', '試遊と家計の決定', '収支と投稿の試験', '兼業と資産の試験', '転居の試験と試作順',
    '１日と動画編集', '関係性と反響の試験', '更新日と精算', 'ニャーサ経済ニュース', '長期不在と精算',
    '再拡散とお出迎え', '贈り物と復帰の試験', '生活費Ｂ案', '高級品と猫の好み', '家電と自由時間',
    '生活費と家電の試験', '修繕と予防Ｂ案', '会社員の日々', '猫の社内出世', '猫好きの後輩',
    '追加機能と記録', '修繕と勤務の試験', 'グッズの保管Ｂ案', '下取りと支払い',
    'グッズの思い出', '昔と今の投稿', '品と記録の試験', '出社と在宅Ｂ案', '追加勤務と残業', '昇給と家計',
    '出社中の時間Ｂ案', '見守りカメラ', 'ベッドでごろごろ', '勤務と録画の記録', '勤務と留守番の試験',
    '賞与と休暇Ｂ案', '連休と収支', '転勤Ｂ案', '退職Ｂ案', '会社の制度と案内',
    '退職後の猫と復職', 'お知らせベルＢ案', '休暇と復職の試験', '４媒体と投稿枠Ｂ案',
    '４媒体の投稿例', '段階報酬Ｂ案', '再拡散と入金', 'お迎えと初投稿',
    '名前と記録', '初投稿の試験', '反響のきっかけＢ案', '編集Ｂ案', '見せ方と拡散', 'コメントと試験',
    'ファンの愛称', '呼び方と記録', 'フォロワーの増減Ｂ案', '人気の認定Ｂ案', '５枚の盾', '３媒体の記念品', '特典の受け取り',
    '人気の記録と品', '猫の仕事Ｂ案', '企業の試用品とPR', '雑誌の取材', 'CM出演', '仕事の報酬Ｂ案', '辞退と試験',
    '段ボールハウス', '猫が稼ぎ頭', '猫の仕事の記録', '全壊と月収の試験', '事務所経由のＢ案', '贈り物と配達',
    '身バレの予兆Ｂ案', '公開前の選択', '転居費と新居', '手紙と転居の試験',
    '表札と贈り主', '転居の精算', 'NYASAの商品Ｂ案', '５商品のリスク', '値動きの例', '収益Ｂ案',
    '積立と生活費', 'NYASAの試験', 'つみたてNYASA', '投資の節目', '初回ガイド', '注意と参考資料',
    '積立と案内の記録', '積立と案内の試験', '景気の頻度Ｂ案', '先読みＢ案', '証券会社Ｂ案', '相場の試験',
    '３社の記録と試験', 'FIREと有休消化', '住居と家計の例', '下落後の生活', '家賃不足のＢ案',
    '復職初日のＢ案', '退職と再起の試験', '復職と上司の反応', '復職の記録と試験',
    '決定と確認事項', '生活と会社の決定', '投稿と報酬の決定', '家賃と投資の決定', '設計と試遊の確認',
    '目的別のお財布Ｂ案', '支払い元の選択', '自動振り分け', '引っ越しの不足分',
    'お財布の記録', 'お財布の試験', '精算Ｂ案と比較', '精算順序のＢ案',
    '朝の精算の試験', '複数積立のＢ案', '積立の優先順変更',
    '３回連続の見送り', '複数積立の試験', '積立日のＢ案', '途中追加と再開のＢ案',
    '積立日の試験', '全47項目の決定', 'NYASAの６つの決定',
    '売買・端数・分配', '値動きと長期の試算', '窓口と手帳', 'NYASAの確認',
    '家計簿の６つの決定', '自動振り分けの順番', 'まとめ入金と目標', '収入の内訳と月収', '明細と復元',
    'ふたりの月収と家計', '家計簿の確認', 'SNSの６つの決定', '名前と愛称',
    '再編集と削除', '反響と再拡散', '猫の仕事と第２号', '贈答と来客', '身バレの予兆',
    '投稿と反響の確認', '第２号と転居の確認', '下僕の仕事の６つの決定',
    '勤務予定と勉強', '見守りと猫の誘い', '昇進と有休', '転勤と退職の順番',
    '猫の出世と議事録', '後輩との交流', '打ち合わせの日程', '日程が合わない時',
    '勤務と会社の確認', '打ち合わせの確認', '暮らしの６つの決定',
    '特別食と好み', '修繕と予防の効果', '保管と下取りの範囲', '家電の時短',
    '撮影機材の使い道', '価格と買える日', '食事・修繕・保管の確認', '家電・機材・価格の確認',
    '最後の６項目の決定', '試作の３段階', '再会と時計', '記録と保存容量',
    '退職後の試遊', '週刊記事の保管', '試遊と評価',
    '試作と保存の試験', '退職と記事の試験', '試遊記録',
)]
names += ['付録Ｌ　' + item for item in (
    '働く日の見取り図', '朝から帰宅まで', 'デスクと小窓', '足音と仕事への復帰',
    '始業と宅配', '後輩とNYAIN', '追加機能と決定事項', '勤務の確認', '在宅と交流の確認',
)]

names += ['付録Ｍ　' + item for item in ('通販と暮らし', '届いた箱と開封', '住まいと機材', '注文と荷物の記録', '通販の確認')]

names += ['付録Ｎ　' + item for item in (
    '暮らしと思い出', '記念日と暦', '朝の収支と再開', '下僕観察日記', '写真アルバム',
    '家とスマホ', 'SNSと人間関係', '仕事と人生設計', '機能と決定事項', '日付の確認', '写真と予定の確認'
)]

names += ['付録Ｏ　' + item for item in (
    '９つの決定', '給与と勤務先', '記念日と旧記録', '日記と写真',
    '有休の変更', '同時の用事と復元', '勤務と暦の確認', '日記と復元の確認',
)]

# 付録Ｐ以降はページ先頭にある短い見出しを、そのまましおりに使う。
for section in pages[len(names):]:
    heading = section.strip().splitlines()[0]
    assert heading.startswith(('## 付録Ｐ　', '## 付録Ｑ　', '## 付録Ｒ　', '## 付録Ｓ　')), heading
    names.append(heading.removeprefix('## '))

# 本文の頁番号を維持し、表紙は最新の改訂と目次に絞る。過去の改訂も巻末に全文を載せる。
front, chapter = pages[0].split('## 1. 文書情報と改訂履歴\n\n', 1)
notes, meta = chapter.split('**正式名称', 1)
name, history, contents = meta.strip().split('\n\n')
header, sep, latest, *older = history.splitlines()
def revision_table(rows):
    return '\n'.join([header, sep, *rows])

first_history_page = len(pages) + 1
history_pages = max(1, (len(older) + 15) // 16)
entries_per_page = max(1, (len(older) + history_pages - 1) // history_pages)
pages[0] = (front + '## 1. 文書情報と改訂履歴\n\n**正式名称' + name + '\n\n'
            + revision_table([latest]) + '\n\n' + contents
            + f'\n| １章続き | これまでの改訂履歴 | {first_history_page} |')
# 履歴が増えても本文の頁と目次のリンク先を変えず、読める大きさを保つ。
for part, start in enumerate(range(0, len(older), entries_per_page), 1):
    preface = notes.strip() + '\n\n' if start == 0 else ''
    pages.append(f'## １章の続き　これまでの改訂履歴（{part}）\n\n'
                 + preface + revision_table(older[start:start + entries_per_page]))
    names.append(f'１章　改訂履歴{part}')

assert len(names) == len(pages)
widths = {
    'ゲーム内の時期':[23,29,48],
    '休日の入口':[22,35,43], '下僕の趣味':[22,36,42], '届けた物':[21,43,36],
    '番組の合間':[25,38,37], '定型文やスタンプ':[27,31,42], '送り主の例':[24,39,37],
    '運用の出来事':[25,37,38], '受信時の操作':[24,39,37],
    '前期と今期':[21,34,45], '今の役職・日給':[29,34,37], '勤務の違い':[28,29,43], '仕事の例':[24,31,45],
    '週の様子':[20,23,32,25], '仕事の分野':[26,12,62], '依頼の場面':[20,28,52],
    '希望単価で受注':[25,17,25,33], '仕事':[20,57,23], '判定対象':[22,23,30,25],
    '猫との出来事':[21,24,12,43], '営業部の仕事':[34,18,16,16,16],
    '期の貢献点':[20,11,23,46], '主任の前半・後半':[33,26,41], '暮らしの例':[25,26,49],
    '当日の役職':[22,18,20,20,20], 'ゲームの年':[22,39,39], '語り手の候補':[22,40,38],
    '確定後に起きたこと':[26,33,41], '優先順':[30,70],
    'ゲーム日数':[19,22,19,24,16], '基準':[21,41,38], '予定を立てる場面':[23,35,42],
    '見たいこと':[22,39,39], 'いつ':[21,37,42], '画面例':[23,31,46],
    '見本':[16,40,44],
    'ゲーム時刻':[17,43,40], '右下の小窓':[21,43,36],
    '拡大してから':[19,44,37], '最初の人':[24,41,35],
    '届いたとき':[21,39,40], 'スマホの操作':[22,42,36],
    '決めたこと':[24,55,21], 'ふだん１、家賃２':[25,10,13,52],
    '商品の略称':[22,19,12,12,12,23], '１本に投資':[23,19,19,19,20],
    '選んだ窓口':[22,40,38], '合意した項目':[31,56,13],
    '共通の家計':[37,12,13,13,25], 'SNSで決めたこと':[30,57,13],
    '会社での決定':[25,56,19], '暮らしの決定':[24,56,20],
    '今回の決定':[25,55,20], '試遊の記録':[22,45,33], '試す順番':[23,39,38], '７日間の過ごし方':[44,34,22],
    '部屋に戻るとき':[22,34,44], '記録の種類':[20,36,44], '試遊の場面':[23,39,38],
    '読み返すとき':[24,40,36], '見たいこと':[19,35,46],
    '特別食の状態':[22,37,41], '守りたい物':[20,40,40], '毎回12本分を直す':[30,30,40],
    '買い替えの例':[25,30,45], '任せる家事':[22,27,51], '今夜使う物':[24,17,21,38],
    '残したい場面':[23,24,53], '物件と費用':[16,10,12,12,18,17,15], '貯める目標':[32,12,26,30],
    '180分の使い方':[61,19,20],
    '見守りの道具':[25,14,61], '昇進した時の勤務実績':[29,26,24,21],
    '休む理由':[29,71], '出発前の選択':[25,36,39],
    '目安の目撃日数':[23,50,27], 'ふたりの様子':[22,36,42],
    '依頼の種類':[23,52,25], '同じ打診でも':[25,35,40],
    '名前を使う場所':[27,73], '編集の場面':[21,39,40],
    '見せ方の差':[40,24,16,20], '仕事の種類':[21,32,36,11],
    '届くきっかけ':[29,71], 'ゲーム内の例':[23,38,39],
    '設定の違い':[30,15,15,14,26], '入ってきたお金':[25,38,37],
    '今回の操作':[22,19,20,39], '見たいもの':[20,38,42],
    '主な分野':[28,10,62],
    '積立の機会':[25,24,21,30], '日程の案':[25,21,21,33],
    '朝の予定':[20,11,11,11,11,11,11,14], '追加時の選択':[25,25,25,25],
    '途中の出来事':[31,69],
    '今朝の積立予定':[42,16,42], '不足時の案':[24,20,17,39],
    'ふだんの残高':[18,21,42,19],
    'お財布の例':[27,13,13,47], '選んだ支払い方':[32,25,21,22],
    '設定の例':[22,18,40,20], '転居の段階':[38,13,16,13,20],
    '精算の案':[24,37,39], '今朝の結果':[20,21,21,18,20], '就寝時の順番':[24,76],
    '下僕の記録':[23,40,37], '先月の明細':[22,64,14],
    '届くまで':[23,39,38], 'ファンが見た投稿':[26,34,40], '見つかったもの':[22,40,38],
    '連絡を受けた後':[23,39,38], '新居の例':[21,22,16,41],
    '商品構成':[22,37,41], '商品名':[23,10,41,26], '100コインの行方':[30,10,10,10,40],
    '収益の種類':[21,36,43], '開始からのゲーム日':[24,16,22,38], '節目':[22,39,39],
    '知っておくこと':[20,41,39], '市場の動き':[19,17,38,26], '開始からの朝':[28,24,24,24],
    '読めること':[21,39,40], '案内を頼む先':[22,37,41],
    '残った有休':[16,40,20,24], '家計簿の目安':[21,18,27,34], '今の住まい':[21,10,16,18,18,17], '目安の合計':[19,19,15,47],
    '値下がり':[16,14,18,14,19,19], '今夜の選択':[23,39,38], '家計簿を見る時点':[28,16,19,37],
    '復職の場面':[24,37,39], '確かめる順番':[20,40,40], '転居費の動き':[31,12,16,17,24],
    '家の中の場面':[26,56,18], '投稿の前後':[19,58,23], 'NYASAの場面':[23,60,17], '比べる暮らし':[29,71],
    '猫を指名した人':[23,39,38], '猫がしたこと':[25,38,37], '撮れた場面':[23,39,38],
    '猫への依頼':[19,25,11,11,9,25],
    '公開した場面':[27,36,37], '今回の新作':[29,38,13,20],
    '認定の条件':[21,32,47], 'にゃんすたの例':[23,30,47], 'フォロワー数':[19,30,51],
    'どこで達成？':[22,27,27,24],
    '案内のきっかけ':[23,37,40], 'そのまま何をする？':[29,71], '反応のきっかけ':[22,43,35],
    '媒体別の操作':[23,32,45], '見せ方の例':[20,42,38],
    '今日の予定':[18,23,14,45], '転居先':[21,20,18,24,17], '手持ち60の場合':[30,12,14,20,24],
    '退職後の例':[21,41,38],
    '投稿先':[23,28,16,33], '累計ビューの下限':[23,16,17,22,22],
    'それぞれに出した場合':[30,24,23,23],
    '５勤務の順番':[22,18,60], '出社中の選択':[23,36,41], '使うもの':[22,36,42],
    '動きの例':[23,40,37], '週の何日目':[16,20,15,15,34],
    '思い出の欄':[21,37,42], '見せ方':[19,41,40], '勤務後の選択':[22,15,11,16,18,18],
    '役職':[16,23,20,18,23], '働き方':[25,18,10,10,21,16],
    '呼び方の例':[21,34,45], 'その後の例':[21,36,43], 'これまでの品':[27,27,17,29],
    '選んだ品':[20,40,40], '家電と見守り':[25,12,12,51], '壊れた物':[19,42,39], '話の入口':[20,36,44],
    '公開から':[24,30,46], 'しぐさの例':[21,36,43], '暮らし':[19,40,41],
    '再訪まで':[17,20,16,16,31],
    '過ごし方の例':[34,19,19,28], 'ゲーム日':[16,22,19,43], '更新の基準':[22,37,41], '試し方':[25,35,40],
    '論点':[19,37,44], '範囲':[21,68,11], '物件':[25,13,20,15,27], '指標':[25,75],
    '累計ビュー':[27,16,57], '相手':[22,78], '撮影の道具':[25,14,61], '残す対象':[23,77],
    '商品名（Ｂ案）':[31,25,44], '媒体の仮称':[24,39,37], '段階':[17,40,43],
    '区分':[10,38,52], '来客の区分': [24,38,38], '発明品の例':[42,58], '配達の人':[23,39,38], '版':[10,16,23,51], '章':[18,72,10],
    '機能ID':[9,13,15,25,7,31], '試験':[9,41,50], '番号':[9,44,21,26],
    '標準':[17,17,66], '原案':[19,40,41], '項目':[22,78], '観点':[22,78],
    'きっかけ【想定】':[23,39,38], '段階の例【想定】':[23,39,38], '比較案':[24,36,40],
    '現実の日時':[20,24,56], '閉じた場面':[21,34,45], '音の例【想定】':[25,40,35],
    '称号の例':[35,65], 'コマンド':[23,36,41], '下僕の対応【想定】':[24,38,38],
}

design = '--design' in sys.argv
title = '基本設計書' if design else '要件定義書'
if design:
    # 画面・保存・処理・試験の現行節から組み立てる。過去版の観察記録はMarkdownに残す。
    root = src.parent.parent
    src = src.parent / '基本設計書_下僕の日常.pdf'
    def sections(path):
        text = path.read_text(encoding='utf-8').strip()
        return [part.strip() for part in re.split(r'\n(?=## )', text)]
    summary = sections(root / '基本設計サマリ.md')
    screens = sections(src.parent / 'screens.md')
    # Keep existing references stable when the navigation notes precede UI01.
    navigation, = [page for page in screens if page.splitlines()[0].endswith('　画面の行き来と記録')]
    screens.remove(navigation)
    # Release notes above the numbered UI chapters must not displace PDF pages.
    screens = [page for page in screens if not page.startswith('## v0.')]
    model = sections(src.parent / 'data-model.md')
    api = [s for s in sections(src.parent / 'api-design.md') if not s.startswith('## v0.')]
    task_file = src.parent / 'tasks.md'
    tasks = task_file.read_text(encoding='utf-8')
    task_sections = sections(task_file)
    version = re.search(r'基本設計 ([0-9.]+)', summary[0])[1]
    summary[0] = summary[0].replace('（PDF・参考図付き）', '')
    details, recovery = model[1].split('### 保存が重なるとき')
    checks = '## 作業ごとの完了条件\n\n| 作業 | 画面 | 対応試験 | 通しで確かめること |\n|---|---|---|---|\n'
    checks += '\n'.join(line for line in tasks.splitlines() if re.match(r'\|D(5[6-9]|6[01])\|', line))
    checks += '\n\n### ２つの時計' + tasks.split('### ２つの時計', 1)[1].split('## 0.3　', 1)[0]
    pages = [
        summary[0] + '\n\n' + summary[1], summary[2],
        screens[1], screens[2], screens[5], screens[3],
        details.strip(), '## 保存と移行\n\n### 保存が重なるとき' + recovery,
        api[0] + '\n\n' + api[1], api[2] + '\n\n' + api[3], api[4] + '\n\n' + api[5],
        checks, summary[3], summary[4].split('\n\n以下は')[0],
        screens[4], model[2], api[6], api[7],
    ]
    assert screens[5].startswith('## 参考図') and '復元' in pages[-1]
    # 既存の１～18頁を維持し、営業部の設計を各文書から見出しで引く。
    def find_section(parts, heading):
        block, = [part for part in parts if part.splitlines()[0] == '## ' + heading]
        return block
    # Skip the release log preceding the mapping in tasks.md.
    mapping = find_section(task_sections, '営業部の仕事と査定の対応表')
    mapping = mapping.splitlines()[0] + '\n\n' + mapping[mapping.index('[付録Ｐの要件と配点]'):]
    work_pages = [
        find_section(summary, '営業部の仕事と暮らしをつなぐ'),
        find_section(screens, '営業部の依頼と仕事アプリ'),
        find_section(screens, '参考図　小麦堂の商談と校正'),
        find_section(screens, '参考図　人の配置と荷物の配置'),
        find_section(screens, '参考図　オンライン実演と、もなかの飛び入り'),
        find_section(model, '仕事を途中から続けるための記録'),
        find_section(model, '査定と勤務先を引き継ぐ記録'),
        find_section(api, '依頼の抽選と取引の続き'),
        find_section(api, '１件の進行と割り込み'),
        find_section(api, '10勤務日の査定と20勤務日の精算'),
        find_section(api, '地方への転勤と家計のつながり'),
        mapping,
        find_section(task_sections, '営業部の実装順と完了条件'),
        find_section(api, '15本の仕事を採点する'),
        find_section(screens, '今の役職で行くか、責任者を引き受けるか'),
        find_section(model, '打診から着任後の20勤務日までの記録'),
        find_section(api, '推薦、特進と通常の昇進'),
        find_section(api, '責任者の勤務表と本社への報告'),
        find_section(task_sections, '採点と責任者の仕事の完了条件'),
    ]
    pages.extend(work_pages)
    pages.append(navigation)
    # 第0.7版。従来の参照先（１～38頁）を保ち、付録Ｑの設計を追加。
    holiday_pages = [
        find_section(summary, '休日とスマホをつなぐ'),
        find_section(screens, '休日の部屋から、趣味と片づけへ'),
        find_section(screens, '受信してから、何を開くか'),
        find_section(screens, '参考図　出社中の自撮りと休日の反響'),
        find_section(screens, '参考図　消えたあとも読める'),
        find_section(model, '休日の途中経過と、読んだところを残す'),
        find_section(api, '休日を進める順番と猫の誘い'),
        find_section(api, '受信、既読、仕事の時計'),
        find_section(api, '話題の選別と、運用レポートの作り方'),
        find_section(task_sections, '休日と受信の作業対応表'),
        find_section(task_sections, '休日と受信の完了条件'),
    ]
    pages.extend(holiday_pages)
    release = sections(src.parent / 'release-v0.136.0.md')[1:]
    # Append current UI and pay rules without changing the older page references.
    for file in ('screens.md', 'api-design.md'):
        current, = [s for s in sections(src.parent / file) if s.startswith('## v0.148.1　')]
        release.append(current)
    pages.extend(release)
    pages = [re.sub(r'(?<!!)\[([^]]+)\]\([^)]+\)', r'\1', body) for body in pages]
    names = ['暮らしと思い出', '確定のタイミング', '手帳とスマホ', '写真の操作',
             '２つの参考図', '予定とお金', '主な記録', '保存と移行', '更新のきっかけ',
             '日付別の処理', '重複と復旧', '作業と試験', '要件との対応', '９つの決定',
             '勤務地と復元', '整合条件', '勤務の確定', '手帳と復元の確定']
    names.extend(body.splitlines()[0].removeprefix('## ') for body in work_pages)
    names.append('画面の行き来と記録')
    names.extend(body.splitlines()[0].removeprefix('## ') for body in holiday_pages)
    names.extend(body.splitlines()[0].removeprefix("## ") for body in release)
    assert len(names) == len(pages)
    first_history_page = len(pages) + 1
    widths = {
        '環境':[29,33,38], 'ファイル':[25,27,48], '担当した仕事':[20,18,28,22,12], '相談の場面':[22,37,41],
        '確認する値':[24,40,36], '確認の順番':[21,38,41], '１週間の例':[23,22,25,30],
        '読みたいこと':[48,32,20], '画面番号':[20,40,40],
        '判定順':[19,40,41], '状態':[19,28,53], '転勤の段階':[21,40,39],
        '作業・要件':[23,34,24,19], '確認する作業':[18,40,42],
        '例':[22,38,40], '入り口':[20,38,42], '場面':[21,40,39],
        '記録':[22,37,41], '入力':[23,40,37], '作業':[10,19,20,51],
        '要件と入口':[28,30,42], '決定':[24,54,22], '入口と条件':[24,38,38],
    }

fontdir = Path(os.environ.get('NOTO_DIR', '/usr/share/fonts/opentype/noto'))
credits = '発案者　ぴちょんくん　　 構成・開発　シクミラボ'
fonts, buffers = [], []
for weight in ('Regular','Bold'):
    face=TTFont(fontdir / f'NotoSansCJK-{weight}.ttc',fontNumber=0)
    assert 'JP' in face['name'].getDebugName(1)
    subset=Subsetter(options=Options(retain_gids=True,layout_features=[]))
    subset.populate(text=''.join(pages+names)+title+credits+'　第版／.0123456789 /')
    subset.subset(face)
    out=BytesIO()
    face.save(out)
    buffers.append(out.getvalue())
    fonts.append(pdf.Font(fontbuffer=buffers[-1]))

ink,teal,rule,light,cream,orange,white = [
    tuple(int(code[i:i+2],16)/255 for i in (0,2,4))
    for code in ['203836','056b60','acc8bd','eaf3ee','fffdf7','dd8248','ffffff']
]
left, right = 37, 558
width=right-left
doc=pdf.open()
doc.set_metadata({'title':f'下僕の日常　{title}　第{version}版','author':'シクミラボ'})

@lru_cache(None)
def measure(s,bold):
    return fonts[bold].text_length(s,fontsize=1)

def wrap(t,size,space,bold):
    # 試験番号の範囲、桁区切りの金額、騰落率は途中で改行しない。
    chunks=re.findall(
        r'T[0-9]+〜[0-9]+。?|[0-9]{1,3}(?:,[0-9]{3})+|[＋−]?[0-9]+(?:\.[0-9]+)?％'
        r'|[a-zA-Z0-9]+(?:[._-][a-zA-Z0-9]+)*|.',t)
    lines=[]
    line=''
    for token in chunks:
        if measure(token,bold)*size>space:
            raise ValueError(token)
        if line and measure(line+token,bold)*size>space:
            carry=''
            while line and (line[-1] in '「【『（〈《' or (not carry and token[0] in '）】」』。、！？」％：・〜．，')):
                carry=line[-1]+carry
                line=line[:-1]
            lines.append(line.rstrip())
            line=carry
        line+=token if line else token.lstrip()
    return lines+[line.rstrip()]

def rect(x,y,w,h,color):
    if draw:
        page.draw_rect((x,y,x+w,y+h),color=None,fill=color)
def label(x,y,t,size,bold=False,color=ink):
    if draw:
        page.insert_text((x,y+size),t,fontsize=size,fontname='JB' if bold else 'JR',color=color)
def table(t,y,base):
    rows=[[c.strip() for c in line.strip('|').split('|')] for line in t.splitlines()]
    assert set(''.join(rows.pop(1)))=={'-'}
    w=[width*v/100 for v in widths.get(rows[0][0],[18,41,41])]
    size=base*(.91 if len(w)==6 else .94)
    px=3 if len(w)==6 else 4
    py=base*(.05 if num==1 and not design else .25 if num in ((6,7,12) if design else (5,6,25,41,48,49,50,51,55,56)) else .004 if num==62 else .18 if num>=first_history_page else .40)
    leading=size*(1.20 if num==1 and not design else 1.18 if num==62 else 1.4)
    for j,row in enumerate(rows):
        assert len(row)==len(w), (num, rows[0], row)
        cells=[wrap(c,size,w[k]-2*px,k==0 or j==0) for k,c in enumerate(row)]
        h=max(map(len,cells))*leading+2*py
        if j==0 or j%2:
            rect(left,y,width,h,ink if j==0 else light)
        x=left
        for k,lines in enumerate(cells):
            for i,line in enumerate(lines):
                label(x+px,y+py+leading*i,line,size,k==0 or j==0,white if j==0 else teal if k==0 else ink)
            if draw and j and k==0 and rows[0][0] in ('章','範囲') and rows[0][-1]=='頁':
                links.append((num-1,(left,y,right,y+h),int(row[-1])-1))
            x+=w[k]
        y+=h
        rect(left,y-.4,width,.4,rule)
    return y

def place_image(img, box):
    # Keep the original PNGs in the repository. Use JPEG streams for the
    # full-resolution screens in the PDF to keep mobile downloads small.
    if img.stem == 'ui-overview':
        page.insert_image(box, filename=str(img))
    elif img.parent.name == 'mockups' or img.stem == 'styles':
        data = pdf.Pixmap(str(img)).tobytes('jpeg', jpg_quality=94)
        page.insert_image(box, stream=data)
    else:
        page.insert_image(box, filename=str(img))

def layout(body,base):
    y=56
    for t in re.split(r'\n\n+',body.strip()):
        if t.startswith('|'):
            y=table(t,y,base)
        elif t.startswith('![') and len(t.splitlines()) == 2:
            # Two uncropped portrait mockups, with a gutter between screens.
            cell = (width-15)/2
            for i, line in enumerate(t.splitlines()):
                img=(src.parent/line.rsplit('(',1)[1][:-1]).resolve()
                ratio=images[img.stem]
                h=min(444,cell*ratio)
                w=h/ratio
                x=left+i*(cell+15)+(cell-w)/2
                if draw:
                    place_image(img, (x,y,x+w,y+h))
            y+=444
        elif t.startswith('!['):
            img=(src.parent/t.rsplit('(',1)[1][:-1]).resolve()
            w={'pounce':344,'rank':337,'styles':266,'ui-overview':width,'beforeafter':width,'social':width,'official':width}[img.stem]
            h=w*images[img.stem]
            if draw:
                x=(595-w)/2
                place_image(img, (x,y,x+w,y+h))
            y+=h
        elif t.startswith('#'):
            key,title=t.split(' ',1)
            size=base*{'#':2.0,'##':1.49,'###':1.22}[key]
            if y>56:
                y+=base*.25
            if key=='###':
                rect(left,y+1,3,size*1.12,orange)
            assert measure(title,True)*size < width-9,title
            label(left+(8 if key=='###' else 0),y,title,size,True)
            y+=size*1.36
            if key!='###':
                rect(left,y,width,1,teal)
                y+=2
        else:
            quote=t.startswith('> ')
            match=re.fullmatch(r'\[(.*?)\]\((https://[^)]+)\)',t)
            plain=match[1] if match else t.removeprefix('> ').replace('**','')
            struck = re.search(r'~~(.+?)~~', plain)
            plain = plain.replace('~~', '')
            pad=10 if quote else 0
            lines=wrap(plain,base,width-2*pad,False)
            h=len(lines)*base*1.62+1.3*pad
            if quote:
                rect(left,y,width,h,(.88,.94,.91))
                rect(left,y,3,h,teal)
            if match and draw:
                page.insert_link({'kind':pdf.LINK_URI,'from':pdf.Rect(left,y,right,y+h),'uri':match[2]})
            for i,line in enumerate(lines):
                label(left+pad,y+pad*.65+i*base*1.62,line,base,False,teal if quote or match else ink)
                if struck and struck[1] in line:
                    x = left + pad + measure(line.split(struck[1], 1)[0], False) * base
                    rect(x, y+pad*.65+i*base*1.62+base*.63, measure(struck[1],False)*base, .8, ink)
            y+=h
        y+=base*(.45 if num==1 and not design else .7)
    return y

images={}
for name in ('rank','pounce','styles'):
    info=pdf.Pixmap(str(src.parent.parent/'references/stills'/f'{name}.png'))
    images[name]=info.height/info.width
for path in (src.parent.parent / 'references/mockups').glob('*.png'):
    info=pdf.Pixmap(str(path))
    images[path.stem]=info.height/info.width
if design:
    for folder in ('diary-reference', 'work-reference', 'notice-reference', 'release-reference'):
        for path in (src.parent / folder).glob('*.png'):
            info = pdf.Pixmap(str(path))
            images[path.stem] = info.height / info.width
links=[]
for num,body in enumerate(pages,1):
    page=doc.new_page(width=595,height=842)
    for idx,buf in enumerate(buffers):
        page.insert_font(fontname=('JR','JB')[idx],fontbuffer=buf)
    draw=False
    for step in (range(124,86,-1) if design else range(119,65 if num==1 else 81,-1)):
        base=step/10
        if layout(body,base)<=787:
            break
    else:
        raise ValueError(f'Page {num} does not fit')
    draw=True
    rect(0,0,595,842,cream)
    label(left,23,f'下僕の日常　 ／ 　{title}　第{version}版',10,True,teal)
    caption=date.replace('-','.')+'　　　'+names[num-1]
    label(right-measure(caption,True)*9,24,caption,9,True,teal)
    rect(left,43,width,.8,rule)
    end=layout(body,base)
    rect(left,796,width,.8,rule)
    label(left,805,credits,9,True)
    folio=f'{num:02} / {len(pages):02}'
    label(right-measure(folio,True)*10,804,folio,10,True,teal)
    print(num,base,round(end))

for origin,box,index in links:
    doc[origin].insert_link({'kind':pdf.LINK_GOTO,'from':pdf.Rect(box),'page':index,'to':pdf.Point(0,0)})
doc.set_toc([[1,name,i+1] for i,name in enumerate(names)])
doc.save(src.with_suffix('.pdf'),garbage=4,deflate=True)

