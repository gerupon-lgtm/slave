"""Assemble the self-contained sales desk. No server URLs or extra files at runtime."""
import base64
import json
from pathlib import Path


def bundle(src):
    src = Path(src)
    here = src / 'sales'

    def encoded(path):
        return base64.b64encode(path.read_bytes()).decode('ascii')

    def files(names, ext):
        return '\n'.join((here / (name + ext)).read_text(encoding='utf-8')
                         for name in names.split())

    games = 'call flow route extra ink meet cost load photo inspect demo pitch'
    tracks = {name: encoded(src / 'music' / (name + '.mp3'))
              for name in ('complete', 'failure', 'quiz-correct', 'quiz-incorrect')}
    tracks.update({name: encoded(src / 'music' / (name + '.mp3')) for name in ('sales', 'proof')})
    assets = {
        'tracks': tracks,
        'room': 'data:image/png;base64,' + encoded(here / 'room.png'),
        'style': files('base ' + games, '.css'),
        'styles': {k: files(k, '.css') for k in ('trade', 'proof')},
        'shared': files('shift-clock overlay', '.css'),
        'code': files('common audio art clock visitor ' + games + ' catalog trade flyer bank pencil proof desk', '.js')
    }
    # The outer document and the isolated sales desk each have one script.
    payload = json.dumps(assets, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')
    return files('host', '.js').replace('/*desk-data*/', payload)
