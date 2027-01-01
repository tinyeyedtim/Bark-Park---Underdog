"""Pictures of Downtown Barkston for the story comic, with ink lines added. Run from the game folder while the game is being served:
  python tools/shoot_story.py http://127.0.0.1:8091/ [name ...]"""
import sys, io, base64, os
from playwright.sync_api import sync_playwright
from PIL import Image, ImageFilter, ImageOps, ImageChops, ImageEnhance
# name: camera, what it looks at, how wide the view is, part of the story (0: the doors are shut, 1: the city, 2: after the bell)
SHOTS = {'whall': ([-66, 5.2, 14], [-82, 4.4, -10], 56, 0), 'wdoor': ([-76, 4.8, -7], [-58, 4.6, -15.5], 60, 0),
    'dstreet': ([-13, 4.6, 16.5], [30, 5.4, 13], 56, 1), 'dplaza': ([-21, 4.6, 14.5], [-6, 5, -4], 58, 1), 'dstairs': ([-10.5, 4.4, -1.5], [-8.6, 6, -20], 60, 1), 'dtop': ([-15, 7.2, -30], [-5, 5, 0], 60, 1), 'dburst': ([-21, 5, 15.5], [-6, 5.4, -2], 60, 2),
    # the tour: camera, look at, how wide, which map
    'bcstreet': ([-72, 7.4, 14], [-100, 6.6, -4], 60, 'barkcelona'), 'bcbridge': ([4, 6.4, 24.5], [30, 3, 60], 60, 'barkcelona'), 'bcroof': ([28, 6.6, 19], [56, 11, 2], 62, 'barkcelona'),
    'blsquare': ([-26, 3.4, 30], [20, 7, -16], 60, 'barklin'), 'blfountain': ([-22, 3.6, 14], [0, 2.6, -4], 58, 'barklin'),
    'psbeach': ([-30, 3.4, 51], [20, 4.6, 66], 60, 'pawstralia'), 'psroad': ([-20, 6, -28], [-86, 9, -48], 58, 'pawstralia'), 'psrock': ([62, 5.6, -2], [94, 7, -8], 60, 'pawstralia'), 'pssky': ([62, 8, 24], [92, 20, -6], 60, 'pawstralia'),
    'nhstreet': ([-24, 7, 6], [16, 10, -30], 60, 'howleans'), 'nhriver': ([66, 7.4, 34], [98, 7, 2], 60, 'howleans'),
    'bttop': ([-28, 30, -84], [14, 27, -112], 60, 'barktopia'), 'btgate': ([-14, 5.4, 78], [6, 8, 104], 58, 'barktopia'), 'bthouse': ([-44, 14, 30], [-80, 14, 6], 60, 'barktopia'), 'btbarn': ([40, 21.4, -40], [78, 23, -50], 60, 'barktopia')}
JS = """async([c,l,f,part,W,H])=>{const S=SKATE,t=S.tale,wait=ms=>new Promise(r=>setTimeout(r,ms));if(typeof part==='string'){S.openPark(part);t.stage.set({on:false});S.tale.G.part('big',false);await wait(300)}else{Object.assign(t.d,{ch:part?1:0,team:part?'jax':'',step:5,done:part>1?{bell:1}:{}});t.dress();S.show('help');for(const j of t.stage.jets)j.visible=part>1;for(let i=0;i<30;i++)t.stage.draw(.1);t.stage.post.visible=t.stage.bell.visible=part>0}await wait(200);
for(const k in S.views)S.views[k].root.visible=false;for(const k in t.dogs){t.dogs[k].v.root.visible=false;t.dogs[k].mark.g.visible=false}S.fx.reset(false);const A=new S.cam.constructor(f,W/H,.3,1200);A.position.set(...c);A.lookAt(...l);A.updateMatrixWorld();S.scene.fog.near=160;S.scene.fog.far=600;let sun;S.scene.traverse(o=>{if(o.isDirectionalLight)sun=o});const q=46,x=l[0],z=l[2];sun.position.set(x-35,60,z+42);sun.target.position.set(x,0,z);sun.target.updateMatrixWorld();Object.assign(sun.shadow.camera,{left:-q,right:q,top:q,bottom:-q,near:1,far:220});sun.shadow.camera.updateProjectionMatrix();S.renderer.setPixelRatio(1);S.renderer.setSize(W,H,false);S.renderer.shadowMap.needsUpdate=true;S.renderer.render(S.scene,A);return S.renderer.domElement.toDataURL('image/png')}"""
url, want = sys.argv[1], sys.argv[2:] or list(SHOTS)
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', headless=True, args=['--use-angle=d3d11', '--enable-gpu', '--mute-audio']); g = b.new_context(viewport={'width': 1280, 'height': 800}, service_workers='block').new_page(); g.on('pageerror', lambda e: print('ERR', e)); g.goto(url + '?q=0'); g.wait_for_function('!!window.SKATE')
    g.evaluate("async()=>{const t=SKATE.tale;t.create('beagle','Test');Object.assign(t.d,{step:5,seen:{van:1,buckets:1,last:1}});await t.open();clearTimeout(t.soon)}")
    for n in want:
        im = Image.open(io.BytesIO(base64.b64decode(g.evaluate(JS, [*SHOTS[n], 1440, 900]).split(',')[1]))).convert('RGB')
        flat = im.filter(ImageFilter.MedianFilter(5)); grey = ImageOps.grayscale(flat); a, z = grey.filter(ImageFilter.GaussianBlur(1.1)), grey.filter(ImageFilter.GaussianBlur(3.2)); ink = ImageChops.subtract(z, a).point(lambda v: 255 - min(255, max(0, v - 5) * 17)).filter(ImageFilter.GaussianBlur(.6))   # dark lines where the picture gets darker quickly
        flat = ImageEnhance.Color(ImageEnhance.Contrast(ImageOps.posterize(flat, 4)).enhance(1.08)).enhance(1.12); Image.composite(flat, Image.new('RGB', im.size, '#1d1830'), ink).resize((1200, 750), Image.LANCZOS).save(f'assets/comic/{n}.webp', quality=80, method=6); print(n, os.path.getsize(f'assets/comic/{n}.webp') // 1024, 'KB')
    b.close()
