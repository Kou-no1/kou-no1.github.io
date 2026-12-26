"""Serve only the catalog under test; no production traffic or browser packages."""
import functools
import http.server
import re
import shutil
import subprocess
import tempfile
import threading
from pathlib import Path

with tempfile.TemporaryDirectory() as tmp:
    root = Path(tmp)
    for file in ["index.html", "portal/_tests/history.html", "portal/styles.css",
                 "portal/recent-launch.js", "portal/home.js", "portal/hero-video.js",
                 "portal/catalog-filters.mjs", "portal/search-core.mjs"]:
        (root / file).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy(file, root / file)
    # Keep app/guide navigation and history tests entirely on the fixture server.
    home = root / "index.html"
    home.write_text(re.sub(r'(<a class="(?:launch|how)"[^>]* href=")https://', r'\1/away.html?dest=', home.read_text()))
    (root / "away.html").write_text("<title>Test destination</title>")

    class Handler(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass

    handler = functools.partial(Handler, directory=tmp)
    with http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        addr = f"http://127.0.0.1:{server.server_port}/portal/_tests/history.html"
        chrome = subprocess.run(["google-chrome", "--headless", "--disable-gpu",
                                 "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1",
                                 "--virtual-time-budget=12000", "--dump-dom", addr],
                                check=True, text=True, stdout=subprocess.PIPE, timeout=60)
        server.shutdown()
        assert '<pre id="result">History passed</pre>' in chrome.stdout, chrome.stdout[:400]
        print("375px URL, selection, reload, disclosure and return navigation passed")
