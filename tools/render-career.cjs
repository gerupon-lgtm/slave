// Render the two original game cues. MIDI uses 500 ticks per quarter at 120 bpm.
const fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../prototype/src/score.js'),'utf8');
const {careerWave,careerNotes}=new Function('const cueRate=24000;'+source.slice(source.indexOf('const careerNotes='),source.indexOf('function careerChime'))+';return {careerWave,careerNotes}')();
function vlq(x){
 const a=[x&127];while(x>>=7)a.unshift((x&127)|128);return a;
}
for(const id of ['pass','rank']){
 const events=[];
 for(const [t,key,len,v] of careerNotes[id]){
  events.push([t,144,key,Math.round(v*650)],[t+len,128,key,0]);
 }
 const track=[0,255,81,3,7,161,32,0,192,id==='pass'?10:8];
 let last=0;
 for(const [t,...msg] of events.sort((a,b)=>a[0]-b[0])){
  track.push(...vlq(t-last),...msg);last=t;
 }
 track.push(0,255,47,0);
 const midi=Buffer.from([77,84,104,100,0,0,0,6,0,0,0,1,1,244,77,84,114,107,0,0,track.length>>8,track.length&255,...track]);
 const name='career-'+id;
 fs.writeFileSync(path.join(__dirname,'../references/audio',name+'.mid'),midi);
 const wave=careerWave(id),n=wave.length*2,out=Buffer.alloc(44+n);
 out.write('RIFF');out.writeUInt32LE(n+36,4);out.write('WAVEfmt ',8);
 [16,65537,24000,48000,1048578].forEach((x,i)=>out.writeUInt32LE(x,16+i*4));
 out.write('data',36);out.writeUInt32LE(n,40);
 for(let i=0;i<wave.length;i++)out.writeInt16LE(Math.round(32767*wave[i]),44+i*2);
 fs.writeFileSync(path.resolve(process.argv[2]||'.',name+'.wav'),out);
}
