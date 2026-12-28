// The ordinary game's sales desk, with an isolated home and a fixed entry point.
function addSalesChecks(add){
 function home(v){
  v.day=36;v.clock=(35*24+7)*3600;v.diary.mornings=35;v.catId=1;
 }
 for(const [id,label] of Object.entries({...salesTitles,warning:'全件お任せの予告'})){
  add('job-'+id,label,id==='warning'?'今期４件目。これまでの３件はお任せで、今は−３点です。':
   '速さを選んで始めます。結果を見たら勤務に戻り、スマホの「仕事」で業績を確認できます。',v=>{
   home(v);
   if(id==='warning'){
    careerFixture(v,'',true);
    for(const job of v.work.career.jobs)job.points=-1;
   }
   else v.work=freshWork();
   v.work.switched=['sales','flow','memo','meet','load','demo'].includes(id);
   workBegin(v,true);workAdvance(v,600);
   const p=salesInit(v);p.week=27;
   const j=salesPlan(v);
   Object.assign(j,{id:id==='warning'?'order':id,at:600,cameo:!v.work.desk.office,special:false});
   salesOffer(v);
  });
 }
 add('job-recovery','昇進の遅れを取り戻す','勤務実績23日、今期３点。私用で１日遅れた昇進と次の賞与を確認できます。',v=>{
  home(v);careerFixture(v,'AS');
  v.work.service=23;v.work.slot=3;v.work.accrued=3;
  v.work.delayed=v.work.career.personal=1;
  v.work.career.jobs=[{day:35,kind:'sales',points:3,delegated:false}];
 });
 add('job-manager','責任者の初仕事','後輩の見積もりを確認します。本社報告のある日は、自由時間が１時間短くなります。',v=>{
  home(v);careerFixture(v);v.work.slot=1;
  if(!careerAppoint(v,3))throw Error('着任');
  workBegin(v,true);workAdvance(v,600);
  Object.assign(salesPlan(v),{id:'sales',at:600});
  salesOffer(v);
 });
 for(const [id,label,grades] of [['review','業績と査定の内訳','AS'],['lead','二階級特進の打診','SS'],
  ['support','地方営業所の応援','AA'],['poor','へき地への転勤','DD']]){
  add('job-'+id,label,id==='review'?'査定を開いて、担当と賞与の内訳を確認できます。':'上司の打診から条件を見て、物件を内見できます。',v=>{
   home(v);careerFixture(v,grades);
   if(id!=='review')branchTrial(v,id);
  });
 }
}
function openSalesCheck(key){
 if(key==='job-review'||key==='job-recovery')return salesReviews();
 if(['job-lead','job-support','job-poor'].includes(key))return estateAction('estate-transfer');
 if(key==='job-warning')return salesShortcut(s.work.sales.job);
 openSales();
}
