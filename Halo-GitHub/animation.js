
const custom=window.WINTER||{};

const $=s=>document.querySelector(s),body=document.body,viewer=$('#viewer'),audio=$('audio'),sceneContext=$('#scene').getContext('2d'),snow=$('#snow').getContext('2d'),pi=Math.PI,{sin,cos}=Math;
let c=sceneContext;
let w,h,d,S,X,Y,portrait,t=0,time=0,playing=true,active=false,ready=false,idx=0,last=0,seed=321;
const phone=matchMedia("(pointer:coarse), (max-width:760px)").matches||innerWidth<innerHeight;
const rand=()=>((seed=seed*16807%2147483647)/2147483647),load=s=>{let i=new Image;i.src=s;return i},heroPaths=["heroes/01.webp", "heroes/02.webp", "heroes/03.webp", "heroes/04.webp", "heroes/05.webp", "heroes/06.webp", "heroes/07.webp", "heroes/08.webp", "heroes/09.webp", "heroes/10.webp", "heroes/11.webp", "heroes/12.webp", "heroes/13.webp", "heroes/14.webp", "heroes/15.webp", "heroes/16.webp", "heroes/17.webp", "heroes/18.webp", "heroes/19.webp", "heroes/20.webp", "heroes/21.webp", "heroes/22.webp", "heroes/23.webp", "heroes/24.webp", "heroes/25.webp", "heroes/26.webp", "heroes/27.webp", "heroes/28.webp", "heroes/29.webp", "heroes/30.webp", "heroes/31.webp", "heroes/32.webp"],heroes=heroPaths.map(src=>phone?new Image():load(src)),photos=(custom.photos?.length?custom.photos:Array.from({length:41},(_,i)=>'photos/'+String(i+1).padStart(2,'0')+'.webp')).map(src=>phone?{src}:load(src));
// The default phone gallery uses one 7-column JPEG. Keep original URLs for the viewer.
const preview=phone&&!custom.photos?.length?new Image():null;
if(preview){
 preview.onload=()=>{
  photos.forEach((im,i)=>{
   im.sheet=preview;im.tx=i%7*96;im.ty=Math.floor(i/7)*96;
   im.failed=false
  });
  if(!viewer.hidden&&albumCanvas.parentNode&&!fullPhoto)displayPhoto(photos[idx],null);
  if(active&&!playing)paint()
 };
 preview.fetchPriority='high';
 preview.src='photos-preview.jpg?v=1'
}
let pendingPhotos=0;
function preparePhoto(im){
 if(im.sheet||pendingPhotos>=2||im.retryAt>performance.now())return;
 if(preview&&!preview.complete&&time<10)return;
 if(im.naturalWidth!==undefined||im.loading||im.thumb)return;
 im.loading=true;pendingPhotos++;
 const pic=new Image();
 pic.onload=()=>{pendingPhotos--;im.loading=false;if(im.sheet)return;
 const side=Math.min(pic.naturalWidth,pic.naturalHeight),tile=document.createElement('canvas');
 tile.width=tile.height=112;
 tile.getContext('2d').drawImage(pic,(pic.naturalWidth-side)/2,(pic.naturalHeight-side)/2,side,side,0,0,112,112);
 im.thumb=tile;im.loading=false
 };
 pic.onerror=()=>{
  pendingPhotos--;im.loading=false;
  im.attempts=(im.attempts||0)+1;
  im.retryAt=performance.now()+Math.min(30000,1500*2**im.attempts)
 };
 pic.src=im.attempts&&im.src.startsWith("photos/")?im.src+"?retry="+im.attempts:im.src
}
let lowPower=false,slowFrames=0;
const stage=$('#stage');
let winterHeight,turned=false,mobile=false;
let wishFloor=Infinity;
function resize(){
 w=stage?.clientWidth||innerWidth;
 winterHeight=stage?.clientHeight||innerHeight;
 turned=!!stage&&getComputedStyle(stage).transform!=='none';
 mobile=phone||turned||matchMedia('(pointer:coarse), (max-height:600px), (max-width:760px)').matches;
 const wide=mobile&&w>=winterHeight;
 stage?.classList.toggle('wide',wide);
 portrait=!wide&&w/winterHeight<=1.25;
 h=$('main').clientHeight;
 window.winterGifts?.dimensions();
 d=Math.min(devicePixelRatio,mobile||portrait?(lowPower ? .88 : 1.08):2);
 S=Math.min(h/720,w/680);X=w/2;Y=(h-720*S)*.42;
 for(let a of [c,snow]){
  a.canvas.width=w*d;a.canvas.height=(a===snow?winterHeight:h)*d;
  a.setTransform(d,0,0,d,0,0)
 }
 if(active){measureWishFloor();paint();if(!viewer.hidden&&albumCanvas.parentNode)fitAlbum()}
}
resize();onresize=resize;
window.visualViewport?.addEventListener('resize',resize);
window.addEventListener('orientationchange',()=>{body.classList.remove('near');$('#zoom').textContent='看近景';requestAnimationFrame(resize)});
let playingBefore=null;function release(){if(playingBefore!==null){playing=playingBefore;playingBefore=null}}window.addEventListener('pointerup',()=>setTimeout(release,60));window.addEventListener('pointercancel',release);
const links=photos.map((p,i)=>{let b=document.createElement('button');b.className='hit';b.ariaLabel='放大第'+(i+1)+'张照片';b.onpointerdown=e=>{if(e.button===0){playingBefore=playing;playing=false}};b.onclick=()=>{show(i,b);release()};$('#links').append(b);return b});
const lightCache=new Map();
function glow(x,y,r,color){
 if(mobile&&r>0&&r<=40){
  let tile=lightCache.get(color);
  if(!tile){
   tile=document.createElement('canvas');tile.width=tile.height=48;
   const gc=tile.getContext('2d'),gradient=gc.createRadialGradient(24,24,0,24,24,24);
   gradient.addColorStop(0,color);gradient.addColorStop(1,'transparent');
   gc.fillStyle=gradient;gc.fillRect(0,0,48,48);
   if(lightCache.size<96)lightCache.set(color,tile)
  }
  c.drawImage(tile,x-r,y-r,r*2,r*2);return
 }
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
function star(x,y,r,col='#fff3c5'){glow(x,y,r,col);c.fillStyle='#fff';c.beginPath();c.moveTo(x-r*1.4,y);c.lineTo(x-1,y-1);c.lineTo(x,y-r);c.lineTo(x+1,y-1);c.lineTo(x+r*1.4,y);c.lineTo(x+1,y+1);c.lineTo(x,y+r);c.lineTo(x-1,y+1);c.fill()}
const pine=document.createElement('canvas');pine.width=1350;pine.height=1300;
let pc=pine.getContext('2d');pc.scale(2,2);
function dust(x,y,size,alpha,tint){
 pc.globalAlpha=alpha;pc.fillStyle=tint;pc.fillRect(x,y,size,size)
}
// Snow on successive rings of branches. The uneven rim leaves air between boughs.
for(let i=0;i<78600;i++){
 const v=rand()**.68,a=rand()*2*pi,ring=v*15+.09*sin(a*5)+.07*sin(a*9+4*v),q=ring%1;
 const edge=(.76+.23*q+.05*cos(a*7+v*28))*(v**.93)*267;
 const r=edge*(.14+.86*Math.sqrt(rand())),x=337+cos(a)*r,y=84+v*488+r*.06*sin(a)+rand()*5;
 let size=.28+rand()**3*1.14;
 dust(x,y,size,(.14+.7*rand())*(q>.73?1:.59),rand()<.68?'#b3d8ff':'#ffffff');
}
for(let i=0;i<295;i++){
 let v=rand()**.79,a=rand()*6.28,x=337+v*226*cos(a),y=86+488*v+v*14*sin(a);
 for(let n=0;n<45;n++)dust(x+(rand()+rand()-1)*21,y+(rand()+rand()-1)*7,.55+rand()*1.2,rand()*.8,'#f0fcff')
}
for(let i=0;i<6700;i++){let a=rand()*pi*2,r=Math.sqrt(rand());dust(337+302*r*cos(a),572+43*r*sin(a),.3+rand()*1.25,rand()*.7,'#dceeff')}
let sparks=Array.from({length:264},()=>[rand(),rand()*6.28,rand(),rand()]);
const charms=[
 [0,-26,184],[1,43,213],[1,-64,257],[0,84,319],[1,-118,400],[0,152,451],[1,-178,511],
 [0,3,253],[0,-85,332],[0,-10,371],[0,36,479],[0,-128,472],[0,209,525],[0,125,392],
 [2,64,264],[3,-47,216],[2,-82,292],[4,15,308],[2,-45,358],[3,105,350],[2,134,415],[4,-94,435],[2,99,497],[3,-140,537],[4,175,552],[2,-209,560],[3,15,529]];
function ornaments(u,p,sx,sy){
 c.save();c.globalCompositeOperation='source-over';
 for(let [kind,x,y] of charms){
 const a=ease((y-(584-p*511)-8*sin(x))/62);if(!a)continue;
 c.save();c.globalAlpha=a*(.91+.09*cos(u*2+x));c.translate(x,y+(1-a)*10);
 let k=(.76+.29*y/555)*(portrait?1.12:1);
 c.scale(k,k*sx/sy);c.rotate(.13*sin(1.37*u+x));
 c.lineWidth=1;c.lineCap='round';
 if(kind===0){
 c.scale(1.19,1.19);c.strokeStyle='#def5ff';c.shadowColor='#2d588b';c.shadowBlur=(mobile||portrait)?0:2;c.lineWidth=1.12;
 for(let i=0;i<6;i++){c.beginPath();c.rotate(pi/3);c.moveTo(0,0);c.lineTo(0,-14);
 for(let j of [7,11]){c.moveTo(-3.3,-j-2.6);c.lineTo(0,-j);c.lineTo(3.3,-j-2.6)}
 c.moveTo(0,-5);c.lineTo(4.33,-2.5);c.stroke()}
 disc(0,0,1.8,'white')
 }else{
 c.strokeStyle='#ffdb91';c.beginPath();c.moveTo(0,-27);c.lineTo(0,-12);c.stroke();
 if(kind===1){
 c.shadowBlur=(mobile||portrait)?0:4;c.shadowColor='#ec973e';c.beginPath();c.arc(0,-13,2.3,0,7);c.stroke();
 c.beginPath();c.moveTo(-14,10);c.bezierCurveTo(-8,1,-13,-11,0,-11);c.bezierCurveTo(13,-11,8,1,14,10);c.fillStyle='#503d3766';c.fill();c.stroke();
 for(let n of [-8,-4,4,8]){c.beginPath();c.moveTo(n*.31,-10);c.quadraticCurveTo(n,-6,n,10);c.stroke()}
 c.beginPath();c.ellipse(0,10,14,2.4,0,0,7);c.stroke();disc(0,13,2.3,'#ffe5a2')
 }else{
 c.fillStyle='#ffe2a3';c.fillRect(-2,-12,4,5);
 const g=c.createRadialGradient(-3,-4,.3,0,0,9);g.addColorStop(0,'#fff');g.addColorStop(.26,['#ff767e','#75d9aa','#ffe780'][kind-2]);g.addColorStop(.82,['#be1236','#157b57','#dc8c1a'][kind-2]);g.addColorStop(1,'#38263b');disc(0,0,8.2,g)
 }}
 c.restore()
 }c.restore()
}
let groups=[[5,20,4,27,31,2,3,14],[1,0,8,19,9,10,16,29],[11,7,13,18,12,15,22,25],[24,17,21,28,23,6,26,30]];
const curtain=document.createElement('canvas'),beam=curtain.getContext('2d'),silhouette=document.createElement('canvas'),brush=silhouette.getContext('2d');
curtain.width=400;curtain.height=122;silhouette.width=280;silhouette.height=360;
function north(u){
 if((mobile||portrait) && north.frame===Math.floor(u*10)){c.drawImage(curtain,0,0,w,h*.39);return}
 north.frame=Math.floor(u*10);
 beam.clearRect(0,0,400,122);
 for(let j=0;j<400;j+=(mobile||portrait)?2:1){
 let v=j/400,y=57+15*sin(v*8+u*.3)+9*sin(v*14-u*.36)+3*cos(v*32+u*.75),power=.36+.22*sin(v*31+u*.75)+.16*cos(v*81-u*.38)+.21*sin(v*615+u*1.2);
 let g=beam.createLinearGradient(0,y-55,0,y+12);
 g.addColorStop(0,'#2a64cb00');g.addColorStop(.6,'#4953ca55');g.addColorStop(.8,v>.58?'#26e5d770':'#68b6ff77');g.addColorStop(.86,'#52fcde88');g.addColorStop(1,'#6e82fa00');beam.globalAlpha=(.23+power)*sin(pi*v);beam.fillStyle=g;beam.fillRect(j,0,(mobile||portrait)?2:1,122)
 }
 c.drawImage(curtain,0,0,w,h*.39)
}
const motes=Array.from({length:680},()=>[rand(),rand(),rand(),rand()]);
function wash(x,y,rx,ry,color){c.save();c.translate(x,y);c.scale(rx,ry);glow(0,0,1,color);c.restore()}
function jewel(x,y,r,sec){
 c.save();c.translate(x,y);c.scale(r,r);
 glow(0,0,4.6,'#7279ff3c');glow(0,0,2.7,'#60eaff5a');glow(0,0,1.66,'#ffb64dcb');
 wash(0,0,5.3,.032,'#a4eaffb0');wash(0,0,.042,2.7,'#fff1a1');
 for(let i=0;i<16;i++){
 c.save();c.rotate(i*pi/8+(i%4?.14*sin(sec*.86):0));
 let length=(i%4===0?1.97:i%2?.42:.94)*(1+.13*sin(sec*3+i*6)),b=i%4===0?.061:.033;
 let g=c.createLinearGradient(0,0,0,length);g.addColorStop(0,'#ffffff');g.addColorStop(.32,i%2?'#ffd19299':'#ffe3a4c0');g.addColorStop(1,'#ffcf7b00');
 c.fillStyle=g;c.beginPath();c.moveTo(-b,0);c.quadraticCurveTo(-.008,.18,0,length);c.quadraticCurveTo(.008,.18,b,0);c.fill();c.restore()
 }
 glow(0,0,.73,'#ffe69b');glow(0,0,.47,'#fff');disc(0,0,.13,'#fffefa');c.restore()
}
function atmosphere(u,reveal){
 c.save();
 let vignette=c.createRadialGradient(X,h*.49,h*.22,X,h*.49,Math.hypot(w,h)*.57);vignette.addColorStop(0,'#01032600');vignette.addColorStop(1,'#0105219c');c.fillStyle=vignette;c.globalAlpha=reveal;c.fillRect(0,0,w,h);
 c.globalCompositeOperation='lighter';c.globalAlpha=ease((u-.7)/2);
 wash(X,h*.42,w*.59,h*.68,'#24326966');
 for(let i=0;i<340;i+=(mobile||portrait)?2:1){let [a,b,f,g]=motes[i],x=a*w,y=b*h*.81,z=.18+.82*Math.pow(.5+.5*sin(7*g+u*(.55+f)),4);
 c.globalAlpha=z*ease((u-.65)/1.75)*(.85-.32*reveal);
 if(i%19===0)star(x,y,2.7+f*3.8,i%2?'#aae7ff':'#ffdda9');else disc(x,y,.38+f*.93,i%2?'#acdfff':'#ffdfa7')
 }
 c.globalAlpha=reveal;
 north(u);
 for(let i=0;i<7;i++){let xx=w*((i*.176+.014*sin(u*.35+i))%1);wash(xx,h*(.67+.036*sin(i*18+u*.24)),w*.23,h*.059,'#8bdfff26')}
 for(let i=0;i<3;i++){let phase=(u+i*5.2)%16/1.8;if(phase>=1)continue;let x=w*(.86-.14*i-.31*phase),y=h*(.04+.18*phase);c.globalAlpha=reveal*sin(phase*pi);let g=c.createLinearGradient(x,y,x+w*.12,y-h*.07);g.addColorStop(0,'#fff7d8');g.addColorStop(1,'#a8dbff00');c.strokeStyle=g;c.lineWidth=1.35;c.beginPath();c.moveTo(x,y);c.lineTo(x+w*.12,y-h*.07);c.stroke();star(x,y,7)}
 c.globalAlpha=reveal;wash(w*.07,h*.53,w*.19,h*.45,'#ff79132d');wash(w*.94,h*.54,w*.17,h*.39,'#ff90451f');c.restore()
}
function fairydust(u){
 c.save();c.globalCompositeOperation='lighter';let alpha=ease((u-5)/8);
 for(let i=340;i<445;i+=(mobile||portrait)?3:1){
 let [a,b,f,g]=motes[i],x=a*w+sin(u*.42+b*61)*23,y=h*(1-((b+u*(.022+.018*g))%1));
 c.globalAlpha=alpha*(.2+.8*sin(u+f*51)**2)*(Math.abs(x-X)<w*.24?.18:.58);glow(x,y,3+f**6*19,g>.45?'#ffc269':'#8be8ff');if(f<.76)disc(x,y,1.24,'#fff5c8')
 }
 c.restore()
}
// The front of the snow ellipse coincides with track(0).
const liftOff=11, snowTouch=7, orbitStart=8.45;
function openingPoint(sec){
 if(sec< snowTouch){
  const p=ease((sec-4)/3),float=1-ease((sec-3)/1);
  return [152*sin(pi*p)*cos(4.6*p)+float*7*sin(sec*2),
          142+446*p+float*5*cos(sec*2.4)]
 }
 const a=2*pi*ease((sec-orbitStart)/(liftOff-orbitStart));
 return [-264*sin(a),559+29*cos(a)]
}
function snowWake(sec){
 const age=sec-snowTouch;
 if(age<0||age>6)return;
 c.save();
 const wave=1-(1-clamp(age/1.75))**3;
 c.globalAlpha=(1-ease(age/1.9))*.86;
 glow(0,588,105,'#ffd78e');
 ring(0,588,310*wave,.115,'#a3edff');
 for(let i=0;i<86;i++){
  const [a,b,f,g]=motes[420+i],p=clamp(age/(.85+1.03*b));
  if(p>=1)continue;
  const r=(80+216*f)*(2*p-p*p),x=r*cos(a*2*pi),y=588+r*.11*sin(a*2*pi)-(16+65*g)*sin(pi*p);
  c.globalAlpha=(1-p)*(.52+.48*g);
  if(i%10===0)star(x,y,5*(1-p));else disc(x,y,1+1.4*b,i%3?'#cef4ff':'#ffe8a3')
 }
 const spin=ease((sec-orbitStart)/(liftOff-orbitStart));
 const light=ease(age/1.55)*(1-ease((sec-liftOff)/1.9));
 c.globalAlpha=light*.63;wash(0,562,324,49,'#7cdfff99');
 c.lineCap='round';
 for(let j=0;j<3;j++){
  c.globalAlpha=light*(j===0?.9:.42);
  c.beginPath();
  const radius=264-j*14;
  for(let k=0;k<=104;k++){
   const a=2*pi*spin*k/104;
   c.lineTo(-radius*sin(a),559+radius*.11*cos(a))
  }
  c.strokeStyle=j?'#8fdfff':'#fff3ce';c.lineWidth=j?1:2;c.stroke()
 }
 for(let i=0;i<120;i++){
  const [a,b,f,g]=motes[i],angle=2*pi*(a+spin*.52);
  const r=wave*(264+(b-.5)*24);
  c.globalAlpha=light*(.25+.75*sin(sec*3+g*8)**2);
  disc(-r*sin(angle),588-29*wave+.11*r*cos(angle)+5*f,1+g,i%3?'#b7edff':'#ffe4a0')
 }
 c.restore()
}
function birth(sec){
 const [x,y]=openingPoint(sec),contact=sec-snowTouch;
 const flash=Math.exp(-(((sec-3.88)/.31)**2));
 c.save();
 if(sec<4.35){
  const spread=Math.min(655,w*.47/Math.min(w/1280,h/720));
  for(let i=0;i<300;i+=mobile?2:1){
   const [a,b,f,g]=motes[i],p=ease((sec-1.22-.95*g)/1.85);
   const angle=2*pi*a+2.6*p+.16*sec,r=(1-p)*(92+spread*b);
   const px=x+r*cos(angle),py=y+r*.58*sin(angle)+r*.28;
   c.globalAlpha=ease((sec-.24-f*1.45)/.86)*(1-p)*(.5+.5*sin(sec*2+a*19)**2);
   if(i%17===0)star(px,py,3+4*g);
   else disc(px,py,.65+1.7*f,i%3?'#ffe2a0':'#a7edff')
  }
 }
 if(sec>4){
  const fade=ease((sec-4)/.55)*(1-ease((sec-10.35)/.65));
  for(let j=0;j<3;j++){
   c.beginPath();
   for(let k=0;k<=48;k++){
    const v=k/48,[px,py]=openingPoint(Math.max(4,sec-v*(.55+j*.19)));
    c.lineTo(px+v*17*sin(7*v+sec*2+j*2),py+v*9*cos(7*v+sec*2+j*2))
   }
   c.globalAlpha=fade*.43;c.lineWidth=1.3-j*.26;c.strokeStyle=j===1?'#9feaff':'#ffe7ad';c.stroke()
  }
  for(let i=0;i<250;i+=mobile?2:1){
   const [a,b,f,g]=motes[i],p=(a+sec*.66)%1,[tx,ty]=openingPoint(Math.max(4,sec-p*(.78+b*.85)));
   const angle=g*2*pi+sec*1.7,r=(5+62*p)*f;
   c.globalAlpha=fade*(1-p)*(.56+.44*sin(7*sec+a*22)**2);
   const px=tx+r*cos(angle),py=ty+r*.55*sin(angle)-12*p;
   if(i%23===0)star(px,py,2+4*g);else disc(px,py,.7+1.6*b,i%3?'#ffe6a0':'#bcf5ff')
  }
 }
 c.globalAlpha=ease((sec-5.65)/1.35)*.6;
 wash(0,588,267,25,'#83ceff99');
 snowWake(sec);
 c.globalAlpha=ease((sec-2.35)/1.38);
 const radius=32+3*sin((sec-liftOff+4.5)*3)+23*flash+12*Math.exp(-contact*contact*12);
 c.translate(x,y);c.rotate(.32*sin((sec-liftOff)*1.8));
 jewel(0,0,radius,sec-liftOff+4.5);
 c.restore()
}
function revealHero(im,x,y,width,height,age,alpha,r,haloLimit){
 let p=ease((age-.22)/2.18),yy=y-height*p;
 c.save();c.globalAlpha=alpha;c.globalCompositeOperation='lighter';
 {const r=Math.min(haloLimit,Math.max(width*.59,height*.34));
 // Frost halo in the snow plane, behind the boots
 c.save();c.translate(x,y);
 const phase=age*2.4*.59+x*.015,pulse=.88+.12*sin(phase*1.7),unit=Math.max(.57,r/66);
 c.globalAlpha=alpha*pulse;
 c.save();c.scale(1,.214);
 glow(0,0,r*1.55,'#478bff99');
 const ice=c.createRadialGradient(0,0,0,0,0,r*1.18);
 for(const [at,color] of [[0,'#affaffbb'],[.54,'#4394ff29'],[.72,'#66edff56'],[.8,'#77eaffae'],[.85,'#8cbfff60'],[1,'#a174ff00']])ice.addColorStop(at,color);
 c.fillStyle=ice;c.fillRect(-r*1.2,-r*1.2,r*2.4,r*2.4);c.restore();
 function arc(k,start,len,line,color){
 c.strokeStyle=color;c.lineWidth=unit*line;c.beginPath();c.ellipse(0,0,r*k,r*.20*k,0,start,start+len);c.stroke()}
 arc(.88,0,2*pi,.78,'#bcfaffbc');arc(1,0,2*pi,1.24,'#adfaffdf');
 arc(1.09,0,2*pi,.67,'#b099ffab');
 for(let j=0;j<3;j++){
 let a=phase+j*2*pi/3;
 arc(1,a-.8,.8,2.1,'#72dfff94');arc(1,a-.31,.31,1.6,'#fff');
 arc(.76,-a,.86,1,'#a0eeffbb');
 let dx=r*cos(a),dy=r*.20*sin(a);
 glow(dx,dy,10*unit,'#57dfffce');star(dx,dy,unit*(3.6+sin(a*4)),'#a4fcff')}
 for(let j=0;j<16;j++){
 let q=(j*.618+age*2.4*.21)%1,a=j*2.4+phase*.25;
 c.globalAlpha=alpha*sin(pi*q)*.83;
 disc(r*.96*cos(a),r*(.2*sin(a)-q*q*.49),unit*(j%3===0?1.16:.74),j%2?'#a6ffff':'#fff4cf')}
 c.restore();}
 if(age<3.45){
 let f=1-ease((age-1.7)/1.75);c.globalAlpha=alpha*f;
 wash(x,yy,r*1.35,r*.36,'#ffdb899e');wash(x,y-height*.43,r,height*.88,'#54baff65');
 for(let j=0;j<93;j+=(mobile||portrait)?2:1){let [a,b,g,z]=motes[j],q=(a+age*.51)%1,px=x+cos(6*q+b*6.28)*r*(.31+g*.8),py=y-height*q*1.12;
 c.globalAlpha=alpha*f*sin(pi*q);if(j%9===0)star(px,py,7,palette[j%6]);else disc(px,py,1+z*1.45,palette[j%6])}
 }
 c.globalCompositeOperation='source-over';c.globalAlpha=alpha;
 c.shadowBlur=(mobile||portrait)?0:9;c.shadowColor='#fff2ba87';
 if(p<1&&!mobile){
 brush.clearRect(0,0,280,360);brush.drawImage(im,0,0,280,360);
 brush.globalCompositeOperation='destination-in';let band=brush.createLinearGradient(0,360*(1-p)-88,0,360*(1-p)+88);
 band.addColorStop(0,'rgba(255,255,255,'+p*.67+')');band.addColorStop(1,'#fff');brush.fillStyle=band;brush.fillRect(0,0,280,360);brush.globalCompositeOperation='source-over';
 c.globalAlpha=alpha;c.drawImage(silhouette,x-width/2,y-height,width,height)
 }else c.drawImage(im,x-width/2,y-height,width,height);
 c.restore();
}
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)},lerp=(a,b,v)=>a+(b-a)*v;
const palette=['#ffbc5e','#81edff','#ff79b5','#cab2ff','#fff7c8','#72ffd9'];
function disc(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
function ring(x,y,r,s,col){c.save();c.translate(x,y);c.scale(1,s);c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.arc(0,0,r,0,7);c.stroke();c.restore()}
let lastHeroRequest=-1;
function queueHeroes(u){
 if(!phone||u< -10||performance.now()-lastHeroRequest<160)return;
 const round=Math.max(0,Math.floor((u-7)/9));
 for(const id of groups[round%4].concat(groups[(round+1)%4])){
  const im=heroes[id];
  if(im.hasAttribute('src'))continue;
  im.decoding='async';im.fetchPriority='low';im.src=heroPaths[id];
  lastHeroRequest=performance.now();break
 }
}
function cast(u){
 queueHeroes(u);
 const cycle=9,fadeIn=2.4,fadeOut=2.4,round=Math.floor((u-7)/cycle);
 for(let k=Math.max(0,round-1);k<=round;k++)groups[k%4].forEach((id,i)=>{
 let age=u-7-cycle*k-[0,.32,.42,.10,.65,.97,1.07,.75][i],im=heroes[id];
 if(age<0||age>cycle||!im.naturalWidth)return;
 let side=(i%4<2?-1:1),inner=i%4===1||i%4===2,front=i>3;
 let scale=Math.min(h/720,w/1280),height=scale*[192,211,216,198,193,174,175,187][i];
 let width=Math.min(height*im.width/im.height,152*scale);height=width*im.height/im.width;
 let x=X+side*(w*.5-(inner?222:84)*scale),y=h-(front?49:172)*scale;
 if(mobile && w>=winterHeight){
  // Anchor both pairs to the same 1280 × 720 snow scene as the tree.
  const column=(inner?382:524)+(front?6:-6);
  x=X+side*column*scale;
  y=h-(front?66:204)*scale;
 }else if(portrait){
 let z=Math.min(w/448,h/775);height=(front?101:107)*z;width=Math.min(height*im.width/im.height,74*z);height=width*im.height/im.width;
 x=side<0?(inner?101:41)*z:w-(inner?101:41)*z;y=h-58-(front?0:79)*z-(inner?3:0);
 }
 let alpha=ease(age/fadeIn)*ease((cycle-age)/fadeOut),r=Math.max(width*.59,height*.34);
 if(alpha>.55)actorSpots.push({x,y,width,height,id});
 height*=1+.009*sin(2*u+id);
 revealHero(im,x,y,width,height,age,alpha,r,portrait?26.5*Math.min(w/448,h/775):61*scale);
 })
}
const shellColors=[
 ['#ff537d','#ffaf6e','#fff4b3'],['#4ddfff','#b79dff','#f2fdff'],
 ['#ffb348','#ff704b','#fff1a5'],['#d982ff','#ff71be','#fffaff'],
 ['#4affce','#30aaff','#ecfff4'],['#ffe48e','#ffa43c','#fffbde']];
const fireworks=[
 [-.25,.24,0,.185],[.26,.25,.55,.174],[-.145,.135,1.34,.112],[.365,.32,1.73,.11],
 [-.35,.32,2.08,.13],[.18,.174,2.6,.15],[-.215,.2,3.18,.21],[.29,.24,3.46,.215],
 [-.367,.29,4.15,.128],[.14,.14,4.36,.123],[-.115,.19,4.65,.13],[.376,.32,4.9,.13],
 [-.28,.225,5.27,.182],[.244,.2,5.46,.19]
].map(([x,y,delay,r],i)=>({x,y,delay,r,col:shellColors[i%6][0]}));
function sky(u){
 if(u<14)return;
 c.save();c.globalCompositeOperation='lighter';
 const unit=Math.min(w,h),px=Math.max(.61,unit/720);
 fireworks.forEach(({x,y,delay,r},i)=>{
 let age=u-14-delay;
 if(u>31)age=(u-31-Math.floor(i/2)*4.15-(i%2)*.56)%29.05;
 if(age<0||age>3.36)return;
 let cx=X+w*x,cy=h*y,R=unit*r,colors=shellColors[i%6],life=age-.76;
 if(life<0){
  for(let j=25;j>=0;j--){let v=age/.76-j*.009;if(v<0)continue;
  let tx=cx+w*x*.27*(1-v),ty=cy+(h*.68-cy)*(1-v)**1.65;
  c.globalAlpha=(1-j/26)*.9;
  if(!j)star(tx,ty,12*px,colors[2]);else disc(tx+sin(j*16+i)*j*.11,ty,px*(1.9-.055*j),colors[1])}
  return
 }
 let fade=1-ease((life-1.05)/1.55),rise=1-Math.exp(-life*3.35);
 c.globalAlpha=.26*fade;glow(cx,cy,R*1.36,colors[0]);
 c.globalAlpha=.19*fade;wash(cx,h*.89,R*1.3,R*.17,colors[0]);
 c.globalAlpha=.96*Math.exp(-life*6);glow(cx,cy,R*.85,'#fff4cc');star(cx,cy,R*.45);
 for(let layer=0;layer<3;layer++){
 const n=((mobile||portrait)?[34,23,14]:[76,52,29])[layer],color=colors[layer],radius=R*[1,.73,.41][layer];
 for(let j=0;j<n;j++){
 let [a,b,f,g]=motes[(j*7+layer*142+i*37)%640],angle=(j+.46*a)*2*pi/n+i;
 let len=radius*(.79+.26*b),ax=cos(angle)*len,ay=sin(angle)*len;
 let dt=life*(.89+f*.21),grav=(i%3===2?.39:.245)*R;
 let xx=cx+ax*rise,yy=cy+ay*rise+grav*dt*dt;
 let tail=Math.min(life,.085+g*.19+life*.046),old=life-tail;
 let visible=fade*(1-ease((life-1.1-f*.94)/.58));
 if(visible<.008)continue;
 c.strokeStyle=color;c.lineWidth=px*(.72+b*.87);c.globalAlpha=visible*(.58+.39*g);
 c.beginPath();
 for(let k=0;k<=3;k++){
 let t=old+tail*k/3,q=1-Math.exp(-t*3.35);
 c.lineTo(cx+ax*q,cy+ay*q+grav*(t*(.89+f*.21))**2)}
 c.stroke();
 c.globalAlpha=visible*(.72+.28*sin(a*50+u*18));
 disc(xx,yy,px*(.8+g*1.15),colors[2]);
 if(j%6===0){glow(xx,yy,px*7,color);if(sin(15*u+g*54)>.7)star(xx,yy,px*6)}
 if(i%3===2&&life>.35){c.globalAlpha=visible*.62;disc(xx+sin(j)*3,yy-6*px,px,'#ffca70')}
 }}
 });c.restore()
}
// Custom copperplate strokes. Shared between the particle targets and the title.
const letters=document.createElement('canvas');letters.width=1800;letters.height=465;
const ink=letters.getContext('2d');ink.scale(3,3);
ink.translate(6,32);ink.scale(.77,.8);
const pearl=ink.createLinearGradient(0,0,0,120);
pearl.addColorStop(0,'#b5d5ff');pearl.addColorStop(.36,'#fff');pearl.addColorStop(.8,'#deedff');pearl.addColorStop(1,'#8ecbff');
ink.fillStyle=pearl;ink.strokeStyle=pearl;ink.lineJoin='round';ink.lineCap='round';ink.lineWidth=1.6;
function nib(d){let p=new Path2D(d);ink.fill(p);ink.stroke(p)}
function hair(d){ink.stroke(new Path2D(d))}
nib('M13 86 Q47 46 94 8 L99 7 Q75 34 40 75 Q89 35 132 8 L138 6 Q91 48 65 80 Q57 97 86 78 Q48 105 57 80 Q72 58 119 18 L34 88 L29 88 L83 19 Q46 53 13 86');
hair('M6 75 Q43 39 95 8 M32 86 Q52 68 92 38');
nib('M95 74 C109 75 148 51 124 52 C106 52 76 90 96 90 Q115 91 143 62 Q110 92 96 88 Q89 85 109 65 Q130 46 128 55 Q125 65 95 74');
function rr(dx,dy=0){ink.save();ink.translate(dx,dy);
hair('M138 68 Q163 44 153 46 Q142 53 175 59');
nib('M171 58 C160 66 128 90 149 90 Q165 89 185 66 Q141 102 150 84 Q161 72 178 59Z');ink.restore()}
rr(0);rr(42);
nib('M239 53 L247 53 Q206 94 222 88 Q238 84 272 53 L279 53 C251 81 229 112 193 119 Q178 118 211 103 Q252 87 289 65 Q260 88 213 103 Q189 114 193 117 Q218 114 263 64 Q217 103 212 86 Q210 80 239 53');
hair('M203 86 L240 53');
nib('M374 10 C334 2 292 60 359 45 C409 34 435 2 391 16 C359 26 303 83 329 89 C352 96 405 45 378 50 Q352 54 343 92 Q340 99 345 104 Q334 80 362 59 Q393 40 375 62 Q350 91 330 87 Q321 78 364 41 Q394 12 411 15 Q417 30 356 44 Q305 54 342 22 Q357 11 374 10');
nib('M447 3 L455 2 L386 78 Q447 31 433 64 Q389 106 441 74 L461 54 Q410 104 409 85 Q408 80 425 62 Q441 43 399 69 L376 89 L369 89Z');
rr(306);
nib('M504 53 L512 53 Q464 105 508 81 L544 50 Q500 94 482 89 Q474 86 504 53 M519 34 C524 30 530 34 523 40 C515 45 511 39 519 34');
function flourish(dx){ink.save();ink.translate(dx,0);
hair('M516 75 L545 50 M538 84 Q551 86 565 68');
nib('M546 45 Q550 47 545 52 C545 65 555 81 530 89 C509 95 506 82 517 80 Q523 82 516 86 C536 99 542 65 542 55 Q541 48 546 45');ink.restore()}
flourish(0);
nib('M589 27 L597 27 L551 80 Q535 102 590 59 Q534 110 543 80Z');hair('M563 42 L602 42');
nib('M591 53 L599 53 L574 80 Q628 33 617 64 L599 82 Q648 37 642 59 Q609 101 642 81 L662 64 Q622 103 619 85 Q618 81 634 62 Q646 44 592 89 L585 89 Q643 24 568 89 L560 89Z');
nib('M690 60 C700 37 637 65 642 86 Q647 100 687 64 Q650 111 707 72 L723 57 Q699 79 679 88 Q673 89 705 53 L697 53 L689 62 Q652 96 649 87 C648 75 695 38 690 60');
flourish(193);
const titleCanvas=document.querySelector('#titleArt');if(titleCanvas?.getContext)titleCanvas.getContext('2d').drawImage(letters,0,-85);
let pixels=ink.getImageData(0,0,1800,465).data,grains=[];
for(let y=0;y<465;y+=4)for(let x=0;x<1800;x+=4)if(pixels[(y*1800+x)*4+3]>80)grains.push([x/3-300,y/3-77,rand(),rand(),rand()]);
// Measure in stage coordinates so a CSS-rotated phone uses the same landing plane.
function measureWishFloor(){
 const bar=$('nav');
 wishFloor=bar.offsetHeight && bar.offsetTop>h/2 && bar.offsetLeft<X+300*Math.min(w/1060,h/750)
  ? Math.min(h,bar.offsetTop):h;
}
function wishLevel(unit){
 return Math.min(portrait?h-48*unit:h*.93,wishFloor-52*unit-3);
}
const touchdown=30.6;
function wishPose(u,unit,end){
 const p=ease((u-25.2)/(touchdown-25.2)),tilt=ease((u-27.7)/3.1);
 const air=sin(pi*p),sway=ease((u-23.5)/1.3)*(1-p);
 return {
  cx:X+unit*(72*air*cos(3.6*p)+6*sway*sin(1.9*u)),
  cy:lerp(portrait?Math.max(88,h*.125):h*.116,end,p)+unit*7*sway*sin(2.15*u),
  sx:unit*(1-.105*air-.05*tilt),sy:unit*cos(.97*tilt),
  roll:.072*air*cos(5*p)+.012*sway*sin(2*u),tilt
 }
}
function wishDust(u,unit,end){
 const age=u-touchdown;
 c.save();c.globalCompositeOperation='lighter';
 if(age> -1.6){
  const light=ease((age+1.6)/1.6);
  c.save();c.translate(X,end+12*unit);c.scale(unit,unit*.14);
  c.globalAlpha=light*(.28+.045*sin(2*u)+.32*Math.exp(-age*age*5));
  glow(0,0,322,'#92daff');c.restore();
 }
 if(age>=0 && age<1.65){
  const t=age/1.65,r=1-(1-t)**3;
  c.globalAlpha=.58*(1-t)**2;c.strokeStyle='#c0edff';c.lineWidth=Math.max(.7,unit);
  c.beginPath();c.ellipse(X,end+11*unit,(38+295*r)*unit,(3+36*r)*unit,0,0,2*pi);c.stroke();
 }
 if(u>24.5 && age<1.8){
  const count=mobile?68:126;
  for(let j=0;j<count;j++){
   const [x,y,a,b,g]=grains[(j*337)%grains.length];
   let px,py,alpha;
   if(age>=0 && j%2===0){
    const t=clamp(age/(.8+b)),side=x<0?-1:1;
    px=X+unit*(x*.65+side*(80+110*a)*(2*t-t*t));
    py=end+unit*(12+(g-.5)*32*t-(24+48*b)*sin(pi*t));
    alpha=(1-t)*.92
   }else{
    const t=(u*.83+a)%1,pose=wishPose(u-t*.86,unit,end);
    px=pose.cx+x*pose.sx+unit*30*t*sin(5*t+g*6);
    py=pose.cy+y*pose.sy+unit*t*(b>.76?115:-42);
    alpha=sin(pi*t)*ease((u-24.5)/1.2)*(1-ease((age+.2)/1.35))
   }
   if(alpha<=.01||py>end+36*unit)continue;
   c.globalAlpha=alpha;
   if(j%13===0)star(px,py,4*unit+1);
   else{c.fillStyle=g>.68?'#ffe2a3':'#c7eeff';const size=Math.max(.85,unit*(1+2*b));c.fillRect(px,py,size,size)}
  }
 }
 c.restore()
}
const phoneGrains=grains.filter(pt=>pt[4]<.16);
function wish(u){
 if(u<19.8)return;
 const unit=Math.min(w/(portrait?710:1060),h/750),end=wishLevel(unit);
 const {cx,cy,sx,sy,roll,tilt}=wishPose(u,unit,end);
 wishDust(u,unit,end);
 c.save();c.globalCompositeOperation='lighter';
 if(u<24.16)for(let [x,y,a,b,g] of (mobile?phoneGrains:grains)){if(mobile&&lowPower&&g>.08)continue;
 let src=fireworks[Math.floor(a*14)],age=u-19.8-a*1.25;if(age<0)continue;
 let p=ease((age-.47)/2.1),r=(1-p)*Math.min(w,h)*.16*b*(1-Math.exp(-age*4)),angle=g*6.283;
 let xx=X+src.x*w*(1-p)+cos(angle)*r+x*sx*p,yy=src.y*h*(1-p)+sin(angle)*r+(cy+y*sy)*p-55*sin(pi*p)*b;
 c.globalAlpha=1-ease((u-23.18)/.97);c.fillStyle=p<.72?src.col:g<.4?'#fff':'#acd8ff';let sz=(1.25+1.7*b)*Math.max(.58,unit);c.fillRect(xx,yy,sz,sz);
 if(g<.025&&sin(6*u+b*121)>.45)star(xx,yy,5*unit+1)
 }
 c.restore();
 if(u>23.18){
 c.save();c.translate(cx,cy);c.rotate(roll);c.scale(sx,sy);
 const shine=ease((u-23.18)/.74)*(1-tilt*.07*(1+sin(2*u)));
 c.globalAlpha=shine;
 c.shadowColor='#331738';c.shadowBlur=(mobile||portrait)?0:7;c.shadowOffsetY=3;c.drawImage(letters,-300,-77,600,155);
 c.shadowOffsetY=0;c.shadowColor='#74beff';c.shadowBlur=(mobile||portrait)?0:9;c.drawImage(letters,-300,-77,600,155);
 c.shadowBlur=0;c.globalCompositeOperation='lighter';
 for(let j=0;j<12;j++){let [x,y]=grains[(j*187)%grains.length];let q=sin(2.35*u+j*5.75);
 if(q>.4){c.globalAlpha=shine*ease((q-.4)/.6);star(x,y,10*q)}}
 c.restore()}
}
const entry=-Math.asin(208/264)/(12*pi);
function journey(p){
 const t=clamp((p-.01)/.99),r=.055;
 // Accelerate out of the first frame without a kink at the bottom.
 const distance=t<r?t*t/(2*r):t-r*.5;
 return track(entry+(.866-entry)*distance/(1-r/2))
}
function cover(im,size){
 if(im.sheet){c.drawImage(im.sheet,im.tx,im.ty,96,96,-size/2,-size/2,size,size);return}
 if(im.thumb){c.drawImage(im.thumb,-size/2,-size/2,size,size);return}
 let side=Math.min(im.naturalHeight,im.naturalWidth);
 if(side)c.drawImage(im,(im.naturalWidth-side)/2,(im.naturalHeight-side)/2,side,side,-size/2,-size/2,size,size)
}
// Use an undistorted local coordinate system for the faceted tree topper.
// Symmetric light traces start at the lower notch. No central fill or flare.
function crown(u,sx,sy){
 const phase=ease((u-19.35)/1.85);if(!phase)return;
 const r=Math.min(1.37,Math.max(1,.84/sx))*(.97+.03*phase+.014*sin(u*2.1));
 c.save();c.translate(0,76);c.scale(r,r*sx/sy);
 const point=j=>{const a=pi/2-j*pi/5,R=j%2?32:14.2;return [R*cos(a),R*sin(a)]};
 const q=phase*5;
 c.lineJoin='round';c.lineCap='round';c.beginPath();
 for(let side of [-1,1]){
  c.moveTo(0,14.2);
  for(let j=0;j<q;j++){
   const p=point(j),n=point(j+1),f=clamp(q-j);
   c.lineTo(side*lerp(p[0],n[0],f),lerp(p[1],n[1],f));
  }
 }
 const breathe=.86+.12*sin(u*2.2);
 c.globalAlpha=ease(phase*5)*breathe;
 for(let [width,col] of [[10,'#6aafff20'],[6,'#b1e1ff3d'],[3.7,'#e5f9ff70']]){
  c.lineWidth=width;c.strokeStyle=col;c.stroke()
 }
 c.globalCompositeOperation='source-over';c.strokeStyle='#ffffff';c.lineWidth=2.25;c.globalAlpha=ease(phase*6);c.stroke();
 c.globalCompositeOperation='lighter';
 for(let side of [-1,1]){
  let v=phase<1?q:(u-21.2)*1.3%5,j=Math.floor(v),p=point(j),n=point(j+1);
  c.globalAlpha=phase<1?.95:.55;glow(side*lerp(p[0],n[0],v-j),lerp(p[1],n[1],v-j),5.4,'#e0f7ff')
 }
 for(let i=0;i<28;i++){let [a,b,f,g]=motes[i],theta=a*2*pi+u*.105,r=37+26*f;
  c.globalAlpha=phase*(.5+.5*sin(g*6+u*2.1))**2;
  if(i%6===0)star(r*cos(theta),r*sin(theta),3+3*b,'#d8f3ff');else disc(r*cos(theta),r*sin(theta),.5+g*.5,'#effaff')
 }
 c.globalAlpha=phase;star(0,-32,4.5+2*sin(u*2.1),'#ecfaff');c.restore()
}
// Smoothly accelerate and decelerate, with a slower, wider first turn.
function climb(seconds){
 const t=clamp(seconds/15.6),k=.11;
 const x=t<k?t*t/(2*k*(1-k)):t>1-k?1-(1-t)**2/(2*k*(1-k)):(t-k*.5)/(1-k);
 return x*(.81+.19*x)
}
const veilLayer=document.createElement('canvas');
veilLayer.width=1000;veilLayer.height=1040;
const fog=veilLayer.getContext('2d');
function grow(up,p){
 if(up<=0)return;
 const y=590-p*535;
 if(p<1||!grow.done){
 if((mobile||portrait) && grow.frame===Math.floor(up*(mobile?12:22)) && p<1 && !grow.done){
 c.save();c.globalAlpha=.96*ease(up/2);c.drawImage(veilLayer,-310,0,620,650);c.restore();return}
 grow.frame=Math.floor(up*(mobile?12:22));
 fog.setTransform(1,0,0,1,0,0);fog.clearRect(0,0,1000,1040);
 fog.globalCompositeOperation='source-over';fog.drawImage(pine,0,0,1000,1040);
 fog.globalCompositeOperation='destination-in';
 const g=fog.createLinearGradient(0,(y-29)*1.6,0,(y+68)*1.6);
 g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.38,'rgba(255,255,255,.26)');g.addColorStop(.8,'rgba(255,255,255,.89)');g.addColorStop(1,'white');
 fog.fillStyle=g;fog.fillRect(0,0,1000,1040);grow.done=p===1
 }
 c.save();c.globalAlpha=.96*ease(up/2);c.drawImage(veilLayer,-310,0,620,650);c.restore();
}
function cityBackground(){
 const el=document.createElement('canvas');el.width=2560;el.height=1440;
 const g=el.getContext('2d');g.scale(2,2);let seed=284,R=()=>((seed=seed*16807%2147483647)/2147483647);
 function box(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
 function shape(color,...points){g.fillStyle=color;g.beginPath();for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);g.fill()}
 function grad(y,h,...colors){let f=g.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>f.addColorStop(i/(colors.length-1),v));return f}
 function light(x,y,r,color){let f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,color);f.addColorStop(1,color.slice(0,7)+'00');box(x-r,y-r,2*r,2*r,f)}
 box(0,0,1280,720,grad(0,490,'#040a21','#12335d','#4278a6','#ffc2ac'));
 for(let k=0;k<1450;k++)box(R()*1280,R()*356,R()*1.7,1,'#fffcdcaa');
 light(942,109,164,'#bdedff90');g.beginPath();g.arc(942,109,34,0,7);g.fillStyle='#ebf6ff';g.fill();
 for(let j=0;j<3;j++)for(let i=-140;i<1500;i+=110+R()*130){
 let y=170+R()*100+j*72,d=178+R()*102;
 shape(['#56799f','#305382','#16395c'][j],i-d,506,i-d*.41,y+72,i,y,i+d*.35,y+65,i+d,506);
 shape('#cce5ff78',i,y,i-d*.41,y+72,i-d*.64,y+161,i-20,y+62,i+18,y+90);
 shape('#effaffba',i,y,i-74,y+67,i-25,y+33,i-18,y+44,i,y+19,i+37,y+47)}
 box(0,465,1280,255,grad(465,255,'#94bdd9','#355b85','#92b2df','#21426d'));
 function home(x,y,s){
 g.save();g.translate(x,y);g.scale(s,s);box(-35,-42,70,42,'#192e4b');
 for(let k=0;k<4;k++){let a=-28+k*15;box(a,-28,9,16,'#ffbd5a');light(a+5,-22,19,'#ff9a3390');box(a+4,-29,1,18,'#713f36');box(a,-20,10,1,'#613b32')}
 box(15,-74,8,33,'#2d3551');shape('#9ec4ef',-46,-41,-18,-80,23,-80,45,-41);shape('#ecf8ff',-46,-39,-19,-82,-10,-82,20,-39,-16,-69);box(-46,-43,92,5,'#e6f8ff');g.restore()}
 for(let i=0;i<35;i++)home(i*39,474,.32+R()*.22);
 for(let x of [150,1140]){
 light(x,329,178,'#ff782aac');box(x-45,247,90,240,'#412a39');box(x-39,250,78,214,grad(250,220,'#ff682c','#fff3b5','#ff611c'));
 for(let i=-4;i<=4;i++)box(x+i*10-3,249,6,214,'#472634');
 for(let off of [247,273,365,413,458]){box(x-52,off,104,10,'#1b2844');box(x-53,off,106,2,'#afdcff')}
 for(let i=-1;i<=1;i++){box(x+i*21-6,200,12,45,'#283657');light(x+i*21,195,26,'#ff974ac9')}
 shape('#9ac4eb',x-61,247,x-31,221,x+31,221,x+61,247);light(x,341,110,'#ff721572')}
 for(let k=0;k<2;k++)for(let i=0;i<10;i++){let x=R()*409;home(k?1280-x:x,490+R()*40,.66+R()*.62)}
 for(let i=0;i<42;i++){let a=R()*281,x=i%2?a:1280-a,y=547,H=(1-a/312)*(110+R()*243);for(let j=0;j<5;j++){let b=H*(.12+.03*j),z=y-H+j*H*.15;shape('#122847',x,z,x-b,z+.42*H,x+b,z+.42*H);shape('#cbe5fd',x,z,x-b,z+.32*H,x,z+.21*H,x+b,z+.31*H)}}
 for(let i=0;i<8900;i++)box(R()*1280,552+R()*168,1+R()*2,R()*1.5,'#d3edff44');
 for(let k=0;k<2;k++)for(let i=0;i<37;i++){let t=i/36,x=t*411,y=23+65*Math.sin(t*3.46);if(k)x=1280-x;light(x,y,15,'#ffaf46df');box(x-2,y,4,6,'#fff5cc')}
 return el.toDataURL('image/jpeg',.94)
}

