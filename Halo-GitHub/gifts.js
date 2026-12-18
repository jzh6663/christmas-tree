// The item number also identifies the parcel. Only the slots are shuffled.
(()=>{
const prizes=[
 [1,'绯红','#f53d56','#850d30','#ffe09a','愿你的炉火照亮每一个雪夜。'],
 [2,'冰蓝','#5fcaff','#1643a4','#e5ffff','愿每一次探索，都有新的发现。'],
 [4,'金铃','#ffce57','#b55715','#ba193c','愿好消息伴着铃声如约而至。'],
 [5,'翡翠','#28cbad','#045649','#ffdf93','愿你一路披荆斩棘，满载而归。'],
 [6,'星紫','#c289ff','#562198','#ffe5a0','愿每一份热爱都闪闪发光。'],
 [3,'白金','#fffbef','#c2afd9','#ffca66','愿所有的幸运都如约而至，\n愿每一份期待都不被辜负。']
];
const order=prizes.slice(),opened=new Set(),boxes=new Map();
for(let i=5;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
const layer=document.createElement('section');
layer.id='sleigh';layer.hidden=true;layer.setAttribute('aria-label','圣诞礼盒');
stage.append(layer);
stage.insertAdjacentHTML('beforeend','<div id="parcelView" hidden role="dialog" aria-modal="true" aria-labelledby="prizeName"><section id="parcelCard"><h2 id="prizeName"></h2><img alt=""><p></p><button>开心收下</button></section></div><canvas id="giftFX" hidden></canvas>');
const modal=$('#parcelView'),fx=$('#giftFX'),ctx=fx.getContext('2d'),card=$('#parcelCard');
const wait=ms=>new Promise(resolve=>setTimeout(resolve,reduced.matches?0:ms));
let busy=false,visible=false,off=false,current,noticeTimer,firstGrand=false;
// Keep the rope and the gift in one moving hit target.
function balloon([id,name,light,dark,ribbon]){
 return `<svg class="balloon" viewBox="0 0 100 147" aria-hidden="true">
 <defs>
  <radialGradient id="air${id}" cx="33%" cy="25%" r="78%">
   <stop stop-color="#fff" stop-opacity=".93"/><stop offset=".29" stop-color="${light}"/>
   <stop offset=".82" stop-color="${dark}"/><stop offset="1" stop-color="${light}"/>
  </radialGradient>
 </defs>
 <path d="M50 97 Q44 113 22 159 M50 97 Q58 118 79 159 M50 97 Q54 122 47 149" stroke="#fff1c5" stroke-width="1.65" fill="none"/>
 <path d="M50 94 C34 92 9 63 9 40 C9 -10 91 -10 91 40 C91 64 67 92 50 94Z" fill="url(#air${id})" stroke="#fff4cfaa" stroke-width="1.5"/>
 <path d="M15 61 Q50 86 85 61 M22 72 Q50 92 78 72" stroke="${ribbon}" stroke-width="1.5" fill="none"/>
 <path d="M49 92L43 101Q50 104 57 101L51 92" fill="${light}"/>
 <path d="M20 36Q22 22 33 17" stroke="white" stroke-opacity=".7" fill="none" stroke-width="5" stroke-linecap="round"/>
 <path d="M50 30L53 43L65 46L53 49L50 62L47 49L35 46L47 43Z" fill="#fff7d6"/>
 <circle cx="50" cy="96" r="3" fill="#fff1be"/>
 </svg>`
}
window.addEventListener('winter-media',()=>{
 const pic=card.querySelector('img');
 if(pic.dataset.prize)pic.src=window.winterMedia.gifts[Number(pic.dataset.prize)-1]
});
function present([id,name,light,dark,ribbon]){
 const lock=id===3?'<g class="seal" stroke="#91531d" stroke-width="2"><path d="M6 51L94 82M6 82L94 51" stroke="#ffe18d" stroke-width="6" stroke-dasharray="7 2"/><path d="M42 65V56a8 8 0 0 1 16 0v9" fill="none" stroke="#ffe693" stroke-width="5"/><rect x="36" y="59" width="28" height="21" rx="4" fill="#ffce61"/><path d="M50 65v9" stroke-width="5" stroke="#553066"/></g>':'';
 return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs>
 <linearGradient id="wrap${id}" x2="0.6" y2="1"><stop stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
 <linearGradient id="silk${id}"><stop stop-color="${ribbon}"/><stop offset=".48" stop-color="#fff5db"/><stop offset="1" stop-color="${ribbon}"/></linearGradient></defs>
 <path d="M10 45H90V87L74 94H10Z" fill="url(#wrap${id})" stroke="${light}"/>
 <path d="M74 48L90 42V87L74 94Z" fill="#1b103a55"/>
 <path d="M35 47H49V94H35Z" fill="url(#silk${id})"/>
 <path d="M14 88H70M14 59H70" stroke="#fff6ce77"/>
 <g class="inside"><ellipse cx="50" cy="49" rx="40" ry="9" fill="#fff0b3"/><path d="M15 49L3 2L47 42L84 0L74 49" fill="#ffeb9588"/><path d="M39 66l5 5 11-12" stroke="#173a4d" stroke-width="4" fill="none"/></g>
 <g class="cap"><path d="M5 38L22 29H95V46L76 54H5Z" fill="url(#wrap${id})" stroke="${light}"/>
 <path d="M5 38L22 29H95L76 38Z" fill="#fff6df77"/><path d="M76 38L95 29V46L76 54Z" fill="#10103244"/>
 <path d="M35 54V38L48 30H62L49 38V54Z" fill="url(#silk${id})"/>
 <path d="M47 31C-7 36 17 -13 47 31C78 -12 98 34 47 31Z" fill="none" stroke="url(#silk${id})" stroke-width="8"/>
 <path d="M46 28Q27 29 23 47M49 28Q67 31 68 44" stroke="${ribbon}" stroke-width="6" fill="none"/>
 <circle cx="47" cy="29" r="7" fill="${ribbon}"/><path d="M6 38Q14 31 25 37M62 38Q68 32 76 37" stroke="white" stroke-width="4" stroke-linecap="round" fill="none"/></g>${lock}</svg>`
}
order.forEach((prize,i)=>{
 const [id,name,tint]=prize,b=document.createElement('button');
 b.className='parcel';b.innerHTML=balloon(prize)+present(prize);
 b.setAttribute('aria-label',name+'礼盒'+(id===3?'，集齐其他五份后解锁':''));
 b.style.cssText='--delay:'+i*.095+'s;--drift:'+(4.2+i*.33)+'s;--tint:'+tint;
 b.onclick=()=>openBox(prize,b);boxes.set(id,b);layer.append(b)
});
layer.insertAdjacentHTML('beforeend','<div id="giftCount" aria-live="polite"></div><div role="status" id="giftNotice" hidden></div>');
const notice=$('#giftNotice');
function say(msg){
 clearTimeout(noticeTimer);notice.textContent=msg;notice.hidden=false;
 noticeTimer=setTimeout(()=>notice.hidden=true,2800)
}
function count(){
 toggle.dataset.count=opened.size+'/6';
 $('#giftCount').innerHTML=(opened.size===6?'全部收齐':opened.size===5?'大奖已解锁':'轻点拆礼物')+'<em>'+opened.size+' / 6</em>'
}
function locationOf(b){return point(b.lastElementChild)}
function dimensions(){
 const size=Math.min(w*.074,h*.148,104);
 layer.style.setProperty('--size',size+'px');
 // Mirror the slots around the tree, keeping the two corner controls clear.
 order.forEach(([id],i)=>{
  const slot=i<3?i:5-i,button=boxes.get(id);
  const edge=Math.max(12+size*.68,w*.066);
  const offset=edge+(w*.278-edge)*slot/2;
  button.style.left=(i<3?offset:w-offset)+'px';
  const belowButton=offset-size*.58<65;
  button.style.top=Math.max(belowButton?60:9,h*[.119,.036,.094][slot])+'px'
 });
 modal.style.setProperty('--unit',Math.min(21,winterHeight/19,w/23)+'px');
}

let effect=0;
function lights(kind,button,id,duration){
 if(reduced.matches)return;
 const token=++effect,start=performance.now(),scale=Math.min(devicePixelRatio,1.5);
 const W=w,H=winterHeight,unit=Math.min(W,H);
 fx.width=W*scale;fx.height=H*scale;ctx.setTransform(scale,0,0,scale,0,0);fx.hidden=false;
 const [x,y]=locationOf(button),sources=prizes.slice(0,5).map(p=>locationOf(boxes.get(p[0])));
 const palette=['#ffe297','#96eeff','#f5aaff','#ffffff','#98ffdf'];
 const fireworks=Array.from({length:10},(_,i)=>[W*(.12+.76*Math.random()),H*(.13+.48*Math.random()),i*.082]);
 function draw(now){
  if(token!==effect)return;
  const t=clamp((now-start)/duration);
  ctx.clearRect(0,0,W,H);ctx.globalCompositeOperation='lighter';
  if(t>=1){fx.hidden=true;return}
  function flare(px,py,r,color,a){
   ctx.globalAlpha=clamp(a);ctx.fillStyle=color;
   ctx.beginPath();ctx.arc(px,py,r,0,2*pi);ctx.fill()
  }
  if(kind==='unlock'){
   sources.forEach(([a,b],j)=>{
    for(let i=0;i<32;i++){
     const p=clamp((t-.035*j-.005*i)/.65);
     flare(lerp(a,x,p),lerp(b,y,p)-sin(pi*p)*Math.min(a===x?0:Math.min(b,y)*.63,unit*(.18+.04*j)),3.4-i*.083,palette[j],sin(pi*p)**.4)
    }
   });
   flare(W/2,H*.37,unit*.3,'#ffc754',.17*sin(t*pi))
  }
  if(kind==='grand'){
   const beam=ctx.createLinearGradient(0,0,0,y);
   beam.addColorStop(0,'#b773ff00');beam.addColorStop(1,'#d69aff');
   ctx.globalAlpha=sin(pi*clamp(t*2.6));ctx.fillStyle=beam;
   ctx.beginPath();ctx.moveTo(x, y);ctx.lineTo(x-unit*.3,0);ctx.lineTo(x+unit*.3,0);ctx.fill();
   for(const [a,b,delay] of fireworks){
    const p=(t-delay)/.26;if(p<0||p>1)continue;
    for(let j=0;j<60;j++){
     const angle=j*2.4,r=unit*(.08+.13*(j%7)/6)*(1-(1-p)**3);
     flare(a+cos(angle)*r,b+sin(angle)*r+unit*.07*p*p,1.4+j%3*.45,palette[Math.floor(delay*23)%5],1-p)
    }
   }
  }
  const p=kind==='unlock'?clamp((t-.68)/.32):clamp(t*1.3);
  for(let i=0;i<95;i++){
   const a=i*2.4+(id===6?p*3:0),r=unit*(.08+.22*(i%9)/9)*(1-(1-p)**3);
   const tint=id===3?palette[i%5]:i%3?button.style.getPropertyValue('--tint'):'#fff2ad';
   const dx=id===4?sin(a)*unit*.055:r*cos(a);
   const dy=id===4?-y*p*.86*(i%11)/11:r*sin(a)-p*unit*.075;
   flare(x+dx,y+dy,1+i%4*.55,tint,sin(pi*p))
  }
  requestAnimationFrame(draw)
 }
 requestAnimationFrame(draw)
}
function setBusy(next){
 busy=next;stage.classList.toggle('opening',busy);layer.classList.toggle('busy',busy);
 for(const b of boxes.values())b.disabled=busy;
 for(const el of [scenery,bar,$('#album'),$('#togglePhotos')])el.inert=busy
}
async function openBox(prize,b){
 if(busy||!visible)return;
 const [id,name,tint,,,msg]=prize;
 if(id===3&&opened.size<5){say('再拆 '+(5-opened.size)+' 个不同的礼盒，就能解锁白金大奖');return}
 const fresh=!opened.has(id);
 firstGrand=fresh&&id===3;current=b;notice.hidden=true;setBusy(true);
 const prizeImage=card.querySelector('img');
 const original='gifts/0'+id+'-999.png';
 prizeImage.dataset.prize=String(id);
 prizeImage.onerror=()=>{prizeImage.onerror=null;prizeImage.src=original};
 prizeImage.src=window.winterMedia?.gifts[id-1]||original;prizeImage.alt=id===3?'紫色晶石 ×999':name+'礼盒道具 ×999';
 if(fresh){
  b.classList.add('shake');await wait(310);b.classList.remove('shake');
  b.classList.add('open');opened.add(id);count();
  b.setAttribute('aria-label','再次查看'+name+'礼物');
  lights(firstGrand?'grand':'pop',b,id,firstGrand?4400:1350);
  await wait(firstGrand?980:490)
 }
 const [x,y]=locationOf(b);
 card.style.cssText='--fromX:'+(x-w/2)+'px;--fromY:'+(y-winterHeight/2)+'px;--tint:'+tint;
 $('#prizeName').textContent=id===3?'恭喜获得终极圣诞大奖！':name+' · 圣诞礼物';
 card.querySelector('p').textContent=msg;
 card.querySelector('button').textContent=fresh?'开心收下':'返回雪镇';
 modal.hidden=false;card.querySelector('button').focus({preventScroll:true})
}
async function collect(){
 if(modal.hidden)return;
 modal.hidden=true;
 const final=boxes.get(3);
 if(opened.size===5&&!final.classList.contains('free')){
  lights('unlock',final,3,2050);await wait(1430);
  final.classList.add('free');final.setAttribute('aria-label','打开白金大奖');
  say('白金礼盒已解锁，轻点领取最终大奖');current=final;await wait(480)
 }else if(firstGrand){lights('grand',final,3,3900);say('世间所有的美好，都值得你拥有。')}
 setBusy(false);current.focus({preventScroll:true});wake()
}
modal.onclick=e=>{if(e.target===modal||e.target.closest('button'))collect()};
document.addEventListener('keydown',e=>{
 if(!busy)return;
 if(e.key==='Escape')collect();
 if(e.key==='Tab'){e.preventDefault();card.querySelector('button').focus()}
},true);

glyphs.giftSwitch='M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9C0 8 7-3 12 9C24 8 17-3 12 9';
addControl('giftSwitch','直接进入拆礼物',()=>{
 if(busy)return;
 off=visible;
 if(!off&&time<67.1){time=67.1;t=time;body.classList.remove('near')}
 update()
});
const toggle=$('#giftSwitch');icon(toggle);
function update(){
 const next=active&&time>=67&&!cinema&&!off;
 if(next===visible)return;
 visible=next;stage.classList.toggle('gifting',visible);layer.hidden=!visible;
 toggle.textContent=visible?'收起礼盒':'直接进入拆礼物';icon(toggle);
 notice.hidden=true;dimensions();count();resize();
 if(visible){wake();say('拆开五份礼物，解锁白金大奖')}
 else{effect++;fx.hidden=true}
}
window.winterGifts={
 get busy(){return busy},
 update,
 reset(){off=false;effect++;fx.hidden=true;update()},
 dimensions
};
})();