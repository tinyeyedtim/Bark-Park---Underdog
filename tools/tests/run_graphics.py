"""Breaks the graphics on purpose, three times in a row, and checks that every picture comes back and the game goes on.   python run_graphics.py [folder for screenshots] [address] [computer|phone|Xbox]
A pretend Xbox only: how much memory a real one has can only be seen on a real one. The server from tools/serve.py must run on 8091, or give another address as the second argument."""
import sys, io
from playwright.sync_api import sync_playwright
from PIL import Image, ImageChops, ImageStat
out = sys.argv[1] if len(sys.argv) > 1 else None; url = sys.argv[2] if len(sys.argv) > 2 else 'http://localhost:8091/'; fails = []
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; Xbox; Xbox Series X) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36 Edg/140.0.0.0'
def ok(n, v, note=''): print(('PASS ' if v else 'FAIL ') + n, note); v or fails.append(n)
def diff(a, b): return round(sum(ImageStat.Stat(ImageChops.difference(a, b.resize(a.size))).mean) / 3, 2)
INFO = "({score:SKATE.combo.score,left:SKATE.left,state:SKATE.state,x:SKATE.sk.pos.x,w:SKATE.renderer.domElement.width,h:SKATE.renderer.domElement.height,shadow:SKATE.scene.children.find(o=>o.isDirectionalLight).shadow.mapSize.x,views:document.querySelectorAll('#view').length,red:!!document.getElementById('oops')})"
SETUPS = {'computer': (dict(viewport={'width': 1280, 'height': 720}), '?q=1'), 'phone': (dict(viewport={'width': 844, 'height': 390}, device_scale_factor=2, is_mobile=True, has_touch=True), '?q=1'), 'Xbox': (dict(viewport={'width': 1920, 'height': 1080}, user_agent=UA), '')}
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', headless=True, args=['--use-angle=d3d11', '--enable-gpu', '--mute-audio', '--disable-gpu-process-crash-limit', '--disable-domain-blocking-for-3d-apis']); s = b.new_browser_cdp_session()
    for name, (k, q) in SETUPS.items():
        if len(sys.argv) > 3 and name != sys.argv[3]: continue
        c = b.new_context(**k); g = c.new_page(); errs = []; g.on('pageerror', lambda e: errs.append(str(e)[:200])); g.goto(url + q); g.wait_for_function('!!window.SKATE', timeout=30000)
        shot = lambda n: (lambda d: Image.open(io.BytesIO(d)).convert('RGB'))(g.screenshot(**({'path': f'{out}/{name}_{n}.png'} if out else {})))
        back = lambda: (g.wait_for_timeout(200), g.wait_for_function('!SKATE.renderer.getContext().isContextLost()', timeout=20000), g.wait_for_timeout(1600))
        g.evaluate("()=>{SKATE.begin(false);SKATE.combo.score=12345}"); g.wait_for_timeout(1800); g.evaluate("()=>{SKATE.sk.reset({x:-20,z:-3,dx:1,dz:0});SKATE.auto.fn=(s,I)=>{s.vel.set(0,0,0);I.x=I.y=0}}"); g.wait_for_timeout(1500); g.evaluate("()=>{SKATE.input.onPause()}"); g.wait_for_timeout(600)
        a = shot('before'); i = g.evaluate(INFO); D = []; W = []
        for n in (1, 2, 3): s.send('Browser.crashGpuProcess'); back(); D.append(diff(a, shot(f'crash{n}'))); W.append(g.evaluate(INFO)['w'])
        j = g.evaluate(INFO); lim = 6 if name == 'Xbox' else .5
        ok(f'{name}: the same picture after three crashes', max(D) < lim, D); ok(f'{name}: score, clock and place are kept', all(i[z] == j[z] for z in ('score', 'left', 'state', 'x')) and j['state'] == 'paused', [j['score'], round(j['left'], 1), j['state']])
        if name == 'Xbox': ok('Xbox: draws at 1600 x 900 or less, smaller after the second crash', i['w'] * i['h'] <= 1600 * 900 + 3000 and i['shadow'] == 1024 and W[0] == i['w'] > W[1] > W[2] >= 700, [i['w'], *W])
        else: ok(f'{name}: the drawing size is not touched', len({i['w'], *W}) == 1 and i['shadow'] == (2048 if name == 'phone' else 4096), [i['w'], *W, i['shadow']])
        g.evaluate("SKATE.renderer.getContext().getExtension('WEBGL_lose_context').loseContext()"); back(); d = diff(a, shot('newcanvas')); ok(f'{name}: a new canvas when they do not come back', d < lim and g.evaluate(INFO)['views'] == 1, d)
        g.evaluate("document.querySelector('#pause [data-go=resume], #resume')?.click()"); t = g.evaluate(INFO); g.evaluate("()=>{if(SKATE.state==='paused')SKATE.input.onPause()}"); g.wait_for_timeout(2500); j = g.evaluate(INFO); ok(f'{name}: and the game goes on', j['state'] == 'play' and j['left'] < i['left'], [j['state'], round(j['left'], 1)]); ok(f'{name}: no errors', not errs and not j['red'], errs); c.close()
    b.close()
sys.exit(1 if fails else 0)
