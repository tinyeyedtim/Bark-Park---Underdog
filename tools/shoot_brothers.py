"""Draws Jax and Judge for the menu (tools/brothers.js) into assets/menu. Needs Chrome, Playwright and Pillow. Run from the game folder."""
from playwright.sync_api import sync_playwright
from PIL import Image, ImageFilter
import base64, io
def heavy(im, n=6):
    """One thick ink line around the whole dog. The page stays the same size."""
    a = im.split()[3]
    for _ in range(n): a = a.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.6)).point(lambda v: min(255, v * 2))
    o = Image.new('RGBA', im.size, (0, 0, 0, 0)); o.paste((29, 24, 48, 255), (0, 0), a); o.alpha_composite(im); return o
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', headless=True); g = b.new_page(); g.on('pageerror', lambda e: print('ERR', e)); g.set_content('<canvas id=c></canvas>'); g.add_script_tag(path='tools/brothers.js')
    for who, w, h, face in (('judge', 980, 1160, (190, 20, 890, 720)), ('jax', 1010, 1060, (200, 20, 980, 800))):
        d = g.evaluate("([w,a,b])=>{const c=document.getElementById('c');c.width=a;c.height=b;const q=c.getContext('2d');q.translate(14,14);q.scale(.98,.985);brothers(q,w);return c.toDataURL()}", [who, w, h]); im = Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGBA'); im = heavy(im); im.save(f'assets/menu/{who}.webp', quality=88, method=6)
        f = Image.new('RGB', im.size, '#ffd23e'); f.paste(im, (0, 0), im); f.crop(face).resize((200, 200), Image.LANCZOS).save(f'assets/menu/{who}-face.webp', quality=88)
    b.close()
