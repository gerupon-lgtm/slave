// Orthographic turntable. A snapshot is a pure function of its shutter time.
const makePhoto=(()=>{
 const goods=[
  ['マーカー','PICO','#218c9a','#115776','#7be0cd','#ffe6ac'],
  ['付せん','LUMI','#ca4e60','#8b3b56','#ff9a73','#fff0b3'],
  ['クリップ','MINT','#6354a5','#453475','#bda4ff','#a5eed2']
 ];
 const letters={P:[30,17,17,30,16,16,16],I:[31,4,4,4,4,4,31],C:[15,16,16,16,16,16,15],O:[14,17,17,17,17,17,14],L:[16,16,16,16,16,16,31],U:[17,17,17,17,17,17,14],M:[17,27,21,17,17,17,17],N:[17,25,25,21,19,19,17],T:[31,4,4,4,4,4,4]};
 const ink='#302543',white='#fff9de',tau=2*Math.PI;
 function texture(k,side){
  const c=document.createElement('canvas'),w=c.width=side==='side'?16:48,h=c.height=54,g=c.getContext('2d');
  const [,word,main,dark,lite,accent]=goods[k];
  const box=(x,y,a,b,col=ink)=>{g.fillStyle=col;g.fillRect(x,y,a,b)};
  box(0,0,w,h);box(1,1,w-2,h-2,side==='side'?dark:main);box(1,1,w-2,2,lite);
  box(1,49,w-2,4,dark);box(2,51,w-4,1,lite);
  if(side==='side'){
   for(let i=0;i<4;i++){box(4,9+i*8,8,5,ink);box(5,9+i*8,6,4,[accent,lite,main,white][i])}
   box(3,45,10,2,white);
  }else if(side==='back'){
   box(4,7,40,25,white);box(7,10,18,3,dark);
   for(let i=0;i<4;i++)box(7,16+i*4,[31,27,32,12][i],1,'#806781');
   box(22,36,22,11,white);
   for(let x=0;x<18;x++)if((x*x)%7>0)box(24+x,38,1,7,ink);
   box(5,37,12,3,lite);box(5,42,12,3,accent)
  }else{
   box(3,4,42,13,dark);box(4,4,40,12,white);
   [...word].forEach((ch,i)=>letters[ch].forEach((n,y)=>{
    for(let x=0;x<5;x++)if((16>>x)&n)box(9+i*8+x,7+y,1,1,ink)
   }));
   box(3,19,42,25,dark);box(4,19,40,24,accent);
   if(k===0){
    for(let i=0;i<5;i++){
     const x=7+7*i,y=21+(i%2)*2,col=['#ff654f','#ffb53e','#64c691','#588ecc','#a76abc'][i];
     box(x,y,6,19);box(x+1,y+1,4,17,white);box(x+1,y+1,4,8,col);box(x+2,y+2,1,4,white);box(x+1,y+16,4,2,col)
    }
   }else if(k===1){
    for(let i=0;i<3;i++){
     const x=7+8*i,y=21+i*3;
     box(x,y,18,14);box(x+1,y+1,16,12,['#82c9d9','#ff896b','#ffda55'][i]);box(x+1,y+1,16,2,white);
     box(x+11,y+10,6,3,'#e5984d');box(x+13,y+10,4,2,white)
    }
   }else{
    for(const [i,col] of ['#da4e52','#007d95','#875091'].entries()){
     g.save();g.translate(12+i*11,31);g.rotate(i===1?-.3:.3);
     g.strokeStyle=col;g.lineWidth=2;g.lineJoin='round';
     g.beginPath();g.moveTo(-3,-3);g.lineTo(-3,6);g.quadraticCurveTo(-3,10,1,9);g.quadraticCurveTo(4,9,4,6);g.lineTo(4,-6);g.quadraticCurveTo(4,-9,1,-9);g.quadraticCurveTo(-1,-9,-1,-6);g.lineTo(-1,4);g.quadraticCurveTo(-1,7,1,6);g.lineTo(1,-5);g.stroke();g.restore()
    }
   }
   box(4,46,15,1,white);box(4,48,11,1,white);
   for(let x=30;x<45;x+=5)box(x,46,3,3,lite)
  }
  return c
 }
 let previous=-1;
 return function makePhoto(remote){
  const i=previous<0?Math.floor(drawRandom()*3):(previous+1+Math.floor(drawRandom()*2))%3;
  previous=i;
  const [name,word,,,lite]=goods[i];
  const period=6.5+drawRandom()*1.5,initial=2.45+drawRandom()*1.05;
  const dir=drawRandom()<.5?-1:1,shine=(.35+drawRandom()*.08)*(drawRandom()<.5?-1:1);
  const shots=[];
  let selection=-1,textures=null,lastPanel=null,lastStage=null;
  function measure(t){
   const lap=(t-initial)/period,cycle=Math.round(lap),phase=dir*(lap-cycle)*tau;
   // The motor slows for the front of the pack, preserving a usable window on phones.
   const angle=phase-.34*Math.sin(phase);
   const shift=angle-(cycle%2===0?shine:-shine),stripe=24+shift*111;
   const front=Math.abs(angle)<=.405,glare=stripe>-9&&stripe<65;
   const quality=Math.max(0,100-Math.abs(angle)*55-(glare?42:0));
   return {t,cycle,angle,stripe,front,glare,quality}
  }
  function draw(c,s){
   if(!textures)textures=['front','back','side'].map(x=>texture(i,x));
   const g=c.getContext('2d'),a=s.angle,co=Math.cos(a),si=Math.sin(a);
   const box=(x,y,w,h,color=ink)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
   const oval=(x,y,w,h,col)=>{
    for(let j=-h;j<=h;j++){
     let r=Math.round(w*Math.sqrt(1-j*j/((h+.5)*(h+.5))));
     box(x-r,y+j,2*r+1,1,col)
    }
   };
   g.imageSmoothingEnabled=false;
   // Studio backdrop and two diffusers
   box(0,0,165,88,remote?'#88546d':'#4c5380');
   for(let j=0;j<3;j++)box(16+j*14,0,133-j*28,65,['#6576a5','#8596bd','#a2aecb'][j]);
   for(const x of [8,142]){
    box(x,6,15,52);box(x+1,7,13,50,'#e4daf5');box(x+3,9,9,46,'#fffbdb');
    for(let j=0;j<3;j++)box(x+1,17+j*15,13,1,'#d6c6d3')
   }
   box(0,62,165,26,'#53547e');box(0,62,165,2,'#c3c3dd');
   oval(82,77,59,9,'#393456');oval(82,74,55,11,ink);box(27,69,111,6);
   oval(82,72,54,11,'#60819a');oval(82,71,54,10,'#a0bcce');
   for(let n=0;n<24;n++){
    const v=a+tau*n/24;
    if(Math.cos(v)>.2)box(81+Math.round(Math.sin(v)*54),73+Math.round(Math.cos(v)*9),2,1,lite)
   }
   oval(82,68,55,11,ink);oval(82,68,54,10,'#eefcfa');oval(82,68,49,8,'#d1d9e1');
   oval(85,69,33,5,'#98a5bf');
   const project=(x,z)=>[82+x*co+z*si,13+.155*(z*co-x*si)];
   g.beginPath();
   for(const [x,z] of [[-24,-8],[24,-8],[24,8],[-24,8]])g.lineTo(...project(x,z));
   g.closePath();g.fillStyle=lite;g.fill();g.strokeStyle=ink;g.lineWidth=1;g.stroke();
   function face(tex,x,z,dx,dz,gloss){
    const [px,py]=project(x,z);
    g.save();g.transform(dx*co+dz*si,.155*(dz*co-dx*si),0,1,px,py);
    g.drawImage(tex,0,0);
    if(gloss&&s.glare){
     g.beginPath();g.rect(1,1,46,52);g.clip();
     for(let j=0;j<52;j++){
      const x=Math.round(s.stripe+(10-j)*.31);
      box(x-5,j+1,10,1,'#fffcc997');box(x-2,j+1,4,1,'#fffffff3');box(x+7,j+1,2,1,'#fffdeca8')
     }
    }
    g.restore()
   }
   if(co>0)face(textures[0],-24,8,1,0,true);
   else face(textures[1],24,-8,-1,0,false);
   if(si>0)face(textures[2],-24,-8,0,1,false);
   else if(si<0)face(textures[2],24,8,0,-1,false);
  }

  function view(){
   const review=shots.length===3;
   const thumbs=[0,1,2].map(n=>{
    const shot=shots[n];
    const attrs=review?'data-pick="'+n+'" aria-pressed="'+(selection===n)+'"':'disabled';
    return '<button type="button" '+attrs+' aria-label="'+(n+1)+'枚目"><b>'+(n+1)+'</b>'+(shot?'<canvas width="165" height="88"></canvas>':'<i></i>')+'</button>'
   }).join('');
   return {speaker:review?'下僕':'上司',say:review?'下の写真を１枚タップして、<br>写りを確かめよう。':'ロゴが正面に来たらシャッター！<br>光の反射にも気をつけて。',action:review?'この写真を送る':'シャッター',ready:!review||selection>=0,
    html:'<div class="ph"><div class="ph-head"><b>'+name+'　'+word+'</b><span>'+(review?(selection<0?'１枚選ぶ':(selection+1)+'枚目を選択中'):shots.length+' / 3 枚')+'</span></div>'+
    '<div class="ph-stage"><canvas width="165" height="88"></canvas><i></i><i></i><i></i><i></i><div class="ph-dir"></div><div class="ph-gloss"></div><div class="ph-flash" hidden>撮影済み</div></div>'+
    '<div class="ph-list">'+thumbs+'</div></div>'}
  }
  function paint(panel,t){
   const stage=panel.querySelector('.ph-stage');
   if(!stage)return;
   const review=shots.length===3;
   if(stage!==lastStage||lastPanel!==panel){
    lastPanel=panel;lastStage=stage;
    panel.querySelectorAll('.ph-list canvas').forEach((c,k)=>draw(c,shots[k]));
   }
   const s=review?shots[selection<0?2:selection]:measure(t);
   draw(stage.querySelector('canvas'),s);
   const status=(selector,text,great)=>{
    const node=stage.querySelector(selector);
    if(node.textContent!==text)node.textContent=text;
    node.classList.toggle('ph-ok',great)
   };
   status('.ph-dir',s.front?'正面':Math.abs(s.angle)>Math.PI/2?'裏向き':'斜め',s.front);
   status('.ph-gloss',s.glare?'反射あり':'反射なし',!s.glare);
   const flash=stage.querySelector('.ph-flash'),fired=shots.length>0&&!review&&t-shots.at(-1).t<.65;
   if(flash.hidden===fired)flash.hidden=!fired
  }
  function pick(id){
   if(shots.length===3&&/^[012]$/.test(id))selection=Number(id)
  }
  function commit(t){
   if(shots.length===3)return selection>=0;
   if(!shots.length||t-shots.at(-1).t>=.65)shots.push(measure(t));
   return false
  }
  function best(){
   return shots.reduce((n,s,k)=>shots[n].quality<s.quality?k:n,0)
  }
  function suggest(t){
   if(shots.length===3)return selection===best()?'commit':String(best());
   const s=measure(t);
   if(shots.some(x=>x.cycle===s.cycle))return null;
   return s.front&&!s.glare&&Math.abs(s.angle)<.14?'commit':null
  }
  function result(){
   const shot=shots[selection];
   if(!shot)return {score:0,headline:'撮影の途中',detail:'撮影した写真　'+shots.length+' / 3 枚',
    tip:shots.length===3?'撮影はできたね。時間内に<br>写真を１枚選んで送ろう。':'まずは３枚撮って、<br>時間内に１枚選んで送ろう。'};
   const sharp=shot.front&&!shot.glare;
   return {score:sharp?2:shot.front||Math.abs(shot.angle)<.9&&!shot.glare?1:0,
    headline:sharp?'カタログに採用！':shot.glare?'反射が惜しい！':'ロゴが見えにくいね',
    detail:(selection+1)+'枚目　'+(shot.front?'正面':Math.abs(shot.angle)>Math.PI/2?'裏向き':'斜め')+'　'+(shot.glare?'反射あり':'反射なし'),
    tip:sharp?'ロゴがくっきり見えるね。<br>光を斜めから当てるのがコツだよ。':shot.glare?'照明が映り込んだら、<br>少し角度を変えてみよう。':'正面のロゴを目印に、<br>箱の両側がそろう瞬間を狙おう。'}
  }
  return {view,paint,pick,commit,suggest,result,betweenRounds:()=>shots.length===3}
 }
})();
