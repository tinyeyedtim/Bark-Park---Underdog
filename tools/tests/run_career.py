"""Plays the story from the first picture to the end of chapter 1. Every lesson, mission, score, card and comic scene, for one team.
  python tools/tests/run_career.py http://127.0.0.1:8091/ jax|judge [folder for pictures]"""
import sys
from playwright.sync_api import sync_playwright
url, team, out = sys.argv[1], sys.argv[2], (sys.argv[3] if len(sys.argv) > 3 else ''); ok, bad, errs = 0, [], []
def check(name, v):
    global ok
    if v: ok += 1
    else: bad.append(name); print('FAIL', name)
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', headless=True, args=['--use-angle=d3d11', '--enable-gpu', '--mute-audio']); g = b.new_context(viewport={'width': 1280, 'height': 720}, service_workers='block').new_page(); g.on('pageerror', lambda e: errs.append(str(e) + (e.stack or '')[:300])); g.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    ev = g.evaluate; until = lambda js, t=15000: g.wait_for_function(js, timeout=t); shot = lambda n: out and g.screenshot(path=f'{out}/k_{n}_{team}.png')
    g.goto(url + '?q=1'); until('!!window.SKATE'); until("document.querySelector('#title').offsetParent!==null"); g.wait_for_timeout(900)
    def comic(name):   # wait for the scene, look at it for a moment, then skip it
        until(f"SKATE.comic.on&&SKATE.comic.id==='{name}'", 20000); g.wait_for_timeout(300); ev('SKATE.comic.skip()'); until(f"!(SKATE.comic.on&&SKATE.comic.id==='{name}')")
    def play(): until("SKATE.tale.G.state==='play'"); g.wait_for_timeout(150)
    def card(yes=True): until("document.querySelector('#brief').offsetParent!==null"); g.wait_for_timeout(480); g.click('#briefYes' if yes else '#briefNo')
    done = lambda k: ev("k=>!!SKATE.tale.d.done[k]", k)
    g.click('[data-act=story]'); until("document.querySelector('#stStart').offsetParent!==null"); check('no free skate button while making a pup', not g.is_visible('#breeds [data-act=free]')); g.click('#stName'); [g.click('[data-act=nameErase]') for _ in range(10)]; [g.keyboard.press(c) for c in 'rex']; check('name', g.inner_text('#nameNow').upper() == 'REX'); g.click('[data-act=nameDone]'); g.click('#stStart')
    for s in ('van', 'buckets', 'last'): comic(s)
    play(); check('door is shut', ev("import('./js/downtown.js').then(d=>d.WAREDOOR.shut)")); check('lesson 1', ev('SKATE.tale.m.lesson')); g.wait_for_timeout(500); shot('lesson')
    for i in range(5): check(f'lesson {i + 1}', ev('SKATE.tale.d.step') == i); ev('()=>{SKATE.tale.pass()}'); g.wait_for_timeout(120)
    until("Object.values(SKATE.tale.dogs).filter(q=>q.on&&q.v?.ready).length===5", 30000); check('two dogs and three people in the warehouse', True)
    def meet(k, yes=True):   # roll up to the dog
        ev("k=>{const t=SKATE.tale,q=Object.values(t.dogs).find(q=>q.on&&q.p.k===k);t.talk.length=0;q.off=false;SKATE.sk.reset({x:q.pos.x+1.2,z:q.pos.z,dx:-1,dz:0})}", k); card(yes)
    meet('gap', False); play(); check('Not now goes back to skating', ev('!SKATE.tale.m')); g.wait_for_timeout(300)
    for k in ('gap', 'fetch'): meet(k); play(); g.wait_for_timeout(500); check(k + ' runs', ev('SKATE.tale.m&&SKATE.tale.m.k') == k); shot(k); ev('()=>{SKATE.tale.pass()}'); check(k + ' done', done(k)); g.wait_for_timeout(300)
    late('fetch') if not done('fetch') else None; check('no team before a score', ev("SKATE.tale.d.team===''"))
    def score(k, v):   # a score run: 2 minutes on the clock, over as soon as you have it
        meet(k); play(); g.wait_for_timeout(300); check(k + ': 2 minutes', g.inner_text('#clock') in ('2:00', '1:59')); shot(k); g.keyboard.press('Escape'); g.wait_for_timeout(300); check('list in the pause menu', g.locator('#pauseGoals .on').count() >= 1); k == 'high1' and shot('pause'); g.click('[data-act=resume]'); play(); ev(f"SKATE.combo.score={v - 1}"); g.wait_for_timeout(200); check(k + ' not yet', not done(k)); ev(f"SKATE.combo.score={v}"); g.wait_for_timeout(300); check(k + ' done', done(k)); check('free roam again', ev('!SKATE.tale.m'))
    def late(k):   # the clock runs out
        meet(k); play(); ev("SKATE.tale.m.score?SKATE.left=.02:SKATE.tale.left=.02"); g.wait_for_timeout(200); card(False); play(); check(k + ' can be lost', not done(k) and ev('!SKATE.tale.m')); g.wait_for_timeout(200)
    late('sick0'); score('high0', 10000); comic('pick'); until("document.querySelector('#team').offsetParent!==null"); g.wait_for_timeout(500); shot('team'); g.click('#team_' + team); comic('picked'); play(); check('team', ev('SKATE.tale.d.team') == team); check('the door mission', ev('SKATE.tale.m.door')); g.wait_for_timeout(600); shot('door')
    ev('()=>{SKATE.tale.pass()}'); g.wait_for_timeout(4300); shot('film'); check('the camera flies', ev("SKATE.tale.G.state==='film'")); g.wait_for_timeout(600); g.keyboard.press('Space'); comic('start'); play(); check('chapter 1', ev('SKATE.tale.d.ch') == 1); check('door is open', not ev("import('./js/downtown.js').then(d=>d.WAREDOOR.shut)")); until("Object.values(SKATE.tale.dogs).filter(q=>q.on&&q.v?.ready).length===11", 40000); g.wait_for_timeout(500); shot('city')
    for i, k in enumerate(('fountain', 'stairs', 'tram', 'paint', 'pool', 'river')):
        check(f'the bell waits ({i})', ev('SKATE.tale.bigOpen') == (i >= 4)); meet(k); play(); g.wait_for_timeout(500); check(k + ' runs', ev('SKATE.tale.m&&SKATE.tale.m.k') == k); check(k + ' has a clock', ':' in g.inner_text('#clock')); shot(k); ev('()=>{SKATE.tale.pass()}'); check(k + ' done', done(k)); g.wait_for_timeout(200)
    m, t = ev('[SKATE.tale.mine,SKATE.tale.theirs]'); check('points', m == 600 and abs(m - t) == 50)
    meet('bell'); play(); g.wait_for_timeout(500); shot('bell'); ev('()=>{SKATE.tale.pass()}'); g.wait_for_timeout(4600); shot('burst'); g.keyboard.press('Space'); comic('credit'); comic('score'); until("document.querySelector('#chapter').offsetParent!==null"); g.wait_for_timeout(300); shot('end'); check('7 of 10 opens Barkcelona', 'Barkcelona' in g.inner_text('#chapGo')); check('the other team is ahead', ev('SKATE.tale.theirs>SKATE.tale.mine')); g.click('[data-act=chapMore]'); play(); check('new ramps', ev('!!SKATE.tale.stage.pieces.plaza')); g.wait_for_timeout(400); shot('plaza')
    late('sick1'); score('crazy1', 100000); play(); check('the end comes only once', ev('!SKATE.comic.on'))
    ev("SKATE.show('title')"); g.wait_for_timeout(300); check('the story is gone from the map', ev("import('./js/downtown.js').then(d=>!SKATE.tale.on&&!d.TRAM.on&&d.TRAM.x===-20&&!SKATE.tale.stage.pieces.plaza&&!SKATE.tale.stage.box.visible)"))
    g.reload(); until('!!window.SKATE'); until("document.querySelector('#title').offsetParent!==null"); g.wait_for_timeout(900); g.click('[data-act=story]'); until("document.querySelector('#storyMenu').offsetParent!==null"); g.wait_for_timeout(800); shot('menu'); check('saved', g.inner_text('#storyName').upper() == 'REX' and g.locator('#storyList .on').count() == 8); g.click('[data-act=storyGo]'); until("document.querySelector('#chapter').offsetParent!==null"); g.wait_for_timeout(300); check('going on offers the next stop', 'Barkcelona' in g.inner_text('#chapGo')); g.click('[data-act=chapMore]'); play(); check('back in the city with the ramps', ev('!!SKATE.tale.stage.pieces.plaza&&SKATE.tale.on')); check('no errors', not errs); b.close()
print(team, ok, 'passed', len(bad), 'failed', bad, errs[:4])
