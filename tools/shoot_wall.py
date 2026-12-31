"""Draws the wall behind the menus: assets/menu/wall.webp. Needs Chrome and Playwright. Run from the game folder."""
from playwright.sync_api import sync_playwright
import base64
HTML = '''<body style="margin:0"><canvas id=c width=1600 height=900></canvas>'''
JS = '''()=>{const c=document.getElementById('c'),x=c.getContext('2d');let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647,r=(a,b)=>a+R()*(b-a);
x.fillStyle='#3a1a2c';x.fillRect(0,0,1600,900);const H=45,W=128,P=['#8f3f3a','#9c4a3f','#7f3538','#a5533f','#873c42','#74303a'];
for(let j=0;j<20;j++)for(let i=-1;i<13;i++){const X=i*W+(j%2)*W/2+3,Y=j*H+3,w=W-6,h=H-6;x.fillStyle=P[R()*6|0];x.beginPath();x.moveTo(X+r(0,4),Y+r(0,3));x.lineTo(X+w-r(0,4),Y+r(0,3));x.lineTo(X+w-r(0,3),Y+h-r(0,4));x.lineTo(X+r(0,3),Y+h-r(0,4));x.closePath();x.fill();x.strokeStyle='#1d183055';x.lineWidth=2.5;x.stroke();x.strokeStyle='#ffd8b01e';x.beginPath();x.moveTo(X+6,Y+5);x.lineTo(X+w-r(8,50),Y+5);x.stroke();if(R()<.35){x.strokeStyle='#1d183066';x.lineWidth=1.6;for(let k=0;k<5;k++){x.beginPath();x.moveTo(X+w-8-k*7,Y+h-4);x.lineTo(X+w-2-k*7,Y+h-r(12,20));x.stroke()}}}
const spray=(X,Y,q,col,n)=>{const g=x.createRadialGradient(X,Y,0,X,Y,q);g.addColorStop(0,col+'e6');g.addColorStop(.5,col+'a8');g.addColorStop(1,col+'00');x.fillStyle=g;x.fillRect(X-q,Y-q,q*2,q*2);x.fillStyle=col;for(let i=0;i<n;i++){const a=r(0,6.283),d=q*(.45+.75*Math.sqrt(R())*R());x.globalAlpha=r(.25,.9);x.beginPath();x.arc(X+Math.cos(a)*d,Y+Math.sin(a)*d,r(.8,3.6),0,7);x.fill()}x.globalAlpha=1};
const drip=(X,Y,l,w,col)=>{x.strokeStyle=x.fillStyle=col;x.lineCap='round';x.lineWidth=w;x.beginPath();x.moveTo(X,Y);x.lineTo(X,Y+l);x.stroke();x.beginPath();x.arc(X,Y+l,w*.85,0,7);x.fill()};
spray(1010,470,430,'#2f7fe0',900);spray(1370,420,420,'#ff4f9a',900);spray(330,210,330,'#27c4b6',500);spray(240,800,260,'#8a4fd0',350);
for(const [X,Y,l,w,k] of [[880,700,120,7,'#2f7fe0'],[930,720,60,5,'#2f7fe0'],[1500,640,150,7,'#ff4f9a'],[1545,600,90,5,'#ff4f9a'],[190,360,110,6,'#27c4b6'],[245,380,60,5,'#27c4b6']])drip(X,Y,l,w,k);
const line=(pts,col,w)=>{x.strokeStyle=col;x.lineWidth=w;x.lineCap=x.lineJoin='round';x.shadowColor=col;x.shadowBlur=w*1.3;x.beginPath();pts.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.stroke();x.shadowBlur=0};
line([[770,150],[760,80],[790,112],[812,62],[836,112],[866,78],[858,150],[770,150]],'#ffd23e',9);
const bone=(X,Y,a)=>{x.save();x.translate(X,Y);x.rotate(a);x.strokeStyle='#fff6e6';x.lineWidth=8;x.shadowColor='#fff6e6';x.shadowBlur=9;for(const q of [0,1]){x.rotate(q*1.57);x.beginPath();x.moveTo(-38,-7);x.lineTo(38,-7);x.arc(46,-10,10,3.4,1.5);x.arc(46,10,10,4.7,2.9);x.lineTo(-38,7);x.arc(-46,10,10,.3,4.7);x.arc(-46,-10,10,1.5,6.1);x.stroke()}x.restore()};bone(690,790,.78);
const paw=(X,Y,k,col,a)=>{x.save();x.translate(X,Y);x.rotate(a);x.scale(k,k);x.fillStyle=col;x.shadowColor=col;x.shadowBlur=8;x.beginPath();x.ellipse(0,10,17,14,0,0,7);x.fill();for(const [u,v] of [[-19,-8],[-7,-20],[8,-20],[20,-8]]){x.beginPath();x.ellipse(u,v,6,8.5,u/50,0,7);x.fill()}x.restore()};paw(1200,86,1.5,'#8dff7a',.3);paw(1290,60,1.2,'#8dff7a',.5);paw(560,850,1.2,'#ff8a2b',-.4);
const poster=(X,Y,w,h,a,col)=>{x.save();x.translate(X,Y);x.rotate(a);x.fillStyle='#0005';x.fillRect(6,8,w,h);x.fillStyle=col;x.beginPath();x.moveTo(0,0);x.lineTo(w,0);for(let y=0;y<=h;y+=14)x.lineTo(w-r(0,9),y);for(let u=w;u>=0;u-=14)x.lineTo(u,h-r(0,16));x.closePath();x.fill();x.strokeStyle='#1d1830';x.lineWidth=3;x.stroke();x.fillStyle='#1d183026';for(let i=8;i<w-10;i+=11)for(let j=8;j<h-16;j+=11){x.beginPath();x.arc(i,j,2.4,0,7);x.fill()}x.restore()};
poster(1480,-30,170,150,.12,'#ffd23e');poster(-40,560,130,190,-.08,'#fff6e6');poster(600,-60,120,110,-.1,'#ff8a2b');
const v=x.createRadialGradient(800,430,420,800,450,1000);v.addColorStop(0,'#1d183000');v.addColorStop(1,'#1d1830c8');x.fillStyle=v;x.fillRect(0,0,1600,900);return c.toDataURL('image/webp',.8)}'''
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', headless=True); g = b.new_page(); g.set_content(HTML)
    open('assets/menu/wall.webp', 'wb').write(base64.b64decode(g.evaluate(JS).split(',')[1])); b.close()
