'use strict';
const pages={sunrise:['sun/index.html?v=3','指尖沙画'],sound:['lab/index.html?v=2','声音沙画'],gravity:['lab/gravity.html?v=2','重力沙画']};
const rooms=new Map(),home=document.querySelector('#home');
let active='';
function navigate(){
 const key=location.hash.slice(1),entry=Object.hasOwn(pages,key)?pages[key]:null;
 if(active&&active!==key){
  const old=rooms.get(active);
  old.contentWindow.leaveStudio?.();
  old.classList.remove('active');old.inert=true
 }
 active=entry?key:'';
 home.hidden=!!entry;document.body.classList.toggle('open',!!entry);
 for(const a of document.querySelectorAll('nav a')){
  if(a.hash===location.hash)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')
 }
 document.title=(entry?entry[1]+' · ':'')+'数字沙画画台';
 if(!entry){if(['home','play','gallery'].includes(key)) document.getElementById(key).scrollIntoView();return;}
 if(!rooms.has(key)){
  const frame=document.createElement('iframe');
  frame.allow='microphone; accelerometer; gyroscope; fullscreen';
  frame.src=entry[0];frame.title=entry[1];
  document.getElementById('rooms').append(frame);rooms.set(key,frame)
 }
 const room=rooms.get(key);room.inert=false;room.classList.add('active');room.contentWindow.enterStudio?.()
}
window.addEventListener('hashchange',navigate);
document.querySelectorAll('.guide').forEach(b=>b.onclick=()=>document.querySelector('#guide').showModal());
navigate();
// Use one download context for all three workspaces, including embedded Safari.
window.saveStudioArt=function(data,name){
 const url=typeof data==='string'?data:URL.createObjectURL(data);
 const a=document.createElement('a');
 a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
 if(typeof data!=='string')setTimeout(()=>URL.revokeObjectURL(url),90000)
};
// Gallery positions are measured in works, with 0 at the far wall.
const list=[
 ['G15-1','落日','gravity'],['S3-221','四叶','sound'],['G8-1','青羽','gravity'],
 ['S8-104','年轮','sound'],['0','日出','sunrise'],['G9-1','蝶舞','gravity'],
 ['1','花旋','sound'],['G6-1','回旋','gravity'],['2','流沙','gravity'],['S2-104','初响','sound']
];
const gallery=document.querySelector('#gallery'),hall=document.querySelector('#works'),
 viewer=document.querySelector('#viewer'),featured=document.querySelector('#featured'),
 count=list.length,wrap=i=>((i%count)+count)%count,number=i=>String(i).padStart(2,'0'),
 reduced=matchMedia('(prefers-reduced-motion:reduce)');
