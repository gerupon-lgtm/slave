from pathlib import Path
from runpy import run_path
import base64
import argparse
import shutil
import subprocess
import json
import re

root = Path(__file__).resolve().parent
src = root / 'src'
version = '0.149.0'
karuta_version = '0.11.1'
parser = argparse.ArgumentParser()
parser.add_argument('dest', type=Path, nargs='?', default=root / 'dist')
parser.add_argument('embedded', type=Path, nargs='?')
parser.add_argument('--race', type=Path, help='ネズミ争奪戦の単体版を出力する別フォルダ')
parser.add_argument('--rally', type=Path, help='猫と下僕とラリーとの単体版を出力する別フォルダ')
parser.add_argument('--karuta', type=Path, help='カルタ試作を出力する別フォルダ')
parser.add_argument('--normal',action='store_true',help='個別検証のない通常版を別の保存領域で作成')
args = parser.parse_args()
dest = args.dest
outputs = [p.resolve() for p in (dest, args.race, args.rally, args.karuta) if p]
if len(set(outputs)) != len(outputs):
    parser.error('本編と各単体版には別々のフォルダを指定してください。')
dest.mkdir(exist_ok=True, parents=True)
for guide in ('guide.html','guide.pdf'):
    shutil.copyfile(root / 'guide' / guide, dest / guide)
shutil.copytree(root / 'guide' / 'bonus', dest / 'bonus', dirs_exist_ok=True)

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

karuta_tracks = [src / 'karuta-music' / name for name in ('otetsuki.mp3', 'otetsuki-reading.mp3')]
# Stable kana IDs keep the audio aligned if the deck is reordered.
verses = json.loads(read('karuta-verses.json'))
voices = [src / 'karuta-voice' / f'karuta-{ord(v[0]):x}.mp3' for v in verses]
if len(set(voices)) != len(verses) or any(not p.is_file() for p in voices):
    parser.error('各読み札の先頭のかなに対応する音声を確認してください。')
karuta_tracks.extend(voices)
tracks = sorted((src / 'music').glob('*.mp3')) + karuta_tracks
(dest / 'music').mkdir(exist_ok=True)
for track in tracks:
    shutil.copyfile(track, dest / 'music' / track.name)
