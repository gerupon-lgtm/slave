// Read the actual game registry, including dynamically generated events.
// Like daily-test.cjs, run the bundled script without a browser or a real save.
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(process.argv[2], 'utf8');
const script = html.split('<script>')[1].split('</script>')[0];
const nodes = new Map();
const ctx = new Proxy({measureText:()=>({width:42})}, {get:(o,k)=>o[k]??(()=>{})});
const element = () => ({
  style:{}, dataset:{}, getContext:()=>ctx, setAttribute(){}, toDataURL:()=>'',
  getBoundingClientRect:()=>({left:0,top:0,width:360,height:360})
});
const window = {addEventListener(){}};
const env = vm.createContext({
  window, document:{...window, createElement:element, getElementById(id){
    if (!nodes.has(id)) nodes.set(id, element());
    return nodes.get(id);
  }},
  localStorage:{getItem:()=>null, setItem(){}}, Image:class{decode(){}},
  atob, navigator:{}, location:{protocol:'file:'}, performance:{now:()=>0},
  requestAnimationFrame(){}, clearTimeout
});
vm.runInContext(script, env);
const scenes = vm.runInContext('checks.map(({id,name,hint,group})=>({id,name,hint,group}))', env);
if (!scenes.length) throw Error('検証イベントがありません');
const ids = new Set();
for (const scene of scenes) {
  if (Object.values(scene).some(v=>typeof v!=='string'||!v.trim()) ||
      !/^[a-zA-Z0-9_-]+$/.test(scene.id) || ids.has(scene.id)) {
    throw Error('検証イベントの項目不足、ID形式不正または重複 '+JSON.stringify(scene));
  }
  // Classify by what a new game offers, even when older saves retain an item.
  // Restoring a scene only requires removing its ID here. Keep its link stable.
  if (scene.group==='旧・バウンドキャッチボール')
    scene.archive='現行のボール遊びは「猫と下僕とラリーと」です。';
  if (['pillow-open','pillow-floor','pillow-morning','pillow-move','pillow-nap','new-pillow'].includes(scene.id))
    scene.archive='クッションの自動配布は終了しました。旧セーブの持ち物は残ります。';
  ids.add(scene.id);
}
process.stdout.write(JSON.stringify({version:process.argv[3], scenes}, null, 2)+'\n');
