from pathlib import Path
import base64
import sys
import shutil
import json

root = Path(__file__).resolve().parent
src = root / 'src'
version = '0.53.0'
dest = Path(sys.argv[1]) if len(sys.argv) > 1 else root / 'dist'
dest.mkdir(exist_ok=True, parents=True)

def read(file):
    return (src / file).read_text(encoding='utf-8')

def data(file):
    return base64.b64encode((src / file).read_bytes()).decode()

def write(name, content):
    (dest / name).write_text(content.replace('@VER@',version), encoding='utf-8')

# Approved C7-B cue, downmixed to the same sample format as the owl.
def promotion():
    import wave, struct
    path = root.parent / 'references/audio/下僕の日常_称号昇格_C7B.wav'
    with wave.open(str(path), 'rb') as sound:
        assert (sound.getnchannels(),sound.getsampwidth(),sound.getframerate()) == (2,2,48000)
        samples = struct.iter_unpack('<hhhh',sound.readframes(sound.getnframes()))
        pcm = b''.join(struct.pack('<h',sum(pair)//4) for pair in samples)
    return base64.b64encode(pcm).decode()

tracks = sorted((src / 'music').glob('*.mp3'))
(dest / 'music').mkdir(exist_ok=True)
for track in tracks:
    shutil.copyfile(track, dest / 'music' / track.name)
html = (read('index.html').replace('@MODEL@',read('cat-appearance.js')+'\n'+read('match.js')+'\n'+read('housing.js')+'\n'+read('room-stories.js')+'\n'+read('quiz.js')+'\n'+read('moments.js')+'\n'+read('daily.js')+'\n'+read('model.js')+'\n'+read('kitchen.js')).replace('@DRAW@',read('cat-expression.js')+'\n'+read('draw.js')+'\n'+read('daily-draw.js')+'\n'+read('stamp-art.js')+'\n'+read('housing-art.js')+'\n'+read('story-art.js')+'\n'+read('quiz-art.js')+'\n'+read('moment-art.js')+'\n'+read('match-art.js')+'\n'+read('kitchen-art.js'))
        .replace('@REACTIONS@',data('race-reactions.png')).replace('@CAT@',data('monaka.png')).replace('@HOME@',data('home.png')).replace('@HAND@',data('hand.png'))
        .replace('@UI@',read('ui.js')+'\n'+read('housing-ui.js')+'\n'+read('welcome.js')+'\n'+read('kitchen-ui.js')+'\n'+read('journal.js')+'\n'+read('camera.js')+'\n'+read('moment-ui.js')+'\n'+read('match-effects.js')+'\n'+read('match-ui.js')+'\n'+read('daily-ui.js').replace('@RANK@',promotion())+'\n'+read('music.js')+'\n'+read('scene-music.js')+'\n'+read('score.js').replace('@OWL@',data('owl.s16le'))+'\n'+read('purr.js')+'\n'+read('touch-sound.js').replace('@PISTOL@',data('pistol.s16le')).replace('@ESCAPE_A@',data('escape-a.s16le')).replace('@TORO_C@',data('toro-c.s16le'))+'\n'+read('checks.js')+'\n'+read('events.js')))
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
