'use strict';
(()=>{
const {sin,cos,PI,random,exp,sqrt}=Math, tau=2*PI;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const hero=document.querySelector('.hero'),pause=document.querySelector('#pause');
let paused=reduce;
function label(){
 pause.textContent=paused?'▶':'Ⅱ';
 pause.setAttribute('aria-label',paused?'播放沙画动画':'暂停沙画动画')
}
label();pause.onclick=()=>{paused=!paused;label()};
function surface(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')
}
function noise(w,h){
 const ctx=surface(w,h),p=ctx.createImageData(w,h);
 for(let i=0;i<p.data.length;i+=4){
  const v=random(),k=v<.5?50:255;
  p.data[i]=k;p.data[i+1]=k*.88;p.data[i+2]=k*.69;p.data[i+3]=random()**3*125
 }
 ctx.putImageData(p,0,0);return ctx.canvas
}
function sky(ctx,w,h){
 const W=250,H=160,sm=surface(W,H),p=sm.createImageData(W,H),grain=noise(w,h);
 const dots=Array.from({length:4200},()=>[random(),random(),random(),random()]);
 return (t,mx,my)=>{
  let i=0;
  for(let x=0;x<W;x++){
   const u=x/W, a=.29-.22*u+.07*cos(6*u+t*.44)+.045*sin(10*u-t*.38)+.08*my,
   b=.97-.21*u+.085*sin(5.8*u+t*.47)+.045*cos(12*u-t*.34)+.06*my,
   red=.15+.12*sin(.51*t)+mx*.15, rose=.76+.18*cos(t*.41);
   for(let y=0;y<H;y++){
    const v=y/H,d=v-a,e=b-v;
    const top=1/(1+exp(d*21)),low=1/(1+exp(e*18)),
    fire=exp(-22*(u-red+.38*v)**2-14*(v+.04)**2),
    peach=exp(-29*(u-rose-.45*e)**2-35*(e+.02)**2),
    gold=.5+.5*sin(u*13+v*6+t*.6),
    sun=.5+.5*cos(u*8+v*10-t*.5);
    i=(y*W+x)*4;
    p.data[i]=255-6*top-4*low-10*fire;
    p.data[i+1]=248-top*(45+49*gold)-90*fire-low*(40+69*sun)+peach*8;
    p.data[i+2]=237-top*(152-25*gold)-56*fire-low*(161-21*sun)+peach*65;
    p.data[i+3]=255
   }
  }
  sm.putImageData(p,0,0);ctx.drawImage(sm.canvas,0,0,w,h);
  ctx.globalCompositeOperation='overlay';ctx.globalAlpha=.96;ctx.drawImage(grain,0,0);
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=.15;ctx.drawImage(grain,0,0);
  for(const [u,v,r,f] of dots){
   const x=u+.035*sin(t*.6+v*11)+mx*.07,y=(f>.5?1-v*.43:v*.43)-.12*(x-.5)+.06*sin(7*u+t*.5+f);
   ctx.fillStyle=r>.52?'#fff9cf':'#a93908';ctx.globalAlpha=(1-v)*(.25+.2*sin(t*1.6+f*20));
   ctx.fillRect(x*w,y*h,.7+r*1.5,.7+r*1.5)
  }
  ctx.globalAlpha=1
 }
}
function preview(ctx,w,h,id){
 const grain=noise(w,h),size=Math.min(w,h);
 const points=Array.from({length:34000},()=>[random(),random(),(random()+random()+random()-1.5)*random()**2,random()]);
 const colors=[['#f36a21','#ffb617','#c43805'],['#2d619b','#14afa4','#7585ed'],['#e96036','#b73765','#f4a50a']][id];
 const fade=ctx.createLinearGradient(0,0,0,h);
 for(const [y,c] of [[0,.85],[.28,.42],[.45,0],[.57,0],[.8,.76],[1,.98]])fade.addColorStop(y,'rgba(255,255,255,'+c+')');
 const trail=[];
 return (t,mx,my)=>{
  ctx.fillStyle=['#ffe3a7','#d8f5f7','#ffe1d0'][id];ctx.fillRect(0,0,w,h);
  const cx=w*(.55+mx*.29),cy=h*(.47+my*.22);
  trail.unshift([cx,cy]);if(trail.length>32)trail.pop();
  ctx.globalAlpha=.74;
  for(const [u,v,z,f] of points){
   let x,y,k=Math.floor(f*3);
   if(id===0){
    x=u*w;y=h*(.565+.09*sin(u*5+t*.81+k*.6)+.065*k+z*.29)+my*size*.15;
    if(v<.28){
     const r=(sqrt(f)*.175+z*.06)*size;
     x=cx+r*cos(tau*u);y=cy-.05*h+r*sin(tau*u);k=f>.6?1:0
    }else if(v>.86){
     const pt=trail[Math.floor(u*trail.length)];x=pt[0]+z*size*.23;y=pt[1]+(f-.5)*size*.07+z*size*.13;k=1
    }
   }else if(id===1){
    const a=tau*u+t*.12,r=size*(.23+(.13+.037*sin(t))*cos(6*a+t*.75+v*1.8)+.07*sin(3*a-t*.5)+z*.19);
    x=cx+r*cos(a);y=cy+r*sin(a)
   }else{
    const l=(u+t*(.12+.08*v))%1;
    x=w*(.12+.52*l+.16*k+.125*sin(5*l+t*.89)+z*.24+mx*(l-.3));y=h*(l+z*.07)
   }
   ctx.fillStyle=colors[k];ctx.fillRect(x,y,1.1+v,1.1+v)
  }
  ctx.globalAlpha=.32;ctx.drawImage(grain,0,0);ctx.globalAlpha=1;
  ctx.fillStyle=fade;ctx.fillRect(0,0,w,h)
 }
}
document.querySelectorAll('.hero canvas,.panels canvas').forEach((canvas,index)=>{
 const box=canvas.parentElement,ctx=canvas.getContext('2d');
 let draw,visible=false,hover=false,focus=false,touch=false,last=0,t=0,x=0,y=0,mx=0,my=0,frame;
 function tick(now){
  frame=0;
  if(!visible||index&&!(hover||focus||touch))return;
  const still=index?reduce:paused;
  if(!draw||!still&&now-last>40){
   if(!draw){
    if(!box.clientWidth||!box.clientHeight)return;const ratio=Math.min(2,sqrt((index?560000:2200000)/(box.clientWidth*box.clientHeight)));
    canvas.width=Math.round(box.clientWidth*ratio);canvas.height=Math.round(box.clientHeight*ratio);
    draw=(index?preview:sky)(ctx,canvas.width,canvas.height,index-1)
   }
   t+=Math.min(.08,(now-last)/1000);last=now;
   mx+=(x-mx)*.14;my+=(y-my)*.14;draw(t,mx,my)
  }
  if(!still)frame=requestAnimationFrame(tick)
 }
 function update(){
  if(index)box.classList.toggle('active',hover||focus||touch);
  if(!frame)frame=requestAnimationFrame(tick)
 }
 if(!index)pause.addEventListener('click',update);
 box.onpointermove=e=>{const r=box.getBoundingClientRect();x=(e.clientX-r.left)/r.width-.5;y=(e.clientY-r.top)/r.height-.5};
 box.onpointerenter=()=>{hover=true;update()};
 box.onpointerleave=()=>{x=y=0;hover=false;update()};
 box.onfocus=()=>{focus=true;update()};box.onblur=()=>{focus=false;update()};
 new ResizeObserver(()=>{draw=null;update()}).observe(box);
 new IntersectionObserver(([e])=>{
  visible=e.isIntersecting;touch=visible&&matchMedia('(hover:none)').matches&&e.intersectionRatio>.55;update()
 },{threshold:[0,.56]}).observe(box)
})
})();
