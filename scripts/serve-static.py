"""Serve an Expo static export locally with extensionless route fallbacks for browser tests."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1] / 'dist'


class ExportHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def translate_path(self, path: str) -> str:
        relative = unquote(urlsplit(path).path).lstrip('/')
        candidate = (ROOT / relative).resolve()
        if not candidate.is_relative_to(ROOT):
            return str(ROOT / '__not_found__')
        if not candidate.suffix:
            candidate = candidate.with_suffix('.html')
        return str(candidate)

    def log_message(self, _format: str, *_args) -> None:
        return


if __name__ == '__main__':
    if not ROOT.is_dir():
        raise SystemExit('Build the Expo web export before starting the static test server.')
    ThreadingHTTPServer(('127.0.0.1', 8082), ExportHandler).serve_forever()
