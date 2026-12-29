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
let pushSand=null;
function sky(ctx,w,h){
 const N=Math.min(108000,Math.floor(w*h*.16)),small=Math.min(w,h);
 const buf=()=>new Float32Array(N);
 const x=buf(),y=buf(),z=buf(),vx=buf(),vy=buf(),shade=buf(),glint=buf();
 const frame=ctx.createImageData(w,h),pixels=new Uint8ClampedArray(w*h*4);
 const base=new Uint8ClampedArray(pixels.length);
 // A warm luminous bed, with finer pigment concentrated along the drift.
 const ridge=u=>.88-.61*u+.138*sin(5.7*u-.74);
 for(let i=0;i<w;i++){
  const u=i/w,r=ridge(u);
  for(let j=0;j<h;j++){
   const v=j/h,d=v-r,k=(j*w+i)*4;
   const ember=exp(-13*(u-.12)**2-23*(v+.04)**2),gold=exp(-16*(d+.07)**2)*(.28+.72*u),rose=exp(-23*(d-.24)**2);
   const f=(random()-.5)*7;
   base[k]=255-5*gold+f;base[k+1]=248-125*ember-86*gold-44*rose+f;
   base[k+2]=235-156*ember-145*gold-20*rose+f;base[k+3]=255
  }
 }
 const radius=small*.19,inv=1/(radius*radius);
 let last=0,point=null,stroke=null;
 pushSand=(u,v,start)=>{
  const now=performance.now(),X=u*w,Y=v*h;
  if(start||!point||now-point.time>160)point={X,Y};
  if(!stroke)stroke={x:point.X,y:point.Y};
  stroke.X=X;stroke.Y=Y;stroke.tap=start||stroke.tap;
  point={X,Y,time:now}
 };
 // Store the same grains between frames. Subpixel coverage keeps slow motion smooth.
 for(let i=0;i<N;i++){
  x[i]=random()*w;z[i]=.24+.76*random()**2;
  const u=x[i]/w,b=random(),dust=(random()+random()+random()-1.5);
  let v=random();
  if(b>.43)v=ridge(u)+dust*(.08+.39*random())+.09*sin(u*7+b*5);
  if(b>.82)v=.24-.35*u+.065*sin(8*u)+dust*.31;
  y[i]=((v+2)%1)*h;
  shade[i]=random()<.47?1:-1;
  glint[i]=random()
 }
 function blend(k,a,red,green,blue){
  pixels[k]+=(red-pixels[k])*a;pixels[k+1]+=(green-pixels[k+1])*a;pixels[k+2]+=(blue-pixels[k+2])*a
 }
 const stride=1+Math.ceil(w/16),rows=1+Math.ceil(h/16);
 const fx=new Float32Array(stride*rows),fy=new Float32Array(stride*rows);
 return t=>{
  const dt=Math.min(.075,t-last);last=t;
  pixels.set(base);
  const friction=exp(-dt*3.25),s=stroke;stroke=null;
  const dx=s?s.X-s.x:0,dy=s?s.Y-s.y:0,len=dx*dx+dy*dy;
  const force=Math.min(1,s?.tap?1:sqrt(len)/radius*3);
  // Sample the smooth current once per cell, then apply grain inertia individually.
  for(let j=0,k=0;j<rows;j++)for(let i=0;i<stride;i++,k++){
   const u=(16*i+8)*tau/w,v=(16*j+8)*tau/h;
   const flow=sin(u+v-t*.19),eddy=cos(2*u-v+t*.23);
   fx[k]=small*(.024+.028*flow-.018*eddy+.015*sin(v*2+t*.31));
   fy[k]=small*(-.012+(.007*cos(u+t*.21)-.028*flow-.036*eddy)*h/w)
  }
  for(let i=0;i<N;i++){
   let X=x[i],Y=y[i],depth=z[i];
   if(s){
    const p=Math.max(0,Math.min(1,((X-s.x)*dx+(Y-s.y)*dy)/(len||1)));
    const a=X-s.x-dx*p,b=Y-s.y-dy*p,d=(a*a+b*b)*inv;
    if(d<1){
     const m=(1-d)**3*force*(.35+depth);
     vx[i]+=m*(dx*3.8+2.6*a-b*2);
     vy[i]+=m*(dy*3.8+2.6*b+a*2)
    }
   }
   vx[i]*=friction;vy[i]*=friction;
   const cell=(X>>4)+(Y>>4)*stride;
   X+=dt*(vx[i]+depth*fx[cell]);Y+=dt*(vy[i]+depth*fy[cell]);
   if(X<0||X>=w)X-=w*Math.floor(X/w);if(Y<0||Y>=h)Y-=h*Math.floor(Y/h);
   x[i]=X;y[i]=Y;
   const ix=X|0,iy=Y|0;
   if(ix>=w-1||iy>=h-1)continue;
   const a=X-ix,b=Y-iy,k=(iy*w+ix)*4;
   const bright=shade[i]>0,star=glint[i]>.97;
   const power=star?.78+.21*sin(t*1.6+i):(.23+.59*depth)*(.52+.48*glint[i]);
   const R=bright||star?255:181,G=bright||star?255:71,B=bright||star?247:11;
   blend(k,power*(1-a)*(1-b),R,G,B);blend(k+4,power*a*(1-b),R,G,B);
   blend(k+w*4,power*(1-a)*b,R,G,B);blend(k+w*4+4,power*a*b,R,G,B);
   if(star&&ix>0&&iy>0&&ix<w-2&&iy<h-2){
    const q=.48*power;
    blend(k,q,255,255,255);blend(k+4,q,255,255,255);blend(k+w*4,q,255,255,255);blend(k+w*4+4,q,255,255,255)
   }
  }
  frame.data.set(pixels);ctx.putImageData(frame,0,0)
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
  if(!draw||!still&&now-last>(index?40:15)){
   if(!draw){
    if(!box.clientWidth||!box.clientHeight)return;const ratio=Math.min(2,sqrt((index?560000:1350000)/(box.clientWidth*box.clientHeight)));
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