function track(p){
 const phase=12*pi*p,z=cos(phase),mix=ease((p-.025)/.03);
 const taper=1-p*mix;
 // The first arc is symmetric about its lowest point. Blend into the helix
 // with zero change in slope at both blend boundaries.
 return [-264*taper*sin(phase),lerp(588-29*(1-z),86+(1-p)*(488+14*z),mix),z]
}
let hidePhotos=false;
$('#togglePhotos').onclick=e=>{
 hidePhotos=!hidePhotos;
 e.target.textContent=hidePhotos?'显示照片':'隐藏照片';
 links.forEach(b=>b.hidden=true);paint()
};
// Use the same camera for scenery and HTML photo targets. Controls stay fixed.
const scenery=$('main');
function camera(sec){
 if(mobile){if(scenery.style.scale){scenery.style.scale="";scenery.style.translate=""}return}
 const move=reduced.matches?0:1;
 const approach=ease(sec/6.8)-ease((sec-9)/15);
 const skyward=ease((sec-25)/6)-ease((sec-36)/6);
 const zoom=1+move*(.048*approach+.033*skyward);
 scenery.style.scale=String(zoom);
 scenery.style.translate='0 '+(move*h*(.012*skyward-.014*approach*ease((sec-4)/3)))+'px';
}
function townLight(sec,reveal,s){
 c.save();c.globalCompositeOperation='lighter';
 for(const side of [-1,1]){
  const x=X+side*514*s,y=h*.48;
  c.globalAlpha=reveal*(.24+.055*sin(sec*1.7+side)+.028*sin(sec*4));
  wash(x,y,132*s,175*s,'#ff973d');
  wash(x,h*.84,128*s,23*s,'#ffb653')
 }
 c.globalAlpha=reveal*(.14+.04*cos(sec*.62));
 wash(X,h*.28,w*.42,h*.19,'#4bcfc7');
 c.restore()
}
// Faceted ice tips are pre-rendered with the existing pine texture.
pc.save();
for(let i=0;i<920;i++){
 const [a,b,f,g]=motes[i%680],v=(1+Math.floor(i/61))/16;
 const theta=a*2*pi+i*.05,r=249*v*(.76+.24*b);
 const x=337+r*cos(theta),y=82+v*484+r*.085*sin(theta)+f*12;
 pc.save();pc.translate(x,y);pc.rotate(-cos(theta)*.96);
 pc.globalAlpha=.22+.49*g;pc.fillStyle=sin(theta)>0?'#e2ffff':'#80c8ee';
 const len=3+8*f;
 pc.beginPath();pc.moveTo(0,-len);pc.lineTo(1.5,0);pc.lineTo(0,len*.42);pc.lineTo(-1.5,0);pc.closePath();pc.fill();
 pc.fillStyle='#75b5f7';pc.fillRect(0,-len*.56,.8,len*.8);pc.restore()
}
pc.restore();
function crystalBase(sec,p){
 if(p<=0)return;
 c.save();
 c.globalAlpha=.22*ease(p/.14);
 c.save();c.translate(0,595);c.scale(1,-.18);
 c.drawImage(veilLayer,-310,-590,620,650);c.restore();
 c.globalAlpha=ease(p/.12)*(.28+.055*sin(sec*2));
 wash(0,592,316,43,'#6fe5ff');
 wash(0,588,176,19,'#ffe3a0');
 for(let j=0;j<54;j++){
  const a=2*pi*j/54+sec*.067;
  c.globalAlpha=ease(p/.12)*(.46+.36*cos(a*6+sec));
  const x=272*cos(a),y=591+26*sin(a);
  if(j%9===0)star(x,y,5,'#9fffff');else disc(x,y,1.45,'#d5ffff')
 }
 c.restore()
}
function goldThread(sec,p){
 c.save();c.lineCap='round';
 const steps=mobile?288:468;
 for(let j=0;j<steps*p;j++){
  const v=j/steps,a=v*12*pi+.52,r=251*(1-v),z=cos(a);
  const x=-r*sin(a),y=86+(1-v)*(486+18*z);
  if(j%4===0||!j)c.beginPath();
  if(!j)c.moveTo(x,y);
  else{const t=(j-1)/steps,b=t*12*pi+.52;c.moveTo(-251*(1-t)*sin(b),86+(1-t)*(486+18*cos(b)))}
  c.lineTo(x,y);
  if(j%4===3||j+1>=steps*p){
   c.globalAlpha=ease((p-v)*24)*(.49+.38*z);
   c.strokeStyle='#ffcf76';c.lineWidth=1.75;c.stroke()
  }
  if(j%(mobile?8:13)===0&&z>-.4){
   c.globalAlpha=ease((p-v)*18)*(.6+.38*sin(sec*2+j));
   glow(x,y,9,'#ffb43c');disc(x,y,2,'#fff0ba')
  }
 }
 c.restore()
}
function dedication(sec){
 if(sec<51||sec>66)return;
 const alpha=ease((sec-51)/1.6)*(1-ease((sec-63)/3));
 const size=Math.min(26,w/21,h/13.6);
 const lines=['我们来自不同的地方，','却在同一片冰雪中相遇。','从初入雪原，到并肩作战，','一路走来，幸有彼此相伴。','愿炉火不熄，愿友谊长存。','朋友们，圣诞快乐！'];
 c.save();c.fillStyle='#031127';c.globalAlpha=.84*alpha;c.fillRect(0,0,w,h);
 c.translate(X,h*.48);c.textAlign='center';c.textBaseline='middle';
 c.shadowColor='#061226';c.shadowBlur=6;
 lines.forEach((line,i)=>{
  const show=ease((sec-51.65-i*1.34)/1.24);
  c.globalAlpha=alpha*show;c.fillStyle=i>=4?'#ffe4a3':'#f2faff';
  c.font=(i===5?1.19:1)*size+'px "STKaiti","KaiTi","Songti SC",serif';
  c.fillText(line,0,(i*1.56-4.7+Math.floor(i/2)*.42+(1-show)*.45)*size)
 });
 c.globalAlpha=alpha*ease((sec-59.7)/1.25);c.fillStyle='#f4dca9';
 c.font='italic '+size*.77+'px Georgia,serif';c.fillText('Merry Christmas  ·  2026',0,5.67*size);
 c.shadowBlur=0;
 for(let j=0;j<130;j++){
  const [a,b,f,g]=motes[j],p=ease((sec-62.6-.9*a)/2.45);
  if(!p)continue;
  c.globalAlpha=sin(pi*p)*g;
  const x=(b-.5)*size*(12+12*p),y=(f-.5)*size*9-p*p*h*.52;
  if(j%12===0)star(x,y,4);else disc(x,y,1+g,'#fff0c3')
 }
 c.restore()
}
const actorSpots=[],bursts=[];
let treeSpot,press,previousTap,weather=0;
function localPoint(e){
 const r=scenery.getBoundingClientRect();
 return turned?[(e.clientY-r.top)*w/r.height,(r.right-e.clientX)*h/r.width]:
 [(e.clientX-r.left)*w/r.width,(e.clientY-r.top)*h/r.height]
}
scenery.addEventListener('pointerdown',e=>{
 press=null;if(!active||cinema||!viewer.hidden||e.target.closest('button')||!e.isPrimary)return;
 const [x,y]=localPoint(e);
 if(e.pointerType==='touch')scenery.setPointerCapture(e.pointerId);
 press={x,y,start:performance.now()}
});
scenery.addEventListener('pointercancel',()=>press=null);
scenery.addEventListener('pointerup',e=>{
 if(!press||!active||cinema||!viewer.hidden)return;
 const [x,y]=localPoint(e),{x:x0,y:y0,start}=press,now=performance.now();press=null;
 if(Math.abs(x-x0)>64&&Math.abs(y-y0)<40){
  weather=(weather+(x>x0?1:2))%3;paint();return
 }
 if(Math.hypot(x-x0,y-y0)>20)return;
 const actor=actorSpots.find(p=>Math.abs(x-p.x)<p.width*.55&&y>p.y-p.height&&y<p.y);
 const top=treeSpot&&time>26&&Math.hypot(x-X,y-treeSpot.top)<Math.max(25,h*.065);
 const hold=treeSpot&&now-start>600&&Math.abs(x-X)<w*.23&&y>treeSpot.top&&y<treeSpot.base;
 const heart=y<h*.61&&previousTap&&now-previousTap.at<400&&Math.hypot(x-previousTap.x,y-previousTap.y)<45;
 previousTap={x,y,at:now};
 if(!actor&&!top&&!hold&&!heart&&y<h*.73)return;
 bursts.push({x:actor?.x??x,y:actor?.y??y,at:now,actor,kind:actor?'hero':top?'gold':hold?'halo':heart?'heart':'ice'});
 if(bursts.length>4)bursts.shift()
});
function drawBursts(now){
 while(bursts.length&&now-bursts[0].at>2400)bursts.shift();
 if(!active||!viewer.hidden)return;
 snow.save();
 for(const {x,y,at,actor,kind} of bursts){
  const age=(now-at)/1000,p=clamp(age/1.55),r=(1-(1-p)**3)*Math.min(w,h);
  if(actor){
   snow.globalAlpha=ease(age/.25)*(1-ease((age-1.45)/.85));
   snow.fillStyle='#fff3c6';snow.textAlign='center';snow.font='bold 15px serif';
   snow.shadowColor='#061022';snow.shadowBlur=5;
   snow.fillText(['愿炉火长明','愿你岁岁平安','并肩迎接初雪','圣诞快乐'][actor.id%4],Math.max(62,Math.min(w-62,x)),y-actor.height-10-p*14);
   snow.shadowBlur=0
  }
  for(let i=0;i<80;i++){
   const [a,b,f,g]=motes[i],theta=i*pi/40;
   const size=r*(kind==='halo'?.83:kind==='gold'?.29:.13)*(.42+b*.58);
   let dx=cos(theta)*size,dy=sin(theta)*size;
   if(kind==='heart'){dx=r*.155*sin(theta)**3;dy=-r*.01*(13*cos(theta)-5*cos(2*theta)-2*cos(3*theta)-cos(4*theta))}
   if(kind==='ice'||actor)dy=-Math.abs(dy);
   snow.globalAlpha=(1-p)*(.56+.44*cos(a*8+age*13)**2);
   snow.fillStyle=kind==='heart'?'#ffb3ca':kind==='ice'?'#b5edff':'#ffe89b';
   snow.fillRect(x+dx,y+dy+24*p*p,1+2*f,1+2*f)
  }
 }
 snow.restore()
}
// Reuse the expensive canvas passes independently from the moving photos.
function cachedPass(cache,rate,draw,stamp=''){
 if(!mobile){draw();return}
 const key=[Math.floor(time*rate),w,h,d,stamp].join(':');
 if(cache.key!==key){
  if(!cache.canvas){
   cache.canvas=document.createElement('canvas');cache.ctx=cache.canvas.getContext('2d')
  }
  const target=cache.canvas;
  if(target.width!==sceneContext.canvas.width||target.height!==sceneContext.canvas.height){
   target.width=sceneContext.canvas.width;target.height=sceneContext.canvas.height
  }
  c=cache.ctx;c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);c.save();
  try{draw();cache.key=key}finally{c.restore();c=sceneContext}
 }
 c.drawImage(cache.canvas,0,0,w,h)
}
const airPass={},treePass={};
function paint(){
 // Keep the tree, characters and photos on one clock. Fireworks follow the crown.
 const up=time-liftOff,u=up+4.5,finale=time-19.5;
 const reveal=mobile ? .55+.45*ease(time/4):.24*ease(time/2.5)+.76*ease((time-3.5)/9);
 let progress=climb(up),scaleX=portrait?Math.min(w/810,h/880):Math.min(w/1280,h/720),scaleY=portrait?Math.min((h-120)/820,w/500):scaleX;
 Y=portrait?(h-120-660*scaleY)*.28:(h-720*scaleY)*.63;
 if(portrait){Y+=Math.min(h*.085,scaleY*103);scaleY*=.966}else{Y+=scaleY*15;scaleY*=1.002}
 if(portrait){
 const band=Math.min(w/448,h/775),base=h-68-194*band;
 const top=Math.max(92,h*.119);
 scaleY=(base-top)/510;
 scaleX=Math.min(w/(w<h?744:658),scaleY*1.12);
 Y=top-78*scaleY;
 }
 let space=(ease((finale-18.7)/4.3)-ease((finale-25.4)/3.7))*(portrait?Math.max(.065,(Math.max(88,h*.125)+Math.min(w/710,h/750)*70+scaleX*65-Y-78*scaleY)/(508*scaleY)):.166);
 // Keep the bottom photo clear of the inscription as it settles.
 if(mobile && !portrait && finale>25){
  const unit=Math.min(w/1060,h/750);
  const room=wishLevel(unit)-84*unit-Y;
  const fit=lerp(1,Math.max(.68,Math.min(1,room/(588*scaleY))),ease((finale-25)/4.8));
  scaleX*=fit;scaleY*=fit
 }
 Y+=space*scaleY*586;scaleY*=1-space;
 c.clearRect(0,0,w,h);c.fillStyle='rgba(1,3,12,'+(1-reveal)+')';c.fillRect(0,0,w,h);
 camera(time);
 cachedPass(airPass,lowPower?5:9,()=>{atmosphere(time,reveal);townLight(time,reveal,Math.min(w/1280,h/720));
 if(weather){c.save();c.globalCompositeOperation='lighter';wash(X,h*.25,w*.8,h*.9,weather===1?'#4cfacf36':'#e387ff36');c.restore()}
 },weather);
 sky(finale);actorSpots.length=0;cast(time-20);
 treeSpot={top:Y+76*scaleY,base:Y+588*scaleY};
 const settled=up>17&&!(finale>18.7&&finale<30);
 cachedPass(treePass,settled?(lowPower?3:6):30,()=>{
 c.save();c.translate(X,Y);c.scale(scaleX,scaleY);c.globalCompositeOperation='lighter';
 if(up<0){
 birth(time)
 }else{
 snowWake(time);
 c.globalAlpha=.6+.15*sin(up*2);wash(0,589,287,33,'#a6e2ff9f');wash(0,592,195,12,'#ffe1aa9f');
 c.save();c.globalAlpha=ease(up/1.85);
 for(let j=0;j<3;j++)ring(0,590,218+j*26+sin(u+j)*9,.094,'#baf5ff72');
 c.restore();c.globalAlpha=1;
 c.save();c.beginPath();c.rect(-360,100,720,555);c.clip();grow(up,progress);crystalBase(u,progress);goldThread(u,progress);
 for(let [v,a,k,b] of sparks){if((mobile||portrait)&&k<(lowPower?.78:.58))continue;
 let tw=ease((progress+v-1.005-.061*b)/.103);if(!tw)continue;c.globalAlpha=tw;
 let x=v*230*cos(a),y=86+v*457+v*39*sin(a),z=.12+.88*cos(u*2+b*12)**6;
 glow(x,y,(4+8*k)*z,'#92c6ffb0');if(k>.8)star(x,y,4*z,'#e4faff');else glow(x,y,3*z,'#fff')}
 c.globalAlpha=1;ornaments(u,progress,scaleX,scaleY);
 // A single luminous stroke runs through the entry and all six turns.
 c.save();c.beginPath();
 const start=-.04166*ease(up/1.72);
 c.moveTo(...track(start));
 for(let j=Math.ceil(1440*start);j<=1440*progress;j+=(mobile||portrait)?3:1){
  let [x,y]=track(j/1440);c.lineTo(x,y)
 }
 c.lineTo(...track(progress));c.globalAlpha=ease(up/1.52);c.lineCap='round';c.lineJoin='round';
 for(let [width,tint] of [[9,'#4a97ff21'],[4,'#94d4ff45'],[1.25,'#effcff']]){
 c.lineWidth=width;c.strokeStyle=tint;c.stroke()}
 for(let j=0;j<416;j+=(mobile||portrait)?3:1){
  let v=((j/416+u*.018)%1)*1.04166-.04166;
  if(v<start||v>progress||v>.96)continue;
  let [x,y]=track(v);disc(x+sin(j*7)*2.6,y+sin(j*25)*2.6,.85,'#e1faff')
 }
 c.restore();
 if(u<20.2||(!mobile&&!portrait))for(let j=0;j<145;j++){let p=progress-j*.00041;if(p<0)break;let [x,y]=track(p);c.globalAlpha=(1-.99*ease((u-18.8)/1.36))*(1-j/145)*(.5+.5*cos(j*2+u));disc(x+sin(j*32)*j*.13,y+sin(j*13)*j*.13,2,'#ffe8a2')}
 c.restore();let [x,y]=track(progress);
 const end=ease((u-19.52)/1.18);
 c.save();c.globalAlpha=1-end;c.translate(x,y);
 c.rotate(.32*sin(up*1.8)*(1-ease(up/2)));
 jewel(0,0,(32+3*sin(u*3))*(1-.86*end),u);c.restore();
 crown(u,scaleX,scaleY)
 }
 c.restore();
 },wishFloor);
 const riseSeconds=45, photoGap=riseSeconds/Math.min(15,photos.length), cycleSeconds=photoGap*photos.length;
 let cards=[];if(!hidePhotos)photos.forEach((im,i)=>{let b=links[i],age=up-1.18-i*photoGap;if(age>=-5&&!im.failed&&(age%cycleSeconds<riseSeconds||age%cycleSeconds>cycleSeconds-5))preparePhoto(im);if(age<0||im.failed||(!im.sheet&&!im.thumb&&!im.naturalWidth)){if(!b.hidden)b.hidden=true;return}let p=(age%cycleSeconds)/riseSeconds;if(p>=1){if(!b.hidden)b.hidden=true;return}let [xx,yy,z]=journey(p),fade=ease(p/.042)*ease((1-p)/.048);let size=(65-25*p)*(.76+.24*ease(p/.20))*(1+.21*z)*scaleX*fade*(portrait?1.08:1);cards.push({x:X+xx*scaleX,y:Y+yy*scaleY,z,im,i,b,size,fade})});
 cards.sort((a,b)=>a.z-b.z).forEach(({x,y,z,im,i,b,size,fade},order)=>{
 b.photoSize=size;if(b.hidden!==(size<8))b.hidden=size<8;if(size<3)return;c.save();c.translate(x,y);c.rotate(.105*sin(i*43+u*.55));c.globalAlpha=(.735+.265*z)*fade;c.fillStyle='#effaff';c.shadowColor='#bfe7ff';c.shadowBlur=(mobile||portrait)?0:9;c.fillRect(-size/2,-size/2,size,size);c.shadowBlur=0;let pad=Math.min(2,size*.04);cover(im,size-2*pad);c.globalCompositeOperation='lighter';star(size/2,-size/2,size*.2);c.restore();
 if(mobile){
  if(!b.slotSize){b.style.left='0';b.style.top='0'}
  const side=Math.max(32,Math.round(size));
  if(b.slotSize!==side){b.style.width=b.style.height=side+'px';b.slotSize=side}
  if(b.style.zIndex!==String(order))b.style.zIndex=order;
  b.style.transform='translate('+Math.round(x-side/2)+'px,'+Math.round(y-side/2)+'px)';
  return
 }
 b.style.cssText='left:'+x+'px;top:'+y+'px;width:'+Math.max(32,size)+'px;height:'+Math.max(32,size)+'px;z-index:'+order});
 fairydust(u);wish(finale);screening(time);dedication(time-1);
 body.classList.toggle('dedicating',time>52&&time<67);
 if(!ready&&up>1){ready=true;body.classList.add('ready');$('#tip').textContent='轻点星光，放大照片'}
}
function loop(now){if(mobile&&(!viewer.hidden||document.hidden)){last=now;requestAnimationFrame(loop);return}if(now-last>=(mobile||portrait?31:15)){let dt=Math.min(.15,(now-last)/1000);last=now;let u=now/1000;snow.clearRect(0,0,w,winterHeight);snow.globalAlpha=active?ease(time/4):1;for(let i=0;i<155;i+=(mobile||portrait)?2:1){let x=(i*177.37+sin(u*.4+i)*21+w)%w,y=(i*187.39+u*(8+i%31)*(1+.45*(i%3)))%h;snow.fillStyle='rgba(255,255,255,'+(.17+.48*(i%9)/9)+')';snow.beginPath();snow.arc(x,y,.44+i%6*.19+(i%13===0?.95:0),0,7);snow.fill()}
drawBursts(now);
window.winterGifts?.update();
if(active&&viewer.hidden&&playing&&!window.winterGifts?.busy&&(!cinema||time<69)){time=cinema?Math.min(69,time+dt):time+dt;t+=dt;if((mobile||portrait)&&!lowPower&&time>1){slowFrames=Math.max(0,slowFrames+(dt>.043?1:-1));if(slowFrames>=6){lowPower=true;resize()}else paint()}else paint()}}requestAnimationFrame(loop)}
requestAnimationFrame(loop);
const picture=$('#viewer img'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
let photoOrigin,closing=false,flight=null,version=0;
function point(el){
 const r=el.getBoundingClientRect(), x=r.left+r.width/2,y=r.top+r.height/2;
 return turned?[y,winterHeight-x]:[x,y]
}
function glitter(x,y,count){
 for(let n=0;n<count;n++){
  const dot=document.createElement('i'),angle=Math.random()*2*pi,r=16+Math.random()*54;
  dot.className='glint';dot.textContent='✦';dot.setAttribute('aria-hidden','true');
  dot.style.cssText='left:'+x+'px;top:'+y+'px;font-size:'+(7+Math.random()*12)+'px';
  viewer.append(dot);
  dot.animate([{opacity:0,transform:'scale(.2)'},{opacity:1,offset:.24},{opacity:0,transform:'translate('+r*cos(angle)+'px,'+r*sin(angle)+'px) rotate(100deg) scale(.2)'}],{duration:480+Math.random()*280}).onfinish=()=>dot.remove()
 }
}
function fly(back){
 flight?.cancel();
 if(reduced.matches||!picture.animate)return;
 const [x,y]=point(photoOrigin),[cx,cy]=point(picture),dx=x-cx,dy=y-cy;
 const scale=Math.min(.45,(photoOrigin.photoSize||32)/Math.max(1,picture.offsetWidth,picture.offsetHeight));
 const frames=Array.from({length:17},(_,j)=>{
  const p=j/16,arc=sin(pi*p),a=1-p;
  return {transform:'translate('+dx*a+'px,'+(dy*a-arc*Math.min(62,h*.14))+'px) rotate('+((dx>0?1:-1)*(9*a-5*arc))+'deg) scale('+(scale*a+p+.09*arc)+')'}
 });
 flight=picture.animate(frames,{duration:back?560:800,direction:back?'reverse':'normal',easing:back?'ease-in-out':'cubic-bezier(.18,.69,.25,1)'});
 glitter(back?cx:x,back?cy:y,14);
 const current=flight;
 for(let n=1;n<=7;n++)setTimeout(()=>{
  if(current===flight&&!viewer.hidden){const [px,py]=point(picture);glitter(px,py,2)}
 },n*(back?68:90));
 return flight
}
// Draw the already visible tile synchronously; an outstanding request never hides it.
const albumCanvas=document.createElement('canvas');
albumCanvas.id='albumPhoto';
albumCanvas.setAttribute('role','img');
const albumBrush=albumCanvas.getContext('2d');
let largeRequest=null,albumTimer,fullPhoto=null;
function cancelLarge(){
 clearTimeout(albumTimer);
 if(largeRequest){
  largeRequest.onload=largeRequest.onerror=null;
  largeRequest.removeAttribute('src');largeRequest=null
 }
}
function fitAlbum(){
 const ratio=albumCanvas.width/albumCanvas.height;
 const width=Math.min(760,w*.85-14,Math.max(60,winterHeight-113)*ratio);
 albumCanvas.style.width=(width+14)+'px';
 albumCanvas.style.height=(width/ratio+26)+'px'
}
function displayPhoto(im,full){
 const ratio=full?full.naturalWidth/full.naturalHeight:1;
 const edge=full?Math.min(1350,Math.max(full.naturalWidth,full.naturalHeight)):192;
 albumCanvas.width=Math.max(1,Math.round(edge*Math.min(1,ratio)));
 albumCanvas.height=Math.max(1,Math.round(edge/Math.max(1,ratio)));
 const W=albumCanvas.width,H=albumCanvas.height;
 if(full)albumBrush.drawImage(full,0,0,W,H);
 else if(im.sheet)albumBrush.drawImage(im.sheet,im.tx,im.ty,96,96,0,0,W,H);
 else if(im.thumb)albumBrush.drawImage(im.thumb,0,0,W,H);
 else{
  albumBrush.fillStyle='#132944';albumBrush.fillRect(0,0,W,H);
  albumBrush.fillStyle='#ffedc5';albumBrush.font='13px sans-serif';albumBrush.textAlign='center';
  albumBrush.fillText('正在载入照片…',W/2,H/2)
 }
 fitAlbum()
}
function phonePhoto(im,ticket,first){
 cancelLarge();fullPhoto=null;
 albumCanvas.setAttribute('aria-label','圣诞回忆 '+(idx+1));
 displayPhoto(im,null);
 const counter=$('#viewer span'),number=(idx+1)+' / '+photos.length;
 if(!reduced.matches)albumCanvas.animate?.([
  {transform:first?'scale(.83) rotate(-3deg)':'scale(.97)'},{transform:'none'}
 ],{duration:first?270:140,easing:'ease-out'});
 function fetchFull(attempt){
  const img=largeRequest=new Image();
  img.fetchPriority='high';img.decoding='async';
  function fail(){
   if(ticket!==version||img!==largeRequest)return;
   cancelLarge();
   if(!attempt&&im.src.startsWith('photos/')){fetchFull(1);return}
   counter.textContent=number+(im.sheet||im.thumb?' · 预览':' · 加载失败');
   if(!im.sheet&&!im.thumb){
    albumBrush.clearRect(0,0,192,192);albumBrush.fillStyle='#26354b';
    albumBrush.fillText('轻点照片重试',96,96)
   }
  }
  img.onload=()=>{
   if(ticket!==version||img!==largeRequest)return;
   clearTimeout(albumTimer);largeRequest=null;
   fullPhoto=img;displayPhoto(im,img);counter.textContent=number
  };
  img.onerror=fail;
  albumTimer=setTimeout(fail,attempt?9500:5500);
  img.src=attempt?im.src+'?retry='+ticket:im.src
 }
 fetchFull(0)
}
albumCanvas.onclick=()=>{if(!fullPhoto&&!largeRequest)show(idx)};
function show(i,source){
 if(closing)return;
 release();
 const first=viewer.hidden,ticket=++version;
 if(first){photoOrigin=source||$('#album');viewer.hidden=false;
  if(!mobile&&!reduced.matches)viewer.animate?.([{backgroundColor:'#02091600',backdropFilter:'blur(0px)'},{backgroundColor:'#020916a8',backdropFilter:'blur(6px)'}],420);
  $('#close').focus()}
 flight?.cancel();flight=null;
 idx=(i+photos.length)%photos.length;
 $('#viewer span').textContent=(idx+1)+' / '+photos.length;
 if(mobile){
  if(picture.parentNode)picture.replaceWith(albumCanvas);
  stage.classList.add('reading');
  phonePhoto(photos[idx],ticket,first);return
 }
 if(albumCanvas.parentNode)albumCanvas.replaceWith(picture);
 picture.style.visibility='hidden';
 picture.onload=()=>{
  if(ticket!==version)return;
  picture.style.visibility='';
  if(first)fly(false);
  else if(!reduced.matches)picture.animate?.([{opacity:.2,transform:'scale(.96)'},{opacity:1,transform:'none'}],240)
 };
 let retried=false;
 picture.onerror=()=>{
  if(ticket!==version)return;
  const im=photos[idx];
  if(!retried&&im.src.startsWith('photos/')){
   retried=true;picture.src=im.src+'?retry='+ticket;return
  }
  if(im.sheet||im.thumb){
   const tile=document.createElement('canvas');tile.width=tile.height=96;
   const gc=tile.getContext('2d');
   if(im.sheet)gc.drawImage(im.sheet,im.tx,im.ty,96,96,0,0,96,96);
   else gc.drawImage(im.thumb,0,0,96,96);
   picture.onerror=null;picture.src=tile.toDataURL();
   $('#viewer span').textContent=(idx+1)+' / '+photos.length+' · 预览'
  }else{picture.style.visibility='';picture.alt='照片加载失败，请尝试下一张'}
 };
 picture.alt='圣诞回忆 '+(idx+1);picture.src=photos[idx].src
}
async function dismiss(){
 if(closing||viewer.hidden)return;
 closing=true;++version;cancelLarge();fullPhoto=null;stage.classList.remove("reading");
 if(picture.parentNode&&picture.naturalWidth&&picture.style.visibility!=='hidden'){
  const anim=flight?.playState==='running'?flight:fly(true);
  if(anim){
   if(anim.effect.getTiming().direction==='normal')anim.reverse();
   await anim.finished.catch(()=>{})
  }
 }
 viewer.hidden=true;closing=false;flight=null;
 viewer.querySelectorAll('.glint').forEach(el=>el.remove());
 photoOrigin.focus({preventScroll:true});wake()
}
$('#close').onclick=dismiss;$('#prev').onclick=()=>show(idx-1);$('#next').onclick=()=>show(idx+1);$('#album').onclick=()=>show(0);
viewer.onclick=e=>{if(e.target===viewer)dismiss()};
document.onkeydown=e=>{if(!viewer.hidden){if(e.key==='Escape')dismiss();if(e.key==='ArrowLeft')show(idx-1);if(e.key==='ArrowRight')show(idx+1)}};
const swipeX=p=>turned?p.clientY:p.clientX;
let sx;viewer.ontouchstart=e=>sx=swipeX(e.touches[0]);viewer.ontouchend=e=>{let dx=swipeX(e.changedTouches[0])-sx;if(Math.abs(dx)>48)show(idx-Math.sign(dx))};
$('#zoom').onclick=e=>e.target.textContent=body.classList.toggle('near')?'看全景':'看近景';
$('#again').onclick=e=>{playing=!playing;e.target.textContent=playing?'暂停星轨':'继续星轨'};
function sound(on){$('#sound').textContent=on?'暂停音乐':'开启音乐';if(on)audio.play().catch(()=>{$('#sound').textContent='开启音乐'});else audio.pause()}
$('#sound').onclick=()=>sound(audio.paused);
$('#box').onclick=()=>{active=true;playing=true;time=t=0;window.winterGifts?.reset();paint();body.className='on';measureWishFloor();wake();sound(true);$('#again').textContent='暂停星轨';$('#zoom').textContent='看近景';$('#tip').textContent='致并肩度过寒冬的朋友们'};
$('#replay').onclick=()=>{clearTimeout(quietTimer);cinema=false;bursts.length=0;scenery.style.scale='';scenery.style.translate='';body.className='';ready=active=false;window.winterGifts?.reset();sound(false);audio.currentTime=0;links.forEach(b=>b.hidden=true);c.clearRect(0,0,w,h)};

// Preserve the original labels for screen readers and tooltips.
const bar=$('nav'),root=document.documentElement;
root.classList.add('winter2');
const glyphs={
 replay:'M4 11a8 8 0 1 1 2 7M4 4v7h7',
 again:'M8 5v14M16 5v14',play:'M6 4l13 8-13 8Z',
 sound:'M9 17V6l11-2v11M9 10l11-2M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0M20 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 mute:'M3 3l18 18M9 17V9M9 6l11-2v11M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 album:'M3 5h18v15H3zM3 17l6-6 5 5 3-3 4 4M16 9h.5',
 togglePhotos:'M2 12Q12-3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 hidden:'M3 3l18 18M2 12Q5 8 7 8M10 5Q17 4 22 12L19 15M3 13Q8 20 15 18',
 screen:'M3 9V4h6M15 4h6v5M21 15v5h-6M9 20H3v-5',
 film:'M3 5h18v14H3zM10 9l5 3-5 3Z'
};
function icon(button){
 const label=button.textContent;
 const key=({'继续星轨':'play','开启音乐':'mute','显示照片':'hidden'})[label]||button.id;
 button.title=label;button.setAttribute('aria-label',label);
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#ffe9b9" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="'+glyphs[key]+'"/></svg>';
 button.style.setProperty('--glyph','url("data:image/svg+xml,'+encodeURIComponent(svg)+'")')
}
function addControl(id,label,fn){
 const b=document.createElement('button');b.id=id;b.textContent=label;b.onclick=fn;bar.append(b)
}
let quietTimer,cinema=false;
function wake(){
 if(!active||cinema)return;
 body.classList.remove('quiet');clearTimeout(quietTimer);
 quietTimer=setTimeout(()=>{if(active&&playing&&viewer.hidden&&!cinema)body.classList.add('quiet')},5000)
}
function exitCinema(){
 cinema=false;body.classList.remove('cinema');wake()
}
addControl('film','纯净观赏 · 从头播放，轻触退出',()=>{
 links.forEach(b=>b.hidden=true);hidePhotos=false;$('#togglePhotos').textContent='隐藏照片';
 audio.currentTime=0;$('#box').click();cinema=true;body.classList.add('cinema');
});
if(document.fullscreenEnabled||root.webkitRequestFullscreen)addControl('screen','切换全屏',async()=>{
 try{
  if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
  else await (root.requestFullscreen||root.webkitRequestFullscreen).call(root)
 }catch{bar.querySelector('#screen').hidden=true}
});
for(const b of document.querySelectorAll('nav button,#album,#togglePhotos')){
 icon(b);new MutationObserver(()=>icon(b)).observe(b,{childList:true})
}
stage.addEventListener('pointermove',wake,{passive:true});
stage.addEventListener('pointerdown',wake,{passive:true});
stage.addEventListener('click',e=>{
 if(cinema&&e.isTrusted){e.stopPropagation();exitCinema()}
},true);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&cinema)exitCinema();
 wake()
});
stage.addEventListener('focusin',wake);
function screening(sec){
 if(!cinema||sec<12||sec>=33)return;
 const slot=Math.floor((sec-12)/7),age=(sec-12)%7;
 const im=photos[Math.floor(slot*photos.length/3)];
 preparePhoto(im);if(!im.sheet&&!im.thumb&&!im.naturalWidth)return;
 const fade=ease((age-.6)/1.2)*(1-ease((age-5.1)/1.45));
 const size=Math.min(w*.23,h*.34,290);
 c.save();c.globalAlpha=fade;c.translate(X+(slot===1?1:-1)*Math.min(w*.32,h*.59),h*(.39-.035*fade));
 c.rotate((slot===1?1:-1)*.08);c.fillStyle='#fff6df';c.shadowBlur=15;c.shadowColor='#0c1d36';
 c.fillRect(-size*.53,-size*.53,size*1.06,size*1.14);c.shadowBlur=0;cover(im,size);c.restore()
}

audio.src=custom.music||'https://aurora-memory-tree.hardycake8192.chatgpt.site/music.m4a';
if(custom.scene==='city')$('main').style.backgroundImage='url("'+cityBackground()+'")';
