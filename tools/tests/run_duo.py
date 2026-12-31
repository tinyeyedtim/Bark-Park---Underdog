"""Two players, one screen, with two pretend controllers. python tools/tests/run_duo.py URL [join|free|battle]
The parts do not need each other, so they can run side by side (two at a time)."""
import sys, os
from playwright.sync_api import sync_playwright
url = sys.argv[1]; part = sys.argv[2] if len(sys.argv) > 2 else 'all'; bad = 0; SH = os.environ.get('SHOTS')
def ok(name, good, info=''):
    global bad; bad += not good; print(('ok   ' if good else 'FAIL ') + name + ('' if good else f'  {info}'), flush=True)
PADS = '''window.PADS=[0,1].map(i=>({index:i,id:'Xbox pad '+i,connected:i<(window.N??2),mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}));navigator.getGamepads=()=>PADS.map(p=>p.connected?p:null)'''
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', headless=True, args=['--use-angle=d3d11', '--enable-gpu', '--mute-audio'])
    def page(w, h, n=2, touch=True, scenes=False):
        c = b.new_context(viewport={'width': w, 'height': h}, has_touch=touch, is_mobile=touch); g = c.new_page(); g.errs = []; g.on('pageerror', lambda e: g.errs.append(str(e)[:300])); g.on('console', lambda m: m.type == 'error' and g.errs.append(m.text[:300])); g.add_init_script(f'window.N={n};' + PADS)
        g.goto(url + '?q=0'); g.wait_for_function('!!window.SKATE', timeout=30000); return g
    def tap(g, i, k): g.evaluate('([i,k])=>{const q=PADS[i].buttons[k];q.pressed=true;q.value=1}', [i, k]); g.wait_for_timeout(70); g.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))"); g.evaluate('([i,k])=>{const q=PADS[i].buttons[k];q.pressed=false;q.value=0}', [i, k]); g.wait_for_timeout(70); g.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
    def phase(g, w, t=30000): g.wait_for_function("w=>SKATE.two.phase===w", arg=w, timeout=t)
    H = "SKATE.two.frames[%d].contentWindow.SKATE"
    TAKE = "(()=>{const S=%s,b=S.fx.boneAt;S.sk.pos.set(b.x,b.y-.5,b.z);S.sk.mode='air';S.sk.vel.set(0,0,0)})()"
    if part in ('all', 'join'):
        # always in the menu, and controllers can join one at a time
        g = page(844, 390, 0); hint = lambda: g.inner_text('#duoHint'); ok('no controllers: the 2 Players button is there', g.is_visible('#duoBtn')); SH and g.screenshot(path=SH + '/duo_title.jpg', type='jpeg'); g.click('#duoBtn'); g.wait_for_timeout(200)
        ok('it opens and asks for two controllers', g.is_visible('#duo') and 'Connect two' in hint(), hint()); SH and g.screenshot(path=SH + '/duo_none.jpg', type='jpeg')
        g.evaluate('PADS[0].buttons[0].pressed=PADS[0].connected=true'); g.wait_for_timeout(120); ok('the press that wakes a controller also joins, but is not a ready', g.evaluate('SKATE.two.slots[0].pad===0&&!SKATE.two.slots[0].ready')); ok('it asks for the second one', '1 controller found' in hint(), hint()); g.evaluate('PADS[0].buttons[0].pressed=false'); SH and g.screenshot(path=SH + '/duo_one.jpg', type='jpeg'); g.wait_for_timeout(100)
        tap(g, 0, 0); ok('one player alone does not start', g.evaluate("SKATE.two.slots[0].ready&&SKATE.two.phase===''")); g.evaluate('PADS[1].connected=true'); g.wait_for_timeout(100); tap(g, 1, 0); ok('the second one joins', g.evaluate('SKATE.two.slots[1].pad') == 1 and 'found' not in hint(), hint())
        g.evaluate('PADS[1].connected=false'); g.wait_for_timeout(120); ok('one leaves: the screen waits for it', g.is_visible('#duo') and g.inner_text('#duo1 b') == 'Press a button' and '1 controller found' in hint()); g.click('#duo [data-act=duoMenu]'); ok('Back goes to the menu', g.is_visible('#title'))
        for k in ('Enter', 'Escape', 'Backspace'): g.focus('#duoBtn'); g.keyboard.press('Enter'); g.wait_for_timeout(80); a = g.is_visible('#duo'); g.keyboard.press(k); g.wait_for_timeout(80); ok(f'keyboard: {k} leaves again', a and g.is_visible('#title'))
        ok('no errors while joining', not g.errs, g.errs[:3]); g.context.close()
        g = page(667, 375, 0); g.click('#duoBtn'); g.wait_for_timeout(100); r = g.evaluate("[...document.querySelectorAll('#duo button,#duo p,#duo .pair>*')].filter(e=>e.offsetParent).map(e=>e.getBoundingClientRect()).filter(r=>r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1).length"); ok('the empty join screen fits a small phone', r == 0, r); g.context.close()
    def go(g, mode):   # both join, pick the mode, both ready, player 1 takes the map
        g.click('#duoBtn'); g.wait_for_timeout(100); tap(g, 0, 0); tap(g, 1, 0); tap(g, 0, 15)
        while mode not in g.inner_text('#duoMode').lower(): tap(g, 0, 2)
        tap(g, 0, 0); tap(g, 1, 0); g.wait_for_timeout(200); ok(f'{mode}: both ready, player 1 picks the map', g.is_visible('#parks')); SH and g.screenshot(path=SH + f'/duo_pick_{mode}.jpg', type='jpeg'); g.locator('#grid button').first.focus(); tap(g, 0, 0); phase(g, 'play', 40000); g.wait_for_timeout(900)
    if part in ('all', 'free'):
        g = page(1280, 720, touch=False); ev = g.evaluate; ok('free skate is offered first', ev("SKATE.two.modes[0]===0")); ev("localStorage['underdog-prefs-v1']=JSON.stringify({start:'downtown'})"); go(g, 'free')
        P = lambda: [ev(H % s + ".sk.pos.toArray()") for s in (0, 1)]; a = P(); ok('both start side by side at the picked place', abs(a[0][0] - a[1][0]) < 6 and all(-20 < q[0] < 0 for q in a), a)
        r = ev("SKATE.two.frames.map(f=>{const r=f.getBoundingClientRect();return [r.top,r.height,r.width]})"); ok('a top and a bottom half', r[0][0] == 0 and abs(r[0][1] - r[1][1]) < 2 and r[1][0] > 300, r)
        ok('no clock', [ev(H % s + '.stage||document.getElementById("clock").textContent', None) and g.frames[s + 1].inner_text('#clock') for s in (0, 1)] == ['Free skate'] * 2 or 'Free skate' in g.frames[1].inner_text('#clock')); SH and g.screenshot(path=SH + '/duo_free.jpg', type='jpeg')
        ev("PADS[1].axes[0]=1"); g.wait_for_timeout(1200); ev("PADS[1].axes[0]=0"); b2 = P(); ok('they ride on their own', abs(b2[0][0] - b2[1][0]) > .5, b2)
        # far apart: each half has its own shadows and camera
        ev(H % 0 + ".sk.reset({x:-129,z:-.3,dx:1,dz:0})"); ev(H % 1 + ".sk.reset({x:75,z:-12,dx:0,dz:1})"); g.wait_for_timeout(1500); SH and g.screenshot(path=SH + '/duo_apart.jpg', type='jpeg'); f = ev("()=>new Promise(r=>{let n=0,t=performance.now();const q=()=>{n++;const d=performance.now()-t;d>2000?r(n/d*1000):requestAnimationFrame(q)};q()})"); print('       pictures a second with both halves:', round(f)); ok('fast enough on this computer', f > 45, f)
        tap(g, 0, 9); ok('Start pauses both', ev('SKATE.two.phase') == 'pause'); tap(g, 0, 9); ok('and goes on', ev('SKATE.two.phase') == 'play'); tap(g, 0, 9); g.click('#duoPause [data-act=duoMenu]'); g.wait_for_timeout(200); ok('back at the menu', g.is_visible('#title') and ev('document.querySelectorAll("iframe").length') == 0); ok('no errors in free skate', not g.errs, g.errs[:3]); g.context.close()
    if part in ('all', 'battle'):
        g = page(844, 390); ev = g.evaluate; go(g, 'battle'); ok('the same clock, two minutes', abs(ev(H % 0 + '.left') - ev(H % 1 + '.left')) < .1 and 110 < ev(H % 0 + '.left') <= 120)
        ev(H % 0 + ".combo.score=160000"); ev(H % 1 + ".combo.score=9000"); ev(f"{H % 0}.left=.05;{H % 1}.left=.05"); phase(g, 'end'); g.wait_for_selector('#duoEnd', state='visible'); ok('best score wins', g.inner_text('#duoWho') == 'Player 1 wins!' and '160,000' in g.inner_text('#duoTable') and g.inner_text('#duoWins') == 'Wins: 1 - 0', g.inner_text('#duoEnd'))
        g.click('#duoEnd [data-act=duoAgain]'); phase(g, 'play', 15000); ev(f"{H % 0}.combo.score=5;{H % 1}.combo.score=5;{H % 0}.left=.02;{H % 1}.left=.02"); g.wait_for_selector('#duoEnd', state='visible'); ok('a tie is a tie', 'tie' in g.inner_text('#duoWho'), g.inner_text('#duoWho')); ok('no errors in the battle', not g.errs, g.errs[:3]); g.context.close()
    b.close()
print('all good' if not bad else f'{bad} wrong'); sys.exit(bool(bad))
