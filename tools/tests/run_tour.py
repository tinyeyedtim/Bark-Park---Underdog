"""Plays the tour, stop 2 to the end, for one team. The robot starts every mission by rolling up to the one who asks, then finishes it by itself: this checks the story, not how hard a mission is.
  python tools/tests/run_tour.py http://127.0.0.1:8091/ jax|judge win|lose|tie [first stop] [last stop] [folder for pictures]"""
import sys
from playwright.sync_api import sync_playwright
url, team, want = sys.argv[1:4]; first, last = int((sys.argv + [2] * 5)[4]) if len(sys.argv) > 4 else 2, int(sys.argv[5]) if len(sys.argv) > 5 else 6; out = sys.argv[6] if len(sys.argv) > 6 else ''; ok, bad, errs = 0, [], []
def check(name, v):
    global ok
    if v: ok += 1
    else: bad.append(name); print('FAIL', name)
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', headless=True, args=['--use-angle=d3d11', '--enable-gpu', '--mute-audio']); g = b.new_context(viewport={'width': 1280, 'height': 720}, service_workers='block').new_page(); g.on('pageerror', lambda e: errs.append(str(e) + (e.stack or '')[:300])); g.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    ev = g.evaluate; until = lambda js, t=20000: g.wait_for_function(js, timeout=t); shot = lambda n: out and g.screenshot(path=f'{out}/t_{n}_{team}.png'); seen = []
    g.goto(url + '?q=0'); until('!!window.SKATE'); g.wait_for_timeout(500)
    # an old save, from before the tour: everything up to that stop is done
    ev("""async([team,at])=>{const S=SKATE,t=S.tale,{CH}=await import('./js/tour.js');t.create('beagle','Rex');Object.assign(t.d,{team,step:5,ch:1,seen:{van:1,buckets:1,last:1,pick:1,picked:1,start:1,score:1,credit:1}});const n=at>2?at-1:1;for(let i=0;i<=n;i++)for(const k of [...CH[i].list,CH[i].scores[0]])t.d.done[k]=1;if(at>2){for(let i=1;i<at;i++)t.d.ends[i]=500;t.d.ch=t.d.at=at}else{t.d.end=750;delete t.d.at;delete t.d.ends}t.save()}""", [team, first]); g.reload(); until('!!window.SKATE'); until("document.querySelector('#title').offsetParent!==null"); g.wait_for_timeout(700)
    def flow(stop, n=60):   # skip comics, say yes, finish what must be done, until stop() is true
        for _ in range(n * 4):
            if ev(stop): return True
            if ev('SKATE.comic.on'):
                seen.append(ev('SKATE.comic.id')); g.wait_for_timeout(120); ev('SKATE.comic.skip()'); g.wait_for_timeout(150)
            elif g.is_visible('#brief'): g.wait_for_timeout(480); g.is_visible('#briefYes') and g.click('#briefYes')
            elif ev('!!SKATE.tale.film'): g.keyboard.press('Space')
            elif ev("SKATE.tale.m?.forced&&SKATE.tale.G.state==='play'"): forced.append(ev('SKATE.tale.m.k')); g.wait_for_timeout(600); shot(forced[-1]); ev("w=>{const m=SKATE.tale.m,t=SKATE.tale;if(m.gate){m.bonus=0;t.d.bonus=-9999;const n=t.total()+9999;m.bonus=4150-n+{win:400,lose:-400,tie:0}[w]}t.pass()}", want)
            g.wait_for_timeout(200)
        return False
    forced = []; roam = "SKATE.tale.G.state==='play'&&!SKATE.tale.m&&!SKATE.tale.busy&&!SKATE.comic.on"
    g.click('[data-act=story]'); g.wait_for_timeout(700); g.click('[data-act=storyGo]')
    if first == 2: check('an old save is offered the next stop', flow("document.querySelector('#chapter').offsetParent!==null")); g.wait_for_timeout(500); shot('next'); g.click('#chapGo')
    for n in range(first, last + 1):
        check(f'{n}: you are there', flow(f"SKATE.tale.at==={n}&&" + roam)); info = ev("import('./js/tour.js').then(m=>{const c=m.CH[SKATE.tale.at];return{park:c.park,list:c.list,scores:c.scores,name:c.name}})"); g.wait_for_timeout(500); check(f'{n}: the right map', ev('SKATE.park') == info['park']); shot('at' + str(n))
        order = info['list'][:4] + info['scores'][:1] + info['list'][6:] + info['list'][4:5]   # 4 missions, a score, the big one, one more = 7
        for i, k in enumerate(order):
            until("Object.values(SKATE.tale.dogs).filter(q=>q.on&&q.v&&!q.v.ready).length===0", 30000)
            if not ev("k=>Object.values(SKATE.tale.dogs).some(q=>q.on&&q.p.k===k)", k): check(f'{k} is on the map', False); continue
            for _ in range(3):
                flow(roam); ev("k=>{const t=SKATE.tale,q=Object.values(t.dogs).find(q=>q.on&&q.p.k===k);t.talk.length=0;q.off=false;SKATE.sk.reset({x:q.pos.x+1.2,z:q.pos.z,dx:-1,dz:0})}", k)
                try: until("document.querySelector('#brief').offsetParent!==null", 4000); break
                except Exception: pass
            else: check(k + ' asks you', False); continue
            g.wait_for_timeout(480); g.click('#briefYes'); g.wait_for_timeout(800); check(k + ' runs', ev('SKATE.tale.m?.k') == k); check(k + ' has a clock', ':' in g.inner_text('#clock')); check(k + ' shows the way or does not need to', ev("()=>{const m=SKATE.tale.m;if(!m||m.score)return true;const a=m.aim?.(SKATE.tale);return Array.isArray(a)&&a.every(Number.isFinite)}")); shot(k); before = ev('SKATE.tale.count(SKATE.tale.at)'); ev('()=>{SKATE.tale.pass()}'); check(k + ' counts', ev('SKATE.tale.count(SKATE.tale.at)') == before + 1); g.wait_for_timeout(200)
            if i == 5: check(f'{n}: the map changes', flow(roam) and ev("import('./js/world.js').then(w=>w.LAND.parts.big.on!==false)")); shot('big' + str(n))
        check(f'{n}: the end of the stop', flow("document.querySelector('#chapter').offsetParent!==null")); g.wait_for_timeout(400); shot('card' + str(n))
        if n < last: g.click('#chapGo')
    if last == 6:
        check('the result is ' + want, ev('SKATE.tale.result()') == want); g.click('[data-act=chapMore]'); check('the party downtown', flow(roam)); check('downtown', ev('SKATE.park') == 'downtown' and ev('SKATE.tale.d.over') == 1); g.wait_for_timeout(1500); shot('party')
        g.keyboard.press('Escape'); g.wait_for_timeout(400); g.click('#stVan'); g.wait_for_timeout(400); shot('van'); g.click('#vanGrid [data-stop="6"]'); check('back to the mountain by van', flow("SKATE.tale.at===6&&" + roam)); until("Object.values(SKATE.tale.dogs).some(q=>q.on&&q.p.k==='bottom')"); check('the last run can be tried again', True)
    ev("SKATE.show('title')"); g.wait_for_timeout(300)
    b.close()
print(team, want, first, last, ok, 'passed', len(bad), 'failed', bad, errs[:4]); print('scenes', seen, 'forced', forced)
