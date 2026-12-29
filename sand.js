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
const syncHeader=()=>document.body.classList.toggle('past',scrollY>hero.clientHeight*.54);
addEventListener('scroll',syncHeader,{passive:true});syncHeader();
let pushSand=null;
function sky(ctx,w,h){
 const W=320,H=Math.max(100,Math.min(430,Math.round(W*h/w))),sm=surface(W,H),p=sm.createImageData(W,H),grain=noise(w,h);
 const field=()=>new Float32Array(W*H),vx=field(),vy=field(),groove=field(),dx=field(),dy=field();
 const radius=Math.min(W,H)*.126,aspect=(h/H)/(w/W),grains=Array.from({length:8500},()=>[random(),random(),random()]);
 let stamp=null,prevTime=0;
 pushSand=(u,v,start)=>{
  const x=u*W,y=v*H,now=performance.now();
  if(start||!stamp||now-stamp.time>160)stamp={x,y};
  const sx=x-stamp.x,sy=y-stamp.y,len=Math.hypot(sx,sy*aspect),steps=Math.max(1,Math.ceil(len/(radius*.3)));
  for(let k=1;k<=steps;k++){
   const X=stamp.x+sx*k/steps,Y=stamp.y+sy*k/steps;
   for(let j=Math.max(0,Math.floor(Y-radius/aspect));j<Math.min(H,Y+radius/aspect);j++){
    for(let i=Math.max(0,Math.floor(X-radius));i<Math.min(W,X+radius);i++){
     const a=(i-X)/radius,b=(j-Y)*aspect/radius,r=a*a+b*b;
     if(r>=1)continue;
     const n=j*W+i,f=(1-r)**3,power=Math.min(1,(start?.8:.08)+len/(steps*radius)*2);
     vx[n]+=f*(sx/steps*.54+a*power*radius*.64);
     vy[n]+=f*(sy/steps*.54+b*power*radius*.64/aspect);
     groove[n]=Math.max(-1,Math.min(1,groove[n]+power*f*(12*r-1.55)));
    }
   }
  }
  stamp={x,y,time:now}
 };
 return (t,mx,my)=>{
  const dt=Math.max(.01,Math.min(.08,t-prevTime));prevTime=t;
  const decay=exp(-dt*1.55),drag=exp(-dt*7),fade=exp(-dt*2.3),flow=dt*10;
  for(let y=0,n=0;y<H;y++){
   for(let x=0;x<W;x++,n++){
    dx[n]=Math.max(-35,Math.min(35,dx[n]*decay+flow*vx[n]));dy[n]=Math.max(-35,Math.min(35,dy[n]*decay+flow*vy[n]));
    vx[n]*=drag;vy[n]*=drag;groove[n]*=fade;
    const u=(x-dx[n])/W,v=(y-dy[n])/H;
    const wave=sin(5*u+t*.36+v*2),swell=cos(9*u-t*.28+v*3);
    const ridge=.97-u*.67+.125*wave+.053*swell+.06*my;
    const fire=exp(-12*(u-.08-.08*sin(.38*t))**2-32*(v+.065)**2);
    const band=exp(-16*(v-ridge)**2)*Math.min(1,Math.max(.16,u*1.5));
    const gold=exp(-34*(v-ridge+.15)**2),peach=exp(-36*(v-ridge-.19)**2);
    const glow=exp(-13*(u-.95)**2-14*(v-.06)**2);
    const haze=exp(-70*(v-.056+.076*wave)**2);
    const tint=groove[n]*37;
    p.data[n*4]=255-6*band-12*fire-tint*.12;
    p.data[n*4+1]=248-132*fire-78*band-32*gold-53*peach-46*glow-15*haze-tint;
    p.data[n*4+2]=237-151*fire-121*band-83*gold-26*peach-61*glow-28*haze-tint*1.8;
    p.data[n*4+3]=255
   }
  }
  sm.putImageData(p,0,0);ctx.drawImage(sm.canvas,0,0,w,h);
  ctx.globalCompositeOperation='overlay';ctx.globalAlpha=.96;ctx.drawImage(grain,0,0);
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=.15;ctx.drawImage(grain,0,0);
  for(const [u,v,f] of grains){
   const n=Math.floor(v*H)*W+Math.floor(u*W);
   const a=Math.min(1,Math.abs(groove[n])+Math.abs(dx[n]+dy[n])*.05);
   const X=(u+dx[n]/W)*w,Y=(v+dy[n]/H)*h;
   ctx.fillStyle=f>.4?'#fff7d2':'#ae4907';ctx.globalAlpha=.065+.13*u+(.55*a);
   ctx.fillRect(X+sin(v*14+t*.6)*4,Y+cos(u*17+t*.44)*5,.85+f,.85+f)
  }
  ctx.globalAlpha=1
 }
}
hero.addEventListener('touchmove',e=>{if(paused||e.touches.length!==1||e.target.closest('a,button'))return;const r=hero.getBoundingClientRect(),q=e.touches[0];pushSand?.((q.clientX-r.left)/r.width,(q.clientY-r.top)/r.height,false)},{passive:true});
hero.addEventListener('pointerdown',e=>{
 if(!paused&&!e.target.closest('a,button')){
  const r=hero.getBoundingClientRect();pushSand?.((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height,true)
 }
});
function preview(ctx,w,h,id){
 const grain=noise(w,h),size=Math.min(w,h);
 const points=Array.from({length:17500},()=>[random(),random(),(random()+random()+random()-1.5)*random()**2,random()]);
 const colors=[['#f36a21','#ffb617','#c43805'],['#2d619b','#14afa4','#7585ed'],['#e96036','#b73765','#f4a50a']][id];
 const fade=ctx.createLinearGradient(0,0,0,h);
 for(const [y,c] of [[0,.85],[.28,.42],[.45,0],[.57,0],[.8,.76],[1,.98]])fade.addColorStop(y,'rgba(255,255,255,'+c+')');
 const trail=[];
 return (t,mx,my)=>{
  ctx.fillStyle=['#ffe3a7','#d8f5f7','#ffe1d0'][id];ctx.fillRect(0,0,w,h);
  const cx=w*(w>h*1.45?.21+mx*.19:.5+mx*.18),cy=h*(.47+my*.22);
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
    x=Math.min(w,h*1.15)*(.12+.52*l+.16*k+.125*sin(5*l+t*.89)+z*.24+mx*(l-.3));y=h*(l+z*.07)
   }
   ctx.fillStyle=colors[k];ctx.fillRect(x,y,1.1+v,1.1+v)
  }
  ctx.globalAlpha=.32;ctx.drawImage(grain,0,0);ctx.globalAlpha=1;
  ctx.fillStyle=fade;ctx.fillRect(0,0,w,h)
 }
}
document.querySelectorAll('.hero>canvas,.panels canvas').forEach((canvas,index)=>{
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
 box.onpointermove=e=>{const r=box.getBoundingClientRect();x=(e.clientX-r.left)/r.width-.5;y=(e.clientY-r.top)/r.height-.5;if(!index&&!paused&&e.pointerType!=='touch'&&!e.target.closest("a,button"))pushSand?.(x+.5,y+.5,false)};
 box.onpointerenter=()=>{hover=true;update()};
 box.onpointerleave=()=>{x=y=0;hover=false;update()};
 box.onfocus=()=>{focus=true;update()};box.onblur=()=>{focus=false;update()};
 new ResizeObserver(()=>{draw=null;update()}).observe(box);
 new IntersectionObserver(([e])=>{
  visible=e.isIntersecting;touch=visible&&matchMedia('(hover:none)').matches&&e.intersectionRatio>.55;update()
 },{threshold:[0,.56]}).observe(box)
})
})();
