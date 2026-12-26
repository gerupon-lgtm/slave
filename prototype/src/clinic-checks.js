// Isolated entries use the same steps, down to finding and checking the pill.
function clinicTrial(v,id){
 v.nature='sensitive';v.target=null;
 const run=actions=>actions.every(key=>clinicChange(v,key));
 if(id==='again')return run(['check','sofa','force','consult','return','finish','check']);
 if(id==='floor')return run(['watch','bed','prepare','sofa','force','consult','return','offer']);
 return clinicStart(v,id);
}
