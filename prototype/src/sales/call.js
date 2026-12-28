// One call has three replies. The first item in each source row is the best
// reply. Shuffle once per call so selecting or repainting never moves a button.
function makeCall() {
  const cases = [
    {
      who: '青空文具の店長',
      thanks: '14時なら間に合います！',
      rows: [
        ['コピー用紙が足りません！<br>明日の午後に印刷するのに…。', '注文書', 'コピー用紙　５箱',
         'ご不便をおかけしました', '出荷票では５箱ですよ', '配送中になくしたのでしょう'],
        ['５箱頼んだのに、<br>これでは足りません。', '確認メモ', '注文は５箱　不足数は不明',
         '何箱届きましたか？', '印刷機の型番は何ですか？', '次のご注文はいつですか？'],
        ['届いたのは２箱です。<br>残りは明日の15時までに。', '配送係', '５箱の注文　最短で明日14時着',
         '14時に残り３箱を届けます', '13時に残り３箱を届けます', '14時に残り２箱を届けます']
      ],
      tips: ['原因を探る前に、<br>困っている相手を気遣おう。', '届いた箱数を聞くと、<br>不足分がわかるよ。', '５箱のうち２箱が到着。<br>残り３箱は明日14時に届けよう。']
    },
    {
      who: '小麦堂の店長',
      thanks: 'お昼から配れます！',
      rows: [
        ['開店チラシが濡れてます！<br>明日配る分なのに…。', '注文書', '開店チラシ　500枚',
         '大切な日に申し訳ありません', '雨だから仕方ないですね', '乾かせば配れそうですよ'],
        ['全部ではないんです。<br>一部はそのまま使えます。', '確認メモ', '濡れた分だけ刷り直し',
         '使えないのは何枚ですか？', '何時から雨でしたか？', '次のフェアはいつですか？'],
        ['100枚です。明日の昼に配るので<br>12時までに届きますか？', '印刷所', '100枚なら明日11時半にお届け',
         '11時半に100枚届けます', '11時に100枚届けます', '11時半に50枚届けます']
      ],
      tips: ['明日配るチラシだね。<br>まずはおわびしよう。', '刷り直しに必要なのは、<br>使えない枚数だね。', '印刷所が約束できるのは<br>明日11時半に100枚だよ。']
    },
    {
      who: '港町珈琲の店長',
      thanks: '開店前に貼り替えられます！',
      rows: [
        ['ポスターの営業時間が違う！<br>すでに店に貼っています。', '注文書', '店頭ポスター　２枚',
         'ご迷惑をおかけしました', 'そのままでも読めますよ', 'お店の指示どおりでしょう'],
        ['今のポスターには<br>朝９時開店とあります。', '原稿', '校了した原稿と照合中',
         '正しい開店時刻は何時ですか？', '何日前に貼りましたか？', '印刷の色味はいかがですか？'],
        ['朝７時です。明日の開店に<br>間に合わせたいんです。', '印刷所', '配達は本日18時か明日９時',
         '本日18時に２枚届けます', '本日16時に２枚届けます', '明日の９時に２枚届けます']
      ],
      tips: ['掲示のミスはお客さんにも響く。<br>まずはおわびを。', '訂正する前に、<br>正しい時刻を先方にも聞こう。', '明日は朝７時開店。<br>今日18時の便で届けよう。']
    },
    {
      who: 'みなと企画',
      thanks: '１回ですね、安心しました。',
      rows: [
        ['同じ請求書が２通も！<br>二重に請求されていますか？', '経理', '請求の重複は未確認',
         'ご心配をおかけしました', '２通ともお支払いください', '１通は捨てて大丈夫です'],
        ['同じ金額なので、<br>見分けがつきません。', '経理', '請求ごとに固有の番号を発行',
         '両方の請求番号を伺えますか？', '封筒は何色でしたか？', 'お支払いは現金ですか？'],
        ['どちらも第38号です。<br>２回振り込むのですか？', '経理', '第38号は１件　同じ書類を再送',
         'お支払いは１回だけです', '２回のお振り込みが必要です', '今回はお支払い不要です']
      ],
      tips: ['不安な気持ちに寄り添ってから、<br>経理に確認しよう。', '金額が同じでも、番号が違えば<br>別の請求かもしれない。', '同じ請求書の再送だね。<br>お支払いは１回だけだよ。']
    },
    {
      who: '若葉教室の先生',
      thanks: '授業に間に合います！',
      rows: [
        ['届いたノートが違います。<br>明日の授業で使うんです！', '注文書', '方眼ノート　30冊',
         '授業前に申し訳ありません', '今回はそれを使ってください', '注文を間違えたのでは？'],
        ['30冊とも横罫です。<br>方眼に交換できますか？', '倉庫', '方眼30冊あり　配達便を確認中',
         '何時までに必要ですか？', '教室は何年目ですか？', '横罫は何行ですか？'],
        ['授業は明日の14時から。<br>その前に受け取りたいです。', '配達便', '明日13時半か14時半に到着',
         '13時半に30冊交換します', '13時に30冊交換します', '14時半に30冊交換します']
      ],
      tips: ['明日の授業で使うんだね。<br>まずは迷惑をかけたおわびを。', '在庫があったら、<br>次は必要な時刻を確かめよう。', '明日14時の授業に間に合うのは<br>13時半の便だね。']
    }
  ];
  const last = makeCall.last;
  const pool = cases.map((_, i) => i).filter(i => i !== last);
  const n = pool[Math.floor(drawRandom() * pool.length)];
  makeCall.last = n;
  const item = cases[n];
  const order = item.rows.map(() => {
    const a = [0, 1, 2];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(drawRandom() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  });
  const replies = [];
  let picked = -1, reading = false;
  const phone = '<svg width="23" height="23" viewBox="0 0 20 20" aria-hidden="true" shape-rendering="crispEdges"><path fill="#0d694f" d="M2 1h5v3h1v3H6v3h2v2h2v2h3v-2h3v1h3v5h-2v1h-5v-1H9v-2H6v-2H4v-3H2V8H1V3h1z"/><path fill="#bd6738" d="M11 1h4v1h2v2h2v5h-2V5h-2V4h-1V3h-3zm0 5h3v1h1v3h-2V8h-2z"/></svg>';
  return {
    view() {
      const round = Math.min(replies.length, 2);
      const [say, note, facts, ...options] = item.rows[round];
      const title = ['最初のひと言は？', '何を確認する？', 'どう対応する？'][round];
      const buttons = order[round].map((i, k) =>
        '<button type="button" data-pick="' + k + '" aria-pressed="' + (picked === k) + '">' +
        '<i aria-hidden="true">' + (picked === k ? '✓' : 'ABC'[k]) + '</i><span>' + options[i] + '</span></button>'
      ).join('');
      const reference = reading || opts.legacy ?
        '<div class="call-note"><b>'+note+'</b><span>'+facts+'</span></div>' :
        '<button data-pick="read" class="call-open">資料を見る　›</button>';
      const html = '<div class="call"><div class="call-title">' + phone + '<strong>' + title +
        '</strong><small>' + (round+1) + ' / 3</small></div>' + reference + buttons + '</div>';
      return {speaker:item.who, say, html, action:'この返事をする', ready:picked >= 0 && replies.length < 3};
    },
    pick(id) {
      if (id === 'read') reading = true;
      if (replies.length < 3 && /^[012]$/.test(id)) picked = Number(id);
    },
    commit() {
      if (picked >= 0 && replies.length < 3) {
        replies.push(order[replies.length][picked] === 0);
        picked = -1; reading = false;
      }
      return replies.length === 3;
    },
    result() {
      const count = replies.filter(Boolean).length;
      const missed = item.rows.findIndex((_, k) => !replies[k]);
      return {
        score:Math.max(0,count-1),
        headline:replies.length < 3 ? '上司に引き継ぎ' : count === 3 ? 'お客さまもひと安心' : count === 2 ? '惜しい、あと一歩！' : '応対を振り返ろう',
        reply:replies[2] ? item.thanks : '',
        replyWho:item.who,
        detail:'適切な返答　' + count + ' / 3',
        tip:missed < 0 ? 'まずおわび。次に事実確認。<br>できることも提案できたね。' : item.tips[missed]
      };
    }
  };
}
