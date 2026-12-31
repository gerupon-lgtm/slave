// Keep the table and its timing independent of the room. Only a completed
// nine-card game earns a diary entry and a place in the play menu.
function openKaruta(){
 const invited=dojoOffer(s)==='karuta';
 if(!freeRoom(s)||s.relocation||s.quiz||s.visit||s.chore||s.finger||inLap(s)||
    !(invited||menu==='playMenu'&&replayChoices().includes('karuta')))return;
 stopActivity(s);stopBuzz();keys.clear();press=null;s.target=null;s.action='';
 save();
 display('karuta','<iframe id="karutaFrame" title="猫あるあるカルタ" allow="autoplay"></iframe>');
 const frame=$('karutaFrame'),owner=s;
 const active=()=>s===owner&&menu==='karuta'&&frame.isConnected;
 let playing=false;
 frame.karutaHome={
  name:s.name,title:karutaTitle(s),coat:s.coatId&&s.coatId!==defaultCoat?coatFor(s.coatId):null,
  people:peopleSheet,ownerColumn:ownerColumn(ownerGender(s)),
  sheet:coatSheet(coatFor(s.coatId)),settings,trial:!!trial,guardTrial:!!trial&&currentCheck?.id==='karuta-guard',
  toggleSound:toggleMaster,
  track:key=>music.voice(({normal:'otetsuki',reading:'otetsuki-reading'})[key]||key),
  begin(){
   if(!active())return;
   playing=true;unlockSongs('otetsuki');
  },
  workTime(dt){
   if(!active()||!playing||!homeShift(owner)||document.hidden)return '';
   homeClock(owner,dt*wallRate,true);
   return clockMark(owner.clock)+'　'+homeLabel(owner);
  },
  finish(me,cat){
   if(!active()||!playing||me+cat!==9)return false;
   playing=false;
   const first=!experiencedGames(s).includes('karuta');
   recordKaruta(s,me,cat);unlockSongs(me>cat?'win':'lose');save();
   return first&&!trial;
  },
  exit(){
   if(!active())return;
   close();save();hud();
   setTimeout(()=>frame.remove(),170);
  }
 };
 frame.srcdoc='@KARUTA_PAGE@';
}
