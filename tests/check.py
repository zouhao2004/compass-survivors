import http.server, threading, os, subprocess, tempfile, pathlib, sys, shutil
root=pathlib.Path(__file__).resolve().parents[1]
os.chdir(root)
done=threading.Event()
results=[]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
    def do_POST(self):
        if self.path!='/report': return self.send_error(404)
        results.append(self.rfile.read(min(int(self.headers['Content-Length']),1024)).decode())
        self.send_response(204);self.end_headers();done.set()
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=server.serve_forever,daemon=True).start()
chrome=next(x for x in [r'C:\Program Files\Google\Chrome\Application\chrome.exe',r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',shutil.which('chromium'),shutil.which('google-chrome')] if x and os.path.exists(x))
for page in sys.argv[1:] or ['tests/core.html','tests/stats.html','tests/ui.html','tests/weapons.html','tests/case.html','tests/shop.html','tests/desk.html','tests/boss.html','tests/campaign.html','tests/run.html','tests/audit.html','tests/visual.html','tests/content.html']:
    with tempfile.TemporaryDirectory() as d:
        cmd=[chrome,'--headless','--disable-gpu','--no-first-run','--disable-background-networking','--user-data-dir='+d,'--virtual-time-budget=3500','--window-size='+os.environ.get('COMPASS_WINDOW','1440,810')]
        if page in ('live','stress','perf','tests/visual.html','load300'):
            done.clear();results.clear()
            cmd.remove('--virtual-time-budget=3500')
            target={'tests/visual.html':page,'load300':'tests/load300.html','perf':'tests/perf.html'}.get(page,f'tests/live.html?arena&{page}')
            cmd.append(f'http://127.0.0.1:{server.server_port}/'+target)
            with subprocess.Popen(cmd,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL) as process:
                try:
                    assert done.wait(20), 'No browser report'
                    print(results[0]);assert results[0].startswith('PASS')
                finally:
                    process.terminate()
            continue
        shot=page.startswith('shot:')
        if shot:
            name='compass-desk.png' if page.endswith('?desk') else 'compass-items.png' if page.endswith('?bag') else 'compass-case.png' if page.endswith('?case') else 'compass-geometry.png' if page.endswith('?fight') else 'compass-upgrades.png'
            if page.endswith('run.html?report'): name='compass-report.png'
            if 'visual.html?' in page:
                suffix=page.rsplit('?',1)[1]
                assert suffix in ('menu','guide','settings','help','combat')
                name='compass-art-'+suffix+'.png'
            if 'campaign.html?' in page:
                suffix=page.rsplit('?',1)[1]
                assert suffix in ('eraser','storm','exam','finale','report','defeat')
                name='compass-'+suffix+'.png'
            cmd+=['--screenshot='+str(root.parent/name)];page=page[5:]
        else: cmd+=['--dump-dom']
        res=subprocess.run(cmd+[f'http://127.0.0.1:{server.server_port}/'+page],capture_output=True,timeout=35,check=True)
        if not shot:
            text=res.stdout.decode('utf-8','replace')
            print(text if os.environ.get('COMPASS_FULL') else text[:500])
            if 'tests/balance.html' in page and ('PASS WON' in text or 'FAIL LOST' in text or 'FAIL TIMEOUT' in text):
                assert 'PASS WON' in text
            else:
                assert '<body>PASS' in text