# Keep the Japanese holiday snapshot inside both standalone and PWA builds.
holidays = json.loads(read('holidays.json'))
assert holidays['schemaVersion'] == 1 and holidays['recordCount'] == len(holidays['holidays'])
holiday_table = json.dumps(holidays['holidays'], ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')
model = 'const jpHolidays='+holiday_table+';\n'+read('diary.js')+'\n'+read('company.js')+'\n'+read('watch.js')+'\n'+read('calendar.js')+'\n'+read('social.js')+'\n'+read('offer.js')+'\n'+read('fan-mail.js')+'\n'+read('privacy.js')+'\n'+read('nyasa.js')+'\n'+read('fire.js')+'\n'+read('clinic.js')+'\n'+read('finance.js')+'\n'+read('work.js')+'\n'+read('sales-data.js')+'\n'+read('living.js')+'\n'+read('cat-appearance.js')+'\n'+read('jigsaw.js')+'\n'+read('claws.js')+'\n'+read('match.js')+'\n'+read('housing.js')+'\n'+read('branch.js')+'\n'+read('goods.js')+'\n'+read('room-stories.js')+'\n'+read('quiz.js')+'\n'+read('guests.js')+'\n'+read('moments.js')+'\n'+read('daily.js')+'\n'+read('model.js')+'\n'+read('kitchen.js')
drawing = read('cat-expression.js')+'\n'+read('draw.js')+'\n'+read('daily-draw.js')+'\n'+read('stamp-art.js')+'\n'+read('housing-art.js')+'\n'+read('goods-art.js')+'\n'+read('story-art.js')+'\n'+read('quiz-art.js')+'\n'+read('scratch-art.js')+'\n'+read('moment-art.js')+'\n'+read('guest-art.js')+'\n'+read('jigsaw-art.js')+'\n'+read('claw-art.js')+'\n'+read('plane-art.js')+'\n'+read('box-art.js')+'\n'+read('match-art.js')+'\n'+read('kitchen-art.js')
model += ''.join('\n'+read(name+'.js') for name in ('inbox','bulletins','holiday-play','seasons'))
drawing += '\n'+read('television.js').replace('@EKIDEN@',data('ekiden.webp')).replace('@NEKOKICHI@',data('nekokichi.png')).replace('@TV_SPECIAL@',data('television-special.webp')).replace('@TV_SHEET@',data('television.webp'))+'\n'+read('holiday-art.js')+'\n'+read('season-art.js')
phone_and_leisure = '\n'.join(read(name+'.css') for name in ('inbox','bulletins','holiday','jigsaw'))
phone_and_leisure_ui = '\n'.join(read(name+'-ui.js') for name in ('inbox','bulletins','holiday'))
def karuta_page(home=False):
    # The main game supplies its own coat atlas, music and result sounds.
    results = {} if home else {k:data('music/'+k+'.mp3') for k in ('win','lose')}
    return (read('karuta.html').replace('@CAT@','' if home else data('monaka.png'))
            .replace('@KARUTA_PEOPLE@','' if home else data('people.png'))
            .replace('@KARUTA_VERSES@',read('karuta-verses.json').strip())
            .replace('@KARUTA_INTRO@',data('karuta-music/otetsuki-intro.mp3'))
            .replace('@KARUTA_RESULTS@',json.dumps(results))
            .replace('@KARUTA_VER@',version if home else karuta_version))

# Inline the standalone diagram to keep both builds offline and self-contained.
# Deferred scripts must follow the DOM when embedded as inline scripts.
def guide_spec_page():
    folder = root.parent / 'neko-spec'
    def asset(name):
        return (folder / name).read_text(encoding='utf-8')
    page = asset('index.html').replace(' autofocus>', '>')
    icon = base64.b64encode((folder / 'icon.svg').read_bytes()).decode()
    page = re.sub(r'icon\.svg\?v=[\d.]+', 'data:image/svg+xml;base64,' + icon, page)
    css = asset('spec.css')+'\n'+read('guide-spec-frame.css')
    page = re.sub(r'<link rel="stylesheet" href="spec\.css\?v=[\d.]+">', lambda _: '<style>'+css+'</style>', page)
    script = r'<script src="([\w-]+\.js)\?v=[\d.]+" defer></script>'
    scripts = ''.join('<script>'+asset(name)+'</script>' for name in re.findall(script, page))
    profile = '<script type="application/json" id="guideData">@GUIDE_DATA@</script>'
    guide = '<script>'+read('guide-spec-parts.js')+'\n'+read('guide-spec-frame.js')+'</script>'
    return re.sub(script, '', page).replace('</body>', profile+guide+scripts+'</body>')

guide_spec = read('guide-spec.js').replace("'@GUIDE_SPEC@'", json.dumps(
    guide_spec_page(),ensure_ascii=False).replace('<',r'\u003c'))
karuta = read('karuta-home.js').replace("'@KARUTA_PAGE@'", json.dumps(
    karuta_page(True), ensure_ascii=False).replace('<', r'\u003c'))
if args.karuta:
    music = args.karuta / 'music'
    music.mkdir(exist_ok=True, parents=True)
    for track in karuta_tracks:
        shutil.copyfile(track, music / track.name)
    (args.karuta / 'index.html').write_text(karuta_page(), encoding='utf-8')
if args.race:
    # A separate document, with no home UI, storage or service worker.
    race = args.race
    race.mkdir(exist_ok=True,parents=True)
    scripts = [model, drawing, read('dialog.js'), read('music.js'), read('match-effects.js'), read('match-ui.js')]
    page = (read('mouse-race.html').replace('@DIALOG_STYLE@',read('dialog.css')).replace('@GAME@','\n'.join(scripts))
            .replace('@CAT@',data('monaka.png')).replace('@HOME@',data('home.png'))
            .replace('@HAND@',data('hand.png')).replace('@REACTIONS@',data('race-reactions.png'))
            .replace('@AUDIO@',json.dumps({k:data('music/'+k+'.mp3') for k in ('mole','win','lose')})))
    (race / 'index.html').write_text(page.replace('@VER@',version),encoding='utf-8')
# The mirrored site keeps its existing local saves, without the lab entry points.
edition = ('const trialStorage='+json.dumps(not args.normal)+';\n'
           'const testEdition=trialStorage&&(typeof location==="undefined"||location.hostname!=="cat-slave.sikumilab.com");\n')
sales_bundle = run_path(str(src / 'sales/bundle.py'))['bundle'](src)
checks = read('lab.js')+'\n'+read('morning-checks.js')+'\n'+read('career-fixture.js')+'\n'+read('branch-checks.js')+'\n'+read('sales-checks.js')+'\n'+read('clinic-checks.js')+'\n'+read('economy-checks.js')+'\n'+read('judgement.js')+'\n'+read('checks.js') if not args.normal else 'const currentCheck=null;function openCheckLink(){}function checkAction(){return false}'
receive = read('receive.js').replace("'@RECEIVE_VIEW@'",json.dumps(read('receive.html'),ensure_ascii=False))
if args.rally:
    # Share the court, mouse sprite, rules and music player without booting the home.
    args.rally.mkdir(exist_ok=True, parents=True)
    scripts = [read(name+'.js') for name in ('cat-appearance', 'match', 'draw', 'match-art', 'music')]
    music = args.rally / 'music'
    music.mkdir(exist_ok=True)
    for track in ('my-tsurugi.mp3','win.mp3','lose.mp3'):
        shutil.copyfile(src / 'music' / track, music / track)
    page = read('rally.html').replace('@GAME@','\n'.join([*scripts, receive])).replace('@VER@',version)
    (args.rally / 'index.html').write_text(page, encoding='utf-8')
html = (read('index.html').replace('@PEOPLE@',data('people.png')).replace('@DIALOG_STYLE@',read('dialog.css')+'\n'+read('guide-spec.css')+'\n'+read('review.css')+'\n'+read('finance.css')+'\n'+read('watch.css')+'\n'+read('social.css')+'\n'+read('offer.css')+'\n'+read('fan.css')+'\n'+read('nyasa.css')+'\n'+read('fire.css')+'\n'+read('clinic.css')+'\n'+read('work.css')+'\n'+read('branch.css')+'\n'+read('living.css')+'\n'+read('goods-storage.css')+'\n'+read('phone.css')+'\n'+read('card.css')+'\n'+read('care.css')+'\n'+read('camera.css')+'\n'+read('diary.css')+'\n'+phone_and_leisure).replace('@MODEL@',model).replace('@DRAW@',drawing)
        .replace('@REACTIONS@',data('race-reactions.png')).replace('@CAT@',data('monaka.png')).replace('@HOME@',data('home.png')).replace('@HAND@',data('hand.png'))
        .replace('@UI@',read('dialog.js')+'\n'+read('screen.js')+'\n'+edition+read('ui.js')+'\n'+read('claw-ui.js')+'\n'+read('help.js')+'\n'+read('goods-ui.js')+'\n'+read('housing-ui.js')+'\n'+read('branch-ui.js')+'\n'+read('finance-ui.js')+'\n'+read('company-ui.js')+'\n'+read('watch-ui.js')+'\n'+read('calendar-ui.js')+'\n'+read('social-ui.js')+'\n'+read('offer-ui.js')+'\n'+read('fan-ui.js')+'\n'+read('privacy-ui.js')+'\n'+read('nyasa-ui.js')+'\n'+read('fire-ui.js')+'\n'+read('clinic-ui.js')+'\n'+read('work-ui.js')+'\n'+read('sales-ui.js')+'\n'+read('work-art.js')+'\n'+read('living-ui.js')+'\n'+read('welcome.js')+'\n'+read('kitchen-ui.js')+'\n'+read('diary-art.js')+'\n'+read('diary-ui.js')+'\n'+read('phone.js')+'\n'+read('journal.js')+'\n'+guide_spec+'\n'+read('camera.js')+'\n'+read('moment-ui.js')+'\n'+read('guest-ui.js')+'\n'+read('match-effects.js')+'\n'+read('jigsaw-ui.js')+'\n'+read('match-ui.js')+'\n'+read('daily-ui.js').replace('@RANK@',promotion())+'\n'+read('music.js')+'\n'+read('scene-music.js')+'\n'+read('score.js').replace('@OWL@',data('owl.s16le'))+'\n'+read('purr.js')+'\n'+read('touch-sound.js').replace('@PISTOL@',data('pistol.s16le')).replace('@ESCAPE_A@',data('escape-a.s16le')).replace('@TORO_C@',data('toro-c.s16le'))+'\n'+checks+'\n'+read('credits.js')+'\n'+read('review.js')+'\n'+read('shadows.js')+'\n'+receive+'\n'+karuta+'\n'+sales_bundle+'\n'+phone_and_leisure_ui+'\n'+read('events.js')))
links = '<link rel="icon" href="./icon.svg?v=@VER@"><link rel="manifest" href="./manifest.webmanifest?v=@VER@">'
register = read('update.js')
if not args.normal:
    lab_style = '\n'.join(read(name) for name in ('lab.css','lab-options.css','check-list.css'))
    html = html.replace('</style>',lab_style+'\n</style>',1)
write('index.html',html.replace('@EMBED@','null').replace('@LINKS@',links).replace('@SW@',register))
# The test site's scene finder reads this catalog directly from cat-days/.
catalog = dest / 'scenes.json'
if args.normal:
    catalog.unlink(missing_ok=True)
else:
    result = subprocess.check_output(
        ['node', root / 'export-scenes.cjs', dest / 'index.html', version])
    catalog.write_bytes(result)
for path in ('manifest.webmanifest','sw.js','icon.svg'):
    content = read(path).replace('@MUSIC_FILES@', json.dumps(['music/'+p.name for p in tracks]))
    write(path,content.replace('sikumilab-cat-days-','sikumilab-public-days-') if args.normal else content)
write('README.md',(root / 'README.md').read_text(encoding='utf-8'))
if args.embedded:
    html = html.replace('@EMBED@',json.dumps({p.stem:data(p) for p in tracks}))
    args.embedded.write_text(html.replace('@LINKS@','').replace('@SW@','').replace('@VER@',version), encoding='utf-8')
