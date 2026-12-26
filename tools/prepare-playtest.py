"""Build two disposable, local-only Q46 sessions. No game or survey data is read."""
import argparse
import hashlib
import re
import secrets
import subprocess
import sys
import tarfile
import tempfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BASE = "3a15466c1ff068fa3b1c29cee3a34866fce38dee"
AUDIO = "references/audio/下僕の日常_称号昇格_C7B.wav"


def replace_once(html, original, replacement):
    if html.count(original) != 1:
        raise ValueError(f"試遊用の置換箇所を確認してください。{original}")
    return html.replace(original, replacement)


def build(root, temp, label, session):
    script = root / "prototype/build.py"
    version = re.search(r"^version = '([0-9.]+)'$", script.read_text(encoding="utf-8"), re.M)[1]
    if label == "A" and version != "0.109.4":
        raise ValueError("比較元の版を確認してください。")
    page = temp / f"{label}.html"
    subprocess.run([sys.executable, "-B", script, temp / label, page, "--normal"],
                   cwd=temp, check=True)
    html = page.read_text(encoding="utf-8")
    # Identify the exact input before adding participant-specific storage keys.
    fingerprint = hashlib.sha256(html.encode()).hexdigest()[:16]
    html = replace_once(html, "'sikumilab.cat-days.home.1'", f"'cat-days.playtest.{session}.{label}'")
    html = replace_once(html, "settings.litterIndex=drawLitterIndex();", "settings.litterIndex=0;")
    # Both versions use the same adoption routine. Fix the draws ONLY for this
    # synchronous call, including initial traits, appetite and first visitors.
    adopt = "adoptKitten(draftName,choiceId,playerGender,meetingSex(choiceId))"
    html = replace_once(html, "const home=" + adopt + ";", """const home=(()=>{
    const original=Math.random;
    let seed=1094;
    try{
      Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      return """ + adopt + """;
    }finally{Math.random=original}
  })();""")
    # Ordinary game controls stay intact. Suppress external navigation and
    # sharing for these temporary copies, even when a device supports web share.
    html = replace_once(html, "function exportMedia(video,share){", """function exportMedia(video,share){
  if(share){
    $(video?'movieStatus':'photoStatus').textContent='比較試遊では外部に共有できません。';
    return;
  }""")
    html = replace_once(html, """const link=(url,label)=>'<a href="'+url+'" rel="noopener noreferrer" target="_blank">'+label+'</a>';""",
                        "const link=(url,label)=>label;")
    html = replace_once(html, "<title>", f"<title>比較試遊 {label} ・ ")
    print(f"{label}   v{version}   SHA-256 先頭16桁 {fingerprint}")
    return html.encode()


def prepare(session):
    with tempfile.TemporaryDirectory(prefix="cat-days-q46-") as tmp:
        temp = Path(tmp)
        archive = temp / "base.tar"
        subprocess.run(["git", "archive", f"--output={archive}", BASE, "prototype", AUDIO],
                       cwd=ROOT, check=True)
        with tarfile.open(archive) as source:
            source.extractall(temp / "base", filter="data")
        return {f"/{session}/{label}": build(root, temp, label, session)
                for label, root in (("A", temp / "base"), ("B", ROOT))}


class Game(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        page = self.server.pages.get(self.path)
        if not page:
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(page)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Permissions-Policy", "web-share=()")
        self.send_header("Content-Security-Policy",
                         "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; "
                         "img-src data: blob:; media-src data: blob:; frame-src blob: data: 'self'; "
                         "form-action 'none'; base-uri 'none'; frame-ancestors 'none'")
        self.end_headers()
        self.wfile.write(page)


def main():
    parser = argparse.ArgumentParser(description="Q46 比較試遊。１人ごとに起動し直してください。")
    parser.add_argument("--port", type=int, default=0, help="USB転送時などのローカルポート。省略時は自動")
    args = parser.parse_args()
    session = secrets.token_hex(8)
    pages = prepare(session)
    with ThreadingHTTPServer(("127.0.0.1", args.port), Game) as server:
        server.pages = pages
        for path in pages:
            print(f"{path[-1]}   http://127.0.0.1:{server.server_port}{path}")
        print("試遊専用のプライベートウィンドウで開きます。終了は Ctrl+C。", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