let viewing=false,index=0,pos=0,target=0,width=0,scale=0,raf=0,lastFrame=0,drag=null,blocked=false;
const frames=list.map(([file,name,key],i)=>{
 const button=document.createElement('button');
 button.innerHTML='<img draggable="false" loading="lazy" src="art/'+file+'.webp" alt=""><span>'+name+'<em>'+pages[key][1]+'</em></span>';
 button.onclick=e=>{if(!blocked||e.detail===0)view(i)};
 button.onfocus=()=>{if(button.matches(':focus-visible')&&!drag&&!viewing)jump(i)};
 hall.append(button);return button
});
function paint(){
 frames.forEach((el,i)=>{
  const d=wrap(i-pos+count/2)-count/2,a=Math.abs(d);
  const x=scale*(.078*d+.002*d*d*d);
  const w=scale*(.062+.0047*a*a),h=scale*(.062+.0105*a*a);
  const skew=.23*Math.tanh(d*.5);
  // Perspective across each print makes the outer edge closer to the viewer.
  el.style.transform='translateX('+x+'px) matrix3d('+[w/300,0,0,-skew/150,0,h/300,0,0,0,0,1,0,0,0,0,1].join(',')+')';
  el.style.zIndex=String(Math.round(100*a));
  el.lastElementChild.style.opacity=Math.max(0,Math.min(1,(4-a)*2,(hall.clientHeight*.38-h*.7)/20));
  el.style.opacity=Math.max(0,Math.min(1,(4.94-a)*4));
  el.tabIndex=i===wrap(Math.round(pos))?0:-1;
 });
 const n=wrap(Math.round(pos));
 if(featured.dataset.id!==String(n)){
  featured.dataset.id=n;
  featured.querySelector('strong').textContent=list[n][1];
  featured.querySelector('small').textContent=pages[list[n][2]][1]+'　/　'+number(n+1);
  featured.setAttribute('aria-label','放大《'+list[n][1]+'》');
  gallery.querySelector('output').textContent=number(n+1)+' / '+count;
 }
}
function step(t){
 const dt=Math.min(48,t-lastFrame||16);lastFrame=t;raf=0;
 pos+=(target-pos)*(1-Math.exp(-dt/145));
 if(Math.abs(target-pos)<.001||reduced.matches)pos=target;
 paint();if(pos!==target)raf=requestAnimationFrame(step)
}
function go(n){
 target=n;
 if(!raf){lastFrame=performance.now();raf=requestAnimationFrame(step)}
}
function jump(i){go(Math.round(pos)+wrap(i-Math.round(pos)+count/2)-count/2)}
new ResizeObserver(()=>{
 width=hall.clientWidth;if(!width)return;
 scale=Math.min(Math.max(width,Math.min(width*3.5,1050)),hall.clientHeight*3.05);
 paint()
}).observe(hall);
const arrival=new IntersectionObserver(([e])=>{
 if(e.isIntersecting){
  arrival.disconnect();
  if(!reduced.matches&&!drag&&!pos&&!target){pos=-1.45;go(0)}
 }
},{threshold:.28});
arrival.observe(gallery);
gallery.querySelectorAll('.turn button').forEach((b,i)=>b.onclick=()=>go(target+(i?1:-1)));
featured.onclick=()=>view(wrap(Math.round(pos)));
hall.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 clearTimeout(wheelTimer);blocked=false;drag={x:e.clientX,y:e.clientY,id:e.pointerId,start:pos,time:e.timeStamp,prev:e.clientX,speed:0}
};
window.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const dx=e.clientX-drag.x;
 if(!blocked){
  if(Math.abs(dx)<6||Math.abs(dx)<Math.abs(e.clientY-drag.y))return;
  blocked=true;hall.setPointerCapture(e.pointerId);hall.classList.add('moving');cancelAnimationFrame(raf);raf=0
 }
 const unit=scale*.115;
 drag.speed=(drag.prev-e.clientX)/unit/Math.max(8,e.timeStamp-drag.time);
 drag.time=e.timeStamp;drag.prev=e.clientX;pos=drag.start-dx/unit;paint()
});
function release(e){
 if(!drag||drag.id!==e.pointerId)return;
 if(blocked){
  const momentum=e.timeStamp-drag.time<90?Math.max(-2,Math.min(2,drag.speed*135)):0;
  go(Math.round(pos+momentum));hall.classList.remove('moving')
 }
 drag=null
}
window.addEventListener('pointerup',release);
window.addEventListener('pointercancel',release);
let wheelTimer;
hall.addEventListener('wheel',e=>{
 if(e.ctrlKey||drag||Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;
 e.preventDefault();cancelAnimationFrame(raf);raf=0;
 pos+=e.deltaX/(scale*.115);paint();clearTimeout(wheelTimer);
 wheelTimer=setTimeout(()=>{if(!drag)go(Math.round(pos))},115)
},{passive:false});
gallery.onkeydown=e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(target+(e.key==='ArrowRight'?1:-1))}
 if((e.key==='Enter'||e.key===' ')&&hall.contains(e.target)){e.preventDefault();view(wrap(Math.round(pos)))}
};
function view(i){
 index=wrap(i);
 const [file,name,key]=list[index],link=viewer.querySelector('a'),img=viewer.querySelector('img');
 img.src='art/'+file+'.webp';img.alt=name;
 viewer.querySelector('strong').textContent=name;
 link.textContent='体验'+pages[key][1]+'　↗';link.href='#'+key;
 viewing=true;if(!viewer.open)viewer.showModal();
 jump(index)
}
viewer.querySelector('a').onclick=()=>viewer.close();
viewer.querySelectorAll('div button').forEach((b,i)=>b.onclick=()=>view(index+(i?1:-1)));
viewer.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight')view(index+(e.key==='ArrowRight'?1:-1))};
viewer.onclick=e=>{if(e.target===viewer){const r=viewer.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)viewer.close()}};
window.addEventListener('hashchange',()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
viewer.addEventListener('close',()=>{
 viewing=false;
 if(!home.hidden){
  jump(index);
  hall.focus({preventScroll:true})
 }
});
