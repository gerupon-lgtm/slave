from pathlib import Path
import base64
import sys
import shutil
import json

root = Path(__file__).resolve().parent
src = root / 'src'
version = '0.11.0'
dest = Path(sys.argv[1]) if len(sys.argv) > 1 else root / 'dist'
dest.mkdir(exist_ok=True, parents=True)

def read(file):
    return (src / file).read_text(encoding='utf-8')

def data(file):
    return base64.b64encode((src / file).read_bytes()).decode()

def write(name, content):
    (dest / name).write_text(content.replace('@VER@',version), encoding='utf-8')

tracks = sorted((src / 'music').glob('*.mp3'))
(dest / 'music').mkdir(exist_ok=True)
for track in tracks:
    shutil.copyfile(track, dest / 'music' / track.name)
html = (read('index.html').replace('@MODEL@',read('model.js')).replace('@DRAW@',read('draw.js'))
        .replace('@CAT@',data('monaka.png')).replace('@HOME@',data('home.png'))
        .replace('@UI@',read('ui.js')+'\n'+read('music.js')+'\n'+read('scene-music.js')+'\n'+read('score.js').replace('@OWL@',data('owl.s16le'))+'\n'+read('purr.js')+'\n'+read('touch-sound.js')+'\n'+read('events.js')))
links = '<link rel="icon" href="./icon.svg?v=@VER@"><link rel="manifest" href="./manifest.webmanifest?v=@VER@">'
register = """if(location.protocol!=='file:' && 'serviceWorker' in navigator)
 navigator.serviceWorker.register('./sw.js?v=@VER@',{scope:'./',updateViaCache:'none'}).catch(()=>{});"""
write('index.html',html.replace('@EMBED@','null').replace('@LINKS@',links).replace('@SW@',register))
for path in ('manifest.webmanifest','sw.js','icon.svg'):
    write(path,read(path))
write('README.md',(root / 'README.md').read_text(encoding='utf-8'))
if len(sys.argv)>2:
    html = html.replace('@EMBED@',json.dumps({p.stem:data(p) for p in tracks}))
    Path(sys.argv[2]).write_text(html.replace('@LINKS@','').replace('@SW@','').replace('@VER@',version), encoding='utf-8')
