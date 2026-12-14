"""Serve only this game, on the loopback interface."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os, webbrowser

class GameFiles(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.css': 'text/css'}

if __name__ == '__main__':
    os.chdir(Path(__file__).resolve().parent)
    try:
        server = ThreadingHTTPServer(('127.0.0.1', 8736), GameFiles)
    except OSError:
        server = ThreadingHTTPServer(('127.0.0.1', 0), GameFiles)
    with server:
        url = f'http://127.0.0.1:{server.server_port}/'
        print(url, '  Ctrl+C to stop')
        webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
