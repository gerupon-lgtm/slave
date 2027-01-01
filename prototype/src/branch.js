// One active conversation. Returning to the phone restores the chosen role,
// property and room, but the employee has not accepted until the final prompt.
const branchKinds=['regular','poor','support','lead'];
const branchSteps=['intro','conditions','homes','visit','confirm','letter'];
function branchStart(kind){
 return {kind,step:'intro',manager:false,grade:-1,to:'',room:0};
}
function branchLocal(b){return !!b.branch&&b.branch.kind!=='regular'}
function branchGrade(v){return workRanks.indexOf(workInfo(v).rank)}
function branchTarget(t){return Math.min(4,t.grade+(t.manager?2:0))}
function branchResidence(b,id){
 return branchLocal(b)&&id==='house'?ruralHouse:residences[id];
}
function branchCheck(v){
 const b=wallet(v);
 if(v.relocation||!workInfo(v).duty||v.day<(b.nextOffer??3))return;
 // An unopened, generic notice can be replaced by a real recommendation.
 // Once the player opened it (including 保留), never replace that conversation.
 if(b.branch||careerInfo(v).manager)return;
 const kind=b.rural?'':careerRecommendation(v);
 if(kind){
  v.budget={...b,offer:v.day,branch:branchStart(kind)};
 }else if(!b.offer&&(b.nextOffer||b.count||workInfo(v).service>=2)){
  v.budget={...b,offer:v.day};
 }
}
function branchBlock(v){
 if(workDesk(v))return '荷造りは仕事を終えてからにしよう。';
 if(!fireEmployed(v)||privacyRequired(v))return '先に今の予定を確認しよう。';
 return housingBlock(v);
}
function branchChoose(v,action,arg){
 const b=wallet(v);
 if(!b.offer||v.relocation||!fireEmployed(v)||privacyRequired(v))return false;
 const t=b.branch??branchStart('regular');
 const grade=branchGrade(v);
 if(action==='open'){
  v.budget={...b,branch:t};
  if(t.grade>=0&&t.grade!==grade)Object.assign(t,branchStart(t.kind),{step:'conditions'});
  return true;
 }
 if(!b.branch||t.step==='letter')return false;
 if(action==='decline')return declineTransfer(v);
 if(action==='conditions'&&['intro','homes'].includes(t.step)){
  if(t.grade!==grade)Object.assign(t,branchStart(t.kind));
  t.step='conditions';
 }else if(t.grade>=0&&t.grade!==grade){
  Object.assign(t,branchStart(t.kind),{step:'conditions'});
 }else if(action==='select'&&t.step==='conditions'){
  if(arg!=='same'&&(arg!=='lead'||t.kind!=='lead'))return false;
  Object.assign(t,{step:'homes',grade,manager:arg==='lead'});
 }else if(action==='homes'&&t.step==='visit'){
  Object.assign(t,{step:'homes',to:'',room:0});
 }else if(action==='view'&&t.step==='homes'&&properties(v,true).includes(arg)){
  Object.assign(t,{step:'visit',to:arg,room:0});
 }else if(action==='room'&&t.step==='visit'&&residences[t.to].rooms[Number(arg)]){
  t.room=Number(arg);
 }else if(action==='confirm'&&t.step==='visit'){
  t.step='confirm';
 }else if(action==='visit'&&t.step==='confirm'){
  t.step='visit';
 }else if(action==='accept'&&t.step==='confirm'){
  if(branchBlock(v)||!beginRelocation(v,t.to,'transfer'))return false;
  // The booking, letter and the first packing stage are saved together.
  // Money, address and salary change only on successful arrival.
  t.step='letter';
  note(v,'辞令　'+(branchLocal(b)?'猫ヶ岳営業所':'新しい営業所')+'へ転勤。'+
   (t.manager?workRanks[branchTarget(t)]+'として立て直しを任された。':''));
 }else return false;
 return true;
}
function branchArrive(v,j){
 const b=wallet(v),t=b.branch;
 delete b.companyHouse;
 if(j.reason==='transfer'){
  if(branchLocal(b)){
   b.rural=b.companyHouse=true;
   if(t.manager)careerAppoint(v,branchTarget(t));
  }else delete b.rural;
 }
 for(const r of v.closet?.items||[])routeParcel(v,r);
 delete b.branch;
}
function validBranch(v){
 const b=wallet(v),t=b.branch,j=v.relocation;
 if(b.heldOffer!==undefined&&(!Number.isInteger(b.heldOffer)||b.heldOffer<1||b.heldOffer>v.day))return false;
 if(b.rural!==undefined&&b.rural!==true)return false;
 if(b.companyHouse!==undefined&&(!b.rural||b.companyHouse!==true||homeId(v)!=='house'))return false;
 if(t===undefined)return true;
 if(!b.offer||!t||typeof t!=='object'||Array.isArray(t)||Object.keys(t).length!==6||
   !branchKinds.includes(t.kind)||!branchSteps.includes(t.step)||typeof t.manager!=='boolean'||
   !Number.isInteger(t.grade)||t.grade< -1||t.grade>4||typeof t.to!=='string'||
   !Number.isInteger(t.room)||t.room<0||t.manager&&(t.kind!=='lead'||!v.work)||b.rural&&branchLocal(b))return false;
 if(t.grade<0&&(!['intro','conditions'].includes(t.step)||t.manager)||t.grade>=0&&t.step==='intro')return false;
 if(['visit','confirm','letter'].includes(t.step)){
  if(!properties(v,true).includes(t.to)||t.room>=residences[t.to].rooms.length)return false;
 }else if(t.to||t.room!==0)return false;
 if(t.step==='letter'&&(!j||j.reason!=='transfer'||j.to!==t.to||!oldSteps.includes(j.stage)))return false;
 return !j||j.reason!=='transfer'||t.step==='letter';
}
