// Only the embedded manual receives this data. The standalone edition has
// its own example portrait, facts and unmodified set of captions.
function prepareGuideDiagram(baseParts,load){
 const data=JSON.parse(get('guideData').textContent);
 function text(tag,value){
  const el=document.createElement(tag);
  el.textContent=value;
  return el;
 }
 get('cat-name').textContent=get('subject').textContent=data.name;
 get('identity').setAttribute('aria-label',data.name+'の個体情報');
 get('sex').textContent=data.symbol;
 get('sex').setAttribute('aria-label',data.sex||'性別の記録なし');
 const portrait=new Image();
 portrait.className='portrait';
 portrait.alt='';
 document.querySelector('.portrait').replaceWith(portrait);
 const choices=document.createElement('div');
 choices.className='editions';
 choices.setAttribute('role','group');
 choices.setAttribute('aria-label','同じ角度で見比べる');
 const options=[];
 function addChoice(id,label,edition){
  const button=text('button',label);
  button.id=id;
  button.append(text('span',edition.age));
  button.onclick=()=>choose(edition);
  options.push({button,edition});
  choices.append(button);
 }
 if(data.first){
  addChoice('nowStage','今',data.now);
  addChoice('firstStage','お迎え当時',data.first);
  document.querySelector('header').append(choices);
 }
 const facts=document.querySelector('.facts');
 const row=(title,value)=>{
  const pair=document.createElement('div');
  pair.append(text('dt',title),text('dd',value));
  facts.append(pair);
 };
 let selected;
 function choose(edition){
  if(selected===edition)return;
  selected=edition;
  const first=selected===data.first;
  for(const option of options)option.button.setAttribute('aria-pressed',option.edition===selected);
  const {coatId,stage,age,label,day,cut,socks,pad,toePad}=edition;
  plate.dataset.coat=coatId;
  plate.dataset.stage=stage||'';
  plate.querySelector('.serial').replaceChildren(document.createElement('i'),label);
  plate.querySelector('.fig').textContent=day+'日目';
  const sole=get('padDetail').querySelector(':scope > g');
  sole.querySelector(':scope > path').setAttribute('fill',socks);
  const pads=sole.querySelector(':scope > g');
  pads.setAttribute('stroke',coatId==='tuxedo'?'#733f55':'#bb5366');
  for(const shape of pads.children){
   shape.setAttribute('fill',shape.tagName==='ellipse'?toePad:pad);
  }
  portrait.src=edition.portrait;
  document.querySelector('.subject small').textContent=first?'お迎え当時':'今の姿';
  document.querySelector('.subject p').replaceChildren(label,text('span',data.sex||'記録なし'),age||'記録なし');
  facts.replaceChildren();
  row('一緒に',day+'日目');
  row('お迎え',data.start||(data.first?'1日目の朝':'記録なし'));
  row('出会い',data.place||'記録なし');
  row('爪切り',cut+' / 18本');
  document.querySelector('.duty b').textContent=first?'はじめまして、下僕さん。':'本日の仕様';
  document.querySelector('.duty p').textContent=first?'この日から、ずっと一緒。':'気分により予告なく変わります。';
  load(edition,partsForStage(baseParts,stage));
 }
 choose(data.now);
}
