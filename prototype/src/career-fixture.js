// Validation edition only. Caller owns the day, clock, home and wallet.
// Use the same ten-shift closes as real play, without touching a real save.
function careerFixture(v,grades='SS',warn=false){
 const rows={
  S:[['sales',3],['proof',2],['pitch',3]],
  A:[['memo',1],['proof',1]], // 2/4: two personal assignments, exactly 50%.
  B:[['memo',0]],C:[['memo',-1]],
  D:[['sales',-2],['demo',-2]]
 };
 const schedule=warn?['memo','proof','pitch']:null;
 const sample={day:v.day-(warn?4:grades.length*14),work:freshWork()};
 if(sample.day<1)throw Error('勤務記録の準備に必要な日数が足りません');
 for(let period=0;period<(warn?1:grades.length);period++){
  const jobs=warn?[]:rows[grades[period]];
  if(!jobs)throw Error('不明な査定');
  for(let i=0;i<(warn?4:14);i++){
   if(workInfo(sample).duty){
    sample.work.engaged=true;
    if(warn&&(i===0||i===1||i===3))careerRecord(sample,schedule.shift(),0,true);
    if(!warn&&(i===0||i===2||i===4)&&jobs[i/2])careerRecord(sample,...jobs[i/2]);
   }
   sample.work=nextWork(sample);sample.day++;
  }
 }
 delete sample.work.sales;
 v.work=sample.work;
 return v;
}
