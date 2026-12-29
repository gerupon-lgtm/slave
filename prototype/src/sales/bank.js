// Each variant replaces one contiguous piece of the original copy. Keep the
// two short excerpts for the correction slip, even when the footer is long.
const {rollProof, correctionPair, fieldLabel, printedWords}=(()=>{
 const slot=(label,hint,...groups)=>({label,hint,groups});
 const opens=(hour,...others)=>slot('開店時刻','時計の横の数字を見比べよう。',[hour,...others]);
 const shop=(name,...others)=>slot('店名','店名を一文字ずつ見比べよう。',[name,...others]);
 const day=(date,...others)=>slot('開催日','日付と曜日を見比べよう。',[date,...others],['（土）','（日）','（金）']);
 const bank=[
  [
   shop('小麦堂','小麦館','大麦堂','小麦庵'),
   slot('見出し','フェアの名前を見比べよう。',['開店記念','開業記念','閉店記念'],['フェア','フェス']),
   day('6月6日','6月9日','8月6日'),
   opens('8:00','9:00','8:30','8:10'),
   slot('割引率','割引の数字に注目。',['20％引','10％引','50％引','30％引']),
   slot('開催店','下の帯にある支店名を確認しよう。',['駅前店','駅南店','駅東店','駅北店']),
   slot('絵柄','パンの右上に注目。',['麦の穂あり','麦の穂なし'])
  ],[
   shop('青空文具','青山文具','星空文具','青空文庫'),
   slot('見出し','催しの名前をよく見てみよう。',['夏の文具市','秋の文具市','春の文具市','夏の文具祭']),
   day('7月18日','7月19日','7月13日'),
   opens('9:30','9:03','8:30','9:00'),
   slot('冊数','ノートは何冊組かな？',['３冊組','２冊組','５冊組','８冊組']),
   slot('先着人数','下の帯の人数を見比べよう。',['50名','30名','80名','60名']),
   slot('絵柄','ノートの右側を見てみよう。',['鉛筆あり','鉛筆なし'])
  ],[
   shop('港町珈琲','港街珈琲','港南珈琲','湊町珈琲'),
   slot('見出し','お店のこだわりを見比べよう。',['自家焙煎','炭火焙煎','店内焙煎']),
   slot('定休日','お休みの曜日を確認しよう。',['日曜','月曜','火曜','水曜']),
   opens('7:00','7:30','8:00','6:00'),
   slot('おかわり','２杯目の値段を確認しよう。',['半額','無料','有料']),
   slot('駅の出口','下の帯にある駅の出口を確認しよう。',['東口','西口','南口','北口']),
   slot('絵柄','コーヒーの表面を見比べよう。',['ハートあり','ハートなし'])
  ]
 ];
 const pick=options=>options[Math.floor(drawRandom()*options.length)];
 const sets=[];
 for(let a=0;a<5;a++)for(let b=a+1;b<6;b++)for(let c=b+1;c<7;c++)sets.push([a,b,c]);
 const previous=[],pairs=[];
 let latest=null;
 function rollProof(n){
  const j=jobs[n],selected=pick(sets.filter(set=>set!==previous[n]&&set!==latest));
  if(n===0&&orderQty){
   const name=bakery.split('　')[0];
   j.store=j.fields[0]=name;
   if(name==='麦の家')bank[0][0]=shop(name,'麦の屋','麦の里','麦の宿');
   if(name==='麦日和')bank[0][0]=shop(name,'麦目和','麦日話','麦日輪');
  }
  previous[n]=latest=selected;
  j.edits={};j.hints={};pairs[n]={};
  for(const i of selected){
   const item=bank[n][i], [correct,...alternatives]=pick(item.groups), err=pick(alternatives);
   j.edits[i]=j.fields[i].replace(correct,err);
   j.hints[i]=item.hint;
   pairs[n][i]=[err,correct];
  }
  j.joke=['焼きたてのうちに直そう。','赤ペンの出番だね。','さあ、コーヒー休憩だ。'][n];
 }
 function correctionPair(n,i){return pairs[n]?.[i]}
 function fieldLabel(n,i){return bank[n][i].label}
 // Segment the visible copy identically on unchanged and changed rows.
 function printedWords(n,i,text){
  return bank[n][i].groups.map(group=>group.find(word=>text.includes(word))).filter(Boolean);
 }
 return {rollProof,correctionPair,fieldLabel,printedWords};
})();
