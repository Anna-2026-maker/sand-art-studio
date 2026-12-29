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
if(!entry){if(['home','play','gallery','events','about'].includes(key)) document.getElementById(key).scrollIntoView();return;}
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
window.saveStudioArt=function(data,name){
const url=typeof data==='string'?data:URL.createObjectURL(data);
const a=document.createElement('a');
a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
if(typeof data!=='string')setTimeout(()=>URL.revokeObjectURL(url),90000)
};
const types=['mañana 主题插画','声音沙画','游客照片转绘','游客手绘','重力沙画','指尖沙画'];
const list=[["collection/a00", "海岛 01", 0], ["collection/a17", "初响", 1], ["collection/a27", "光影 01", 2], ["collection/a42", "手迹 01", 3], ["collection/a59", "潮汐", 4], ["collection/a01", "海岛 02", 0], ["collection/a18", "回声", 1], ["collection/a28", "光影 02", 2], ["collection/a43", "手迹 02", 3], ["collection/a60", "落日", 4], ["collection/a02", "海岛 03", 0], ["collection/a19", "四叶", 1], ["collection/a29", "光影 03", 2], ["collection/a44", "手迹 03", 3], ["collection/a61", "穿行", 4], ["collection/a03", "海岛 04", 0], ["collection/a20", "流涡", 1], ["collection/a30", "光影 04", 2], ["collection/a45", "手迹 04", 3], ["collection/a62", "暖流", 4], ["collection/a04", "海岛 05", 0], ["collection/a21", "织网", 1], ["collection/a31", "光影 05", 2], ["collection/a46", "手迹 05", 3], ["collection/a63", "回旋", 4], ["collection/a05", "海岛 06", 0], ["collection/a22", "年轮", 1], ["collection/a32", "光影 06", 2], ["collection/a47", "手迹 06", 3], ["collection/a64", "心迹", 4], ["collection/a06", "海岛 07", 0], ["collection/a23", "星潮", 1], ["collection/a33", "光影 07", 2], ["collection/a48", "手迹 07", 3], ["collection/a65", "蜻蜓", 4], ["collection/a07", "海岛 08", 0], ["collection/a24", "风车", 1], ["collection/a34", "光影 08", 2], ["collection/a49", "手迹 08", 3], ["collection/a66", "青羽", 4], ["collection/a08", "海岛 09", 0], ["collection/a25", "花信", 1], ["collection/a35", "光影 09", 2], ["collection/a50", "手迹 09", 3], ["collection/a67", "蝶舞", 4], ["collection/a09", "海岛 10", 0], ["collection/a26", "余音", 1], ["collection/a36", "光影 10", 2], ["collection/a51", "手迹 10", 3], ["collection/a68", "交织", 4], ["collection/a10", "海岛 11", 0], ["collection/a37", "光影 11", 2], ["collection/a52", "手迹 11", 3], ["collection/a11", "海岛 12", 0], ["collection/a38", "光影 12", 2], ["collection/a53", "手迹 12", 3], ["collection/a12", "海岛 13", 0], ["collection/a39", "光影 13", 2], ["collection/a54", "手迹 13", 3], ["collection/a13", "海岛 14", 0], ["collection/a40", "光影 14", 2], ["collection/a55", "手迹 14", 3], ["collection/a14", "海岛 15", 0], ["collection/a41", "光影 15", 2], ["collection/a56", "手迹 15", 3], ["collection/a15", "海岛 16", 0], ["collection/a57", "手迹 16", 3], ["collection/a16", "海岛 17", 0], ["collection/a58", "手迹 17", 3], ["art/0", "日出", 5], ["art/1", "花旋", 1], ["art/2", "流沙", 4]];
;(()=>{
const $=q=>document.querySelector(q),gal=$('#gallery'),hall=$('#hall'),paper=$('#paper'),viewer=$('#viewer'),catalog=$('#catalog');
const PRINTS=list.map(([file,title,group],i)=>({title,artist:types[group],group,key:group===1?'sound':group===4?'gravity':'sunrise',url:file+'.webp',year:String(i+1).padStart(2,'0')}));
let selection=PRINTS.map((_,i)=>i);
let W,Ht,visible=false,raf=0,intro=null,listed=false,gl=null,detailIndex=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)'), reduce=reduced.matches;
const frames=[],PI=Math.PI;
const ease = { expo: t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t), out3: t => 1 - Math.pow(1 - t, 3), inout: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2 };
const R = 18, RIN = 12.2, H = 6.2, EYE = 1.62, N = Math.ceil(PRINTS.length*.625), INNER=PRINTS.length-N, STEP = Math.PI * 2 / N;
const PW = 1.57, PH = PW, PY = 1.95;

const slotAngle=s=>s*STEP;
for(let n=0;n<N;n++)frames.push({side:'out',a:slotAngle(n),idx:n});
for(let n=0;n<INNER;n++)frames.push({side:'in',a:(n+.5)*2*PI/INNER,idx:N+n});
const portrait=()=>W<Ht, isMobile=()=>W<820||portrait();
const WALK = { r: 15.6, yaw: -.3, y: 1.92, pitch: -.12 };
const FOCUS = { r: R - 4.26, yaw: Math.PI / 2, y: PY - .52, pitch: 0 }, FOCUS_IN = { r: RIN + 4.26, yaw: -Math.PI / 2, y: PY - .52, pitch: 0 };
const D = () => portrait() ? .14 + STEP * .9 : .14; // walk angle offset so the chosen print sits near-right
const WALK_M = { r: 15.4, yaw: -.42, y: 1.9, pitch: -.1 }, FOCUS_M = { r: R - 5.2, yaw: Math.PI / 2, y: PY - 1.05, pitch: 0 }, FOCUS_M_IN = { r: RIN + 5.2, yaw: -Math.PI / 2, y: PY - 1.05, pitch: 0 };
function poseFor(kind, th, side = 'out') { const inn = side === 'in'; return { th, ...(kind === 'walk' ? (portrait() ? WALK_M : WALK) : (portrait() ? (inn ? FOCUS_M_IN : FOCUS_M) : (inn ? FOCUS_IN : FOCUS))) }; }
const lerp = (a, b, t) => a + (b - a) * t;
const glidePose = (a, b, t) => { const m = 1 - Math.pow(1 - t, 4), q = 1 - Math.pow(1 - t, 2), c = 1 - Math.pow(1 - t, 3);
return { th: lerp(a.th, b.th, m), r: lerp(a.r, b.r, c), yaw: lerp(a.yaw, b.yaw, q), y: lerp(a.y, b.y, c), pitch: lerp(a.pitch, b.pitch, c) }; };
const mixPose = (a, b, t) => ({ th: lerp(a.th, b.th, t), r: lerp(a.r, b.r, t), yaw: lerp(a.yaw, b.yaw, t), y: lerp(a.y, b.y, t), pitch: lerp(a.pitch, b.pitch, t) });

const st = {
mode: 'walk', // walk | glide | focus | page
th: 0, thTarget: 0, // walk angle
glide: null, // {from,to,t0,dur,then}
focusSlot: -1, pose: null, hover: -1, current: 0,
};
const TAU_WALK = .36; // measured: tail ≈ .8 s after input stops
const GLIDE = reduce ? 0 : .95; // measured click glide

function walkPose() { return poseFor('walk', st.th); }
function startGlide(to, then) {
intro=null; st.glide = { from: { ...st.pose }, to, t0: performance.now(), dur: GLIDE * 1000, then };
st.mode = 'glide';
}
function focusSlot(s) {
const f = frames[s];
let a = f.a; while (a - st.pose.th > Math.PI) a -= Math.PI * 2; while (a - st.pose.th < -Math.PI) a += Math.PI * 2;
st.focusSlot = s; st.current = f.idx;
setHint(true);
startGlide(poseFor('focus', a, f.side), () => { st.mode = 'focus'; st.th = st.thTarget = a + D(); });
}
function stepBack() {
if (st.mode !== 'focus' && !(st.mode==='glide' && gal.classList.contains('closeup'))) return;
st.th = st.thTarget = st.pose.th + D();
setHint(false);
startGlide(walkPose(), () => { st.mode = 'walk'; st.focusSlot = -1; });
}


function setHint(focus){
const p=PRINTS[st.current];
gal.classList.toggle('closeup',focus);
$('.cap small').textContent=focus?p.artist+'　/　'+p.year:'SAND ART GALLERY';
$('.cap h2').textContent=focus?p.title:'作品画廊';
}
function show(i){
detailIndex=i;
const p=PRINTS[detailIndex],link=viewer.querySelector('a'),img=viewer.querySelector('img');
img.src=p.url;img.alt=p.title;viewer.querySelector('strong').textContent=p.title;
link.textContent='体验'+pages[p.key][1]+'　↗';link.href='#'+p.key;
if(!viewer.open)viewer.showModal()
}
function nextDetail(delta){
 const ids=listed?selection:PRINTS.map((_,i)=>i);
 show(ids[(ids.indexOf(detailIndex)+delta+ids.length)%ids.length])
}
const filters=document.createElement('div');filters.className='categories';catalog.append(filters);
['全部',...types].forEach((name,k)=>{
 const b=document.createElement('button');b.textContent=name;b.setAttribute('aria-pressed',k===0);
 b.onclick=()=>{
  for(const item of filters.children)item.setAttribute('aria-pressed',item===b);
  selection=[];
  PRINTS.forEach((p,i)=>{
   const hit=!k||k===p.group+1;
   catalog.children[i+1].hidden=!hit;if(hit)selection.push(i)
  });
  catalog.scrollTop=0
 };
 filters.append(b)
});
PRINTS.forEach((p,i)=>{
const b=document.createElement('button');
b.innerHTML='<img loading="lazy" src="'+p.url+'" alt=""><span>'+p.title+'　↗</span><small>'+p.artist+'</small>';
b.onclick=()=>show(i);catalog.append(b)
});
viewer.querySelector('a').onclick=()=>viewer.close();
viewer.querySelectorAll('div button').forEach((b,i)=>b.onclick=()=>nextDetail((i?1:-1)));
viewer.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight')nextDetail((e.key==='ArrowRight'?1:-1))};
addEventListener('hashchange',()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
function mode(v){
if(v)setHint(false);listed=v;gal.classList.toggle('listed',v);catalog.hidden=!v;hall.inert=v;
$('#walk').setAttribute('aria-pressed',!v);$('#grid').setAttribute('aria-pressed',v);
if(!v){if(st.mode==='focus')stepBack();refresh()}
}
$('#grid').onclick=()=>mode(true);$('#walk').onclick=()=>mode(false);
$('#leave').onclick=()=>{stepBack();refresh()};$('#detail').onclick=()=>show(st.current);
function gpu(THREE){
const canvas=$('#gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene();
const WALL = new THREE.Color('#F6EDDD');
scene.background = WALL.clone();
scene.fog = new THREE.Fog(new THREE.Color('#F6EDDD'), 10, 46);
const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 100);

scene.add(new THREE.HemisphereLight(0xfffdf6, 0xe9cfa6, 1.55));
const amb = new THREE.AmbientLight(0xfff6e6, 0.55); scene.add(amb);

function gradTex(stops, w = 4, h = 256, horiz = false) {
const c = document.createElement('canvas'); c.width = horiz ? h : w; c.height = horiz ? w : h; const x = c.getContext('2d');
const g = horiz ? x.createLinearGradient(0, 0, c.width, 0) : x.createLinearGradient(0, 0, 0, c.height);
stops.forEach(([o, col]) => g.addColorStop(o, col)); x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const outerWall = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 160, 1, true),
new THREE.MeshBasicMaterial({ side: THREE.BackSide, map: gradTex([[0,"#E7D5BD"],[0.2,"#F6ECDA"],[0.6,"#F6ECDA"],[0.86,"#F2E6D1"],[1,"#E6D6BF"]]) }));
outerWall.position.y = H / 2; scene.add(outerWall);
const innerWall = new THREE.Mesh(new THREE.CylinderGeometry(RIN, RIN, H, 120, 1, true),
new THREE.MeshBasicMaterial({ map: gradTex([[0,"#E5D3B8"],[0.3,"#F4E7D3"],[0.8,"#F6ECDA"],[1,"#EADCC6"]]) }));
innerWall.position.y = H / 2; scene.add(innerWall);
function floorTex() {
const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d');
const g = x.createRadialGradient(512, 512, 512 * RIN / R, 512, 512, 512);
g.addColorStop(0, '#E0C9A8'); g.addColorStop(.55, '#F3E5D0'); g.addColorStop(1, '#E6D6BF');
x.fillStyle = g; x.fillRect(0, 0, 1024, 1024); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const floor = new THREE.Mesh(new THREE.CircleGeometry(R, 160), new THREE.MeshBasicMaterial({ map: floorTex() }));
floor.rotation.x = -Math.PI / 2; scene.add(floor);
const ceil = new THREE.Mesh(new THREE.CircleGeometry(R, 160), new THREE.MeshBasicMaterial({ color: '#FFF7EC', side: THREE.BackSide }));
ceil.rotation.x = -Math.PI / 2; ceil.position.y = H; scene.add(ceil);

function radial(inner, outer, a) {
const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, inner); g.addColorStop(a, inner); g.addColorStop(1, outer);
x.fillStyle = g; x.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const haloTex = radial('rgba(255,249,229,0.95)', 'rgba(255,249,229,0)', .35);
function topGlowTex(rgb, a) {
const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d');
x.save(); x.translate(128, 186); x.scale(1, 1.3);
let g = x.createRadialGradient(0, 0, 0, 0, 0, 128);
g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(.32, 'rgba(' + rgb + ',' + (a * .62) + ')');
g.addColorStop(.66, 'rgba(' + rgb + ',' + (a * .2) + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
x.fillStyle = g; x.fillRect(-128, -186, 256, 512); x.restore();
x.globalCompositeOperation = 'destination-in';
const v = x.createLinearGradient(0, 0, 0, 512); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(.4, 'rgba(0,0,0,1)'); v.addColorStop(.7, 'rgba(0,0,0,.16)'); v.addColorStop(.9, 'rgba(0,0,0,0)');
x.fillStyle = v; x.fillRect(0, 0, 256, 512);
const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const topGlow = topGlowTex("255,249,229", 0.95);
const shadowTex = radial('rgba(93,56,18,0.27)', 'rgba(0,0,0,0)', .25);


// Load nearby paintings only. Use small, matted textures and open the full image on demand.
const printTexs=PRINTS.map(()=>{
 const c=document.createElement('canvas');c.width=c.height=384;
 const x=c.getContext('2d');x.fillStyle='#fff9ee';x.fillRect(0,0,384,384);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t
});
const requested=new Set();
function loadNearby(pose){
 for(const f of frames){
  if(requested.has(f.idx)||Math.cos(f.a-pose.th)<(f.side==='out'?.21:.65))continue;
  requested.add(f.idx);
  const img=new Image(),tex=printTexs[f.idx];
  img.onload=()=>{
   const s=384/Math.max(img.width,img.height),w=img.width*s,h=img.height*s;
   tex.image.getContext('2d').drawImage(img,(384-w)/2,(384-h)/2,w,h);
   tex.needsUpdate=true;
   if(gl)gal.classList.add('gpu');refresh()
  };
  img.onerror=()=>requested.delete(f.idx);
  img.src=PRINTS[f.idx].url
 }
}
function labelTex(p) {
const c = document.createElement('canvas'); c.width = 320; c.height = 130; const x = c.getContext('2d');x.scale(.5,.5);

x.fillStyle = '#50301C'; x.font = '500 70px sans-serif'; x.fillText(p.artist, 30, 82,580);
x.font = 'italic 400 64px sans-serif'; x.fillText(p.title, 30, 150);
x.font = '400 30px "monospace"'; x.globalAlpha = .7; x.fillText(`${p.year} · SAND ART`, 30, 215);
const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const frameMat = new THREE.MeshBasicMaterial({ color: '#B78C56' });
const frameGeo = new THREE.BoxGeometry(PW + .07, PH + .07, .06);
const printGeo = new THREE.PlaneGeometry(PW, PH);
const GLOW_W = PW * 1.75, GLOW_H = PH * 1.6, GLOW_Y = PY + PH * .276;
function bentPlane(w, h, rr, sign) { // sign +1: concave outer wall, -1: convex inner pillar
const geo = new THREE.PlaneGeometry(w, h, 32, 1), p = geo.attributes.position;
for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, sign * (rr - Math.sqrt(rr * rr - x * x))); }
p.needsUpdate = true; return geo;
}
const haloGeoOut = bentPlane(GLOW_W, GLOW_H, R - .02, 1), haloGeoIn = bentPlane(GLOW_W, GLOW_H, RIN + .02, -1);
const shadowGeo = new THREE.PlaneGeometry(PW * 1.25, PH * 1.18);
const labelGeo = new THREE.PlaneGeometry(.92, .92 * 260 / 640);
const labels=PRINTS.map(labelTex);frames.forEach(({ side, a, idx }, s) => {
const g = new THREE.Group(), rr = side === 'out' ? R - .02 : RIN + .02;
g.position.set(rr * Math.cos(a), 0, rr * Math.sin(a));
if (side === 'out') g.lookAt(0, 0, 0); else g.lookAt(2 * g.position.x, 0, 2 * g.position.z);
const halo = new THREE.Mesh(side === 'out' ? haloGeoOut : haloGeoIn, new THREE.MeshBasicMaterial({ map: topGlow, transparent: true, depthWrite: false, fog: true }));
halo.position.set(0, GLOW_Y, .005); g.add(halo);
const sh = new THREE.Mesh(shadowGeo, new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
sh.position.set(.05, PY - .06, .01); g.add(sh);
const fr = new THREE.Mesh(frameGeo, frameMat); fr.position.set(0, PY, .045); g.add(fr);
const pr = new THREE.Mesh(printGeo, new THREE.MeshBasicMaterial({ map: printTexs[idx] })); pr.position.set(0, PY, .077); g.add(pr);
pr.userData.slot = s;
const lb = new THREE.Mesh(labelGeo, new THREE.MeshBasicMaterial({ map: labels[idx], transparent: true }));
lb.position.set(-PW / 2 + .46, PY - PH / 2 - .42, .02); g.add(lb);
scene.add(g);frames[s].print=pr;});
const tmpV = new THREE.Vector3(), tmpL = new THREE.Vector3();
function applyPose(p) {
const c = Math.cos(p.th), s = Math.sin(p.th);
camera.position.set(p.r * c, p.y, p.r * s);
const tx = s, tz = -c; // forward tangent (centre on the left)
const dx = Math.cos(p.yaw) * tx + Math.sin(p.yaw) * c, dz = Math.cos(p.yaw) * tz + Math.sin(p.yaw) * s;
tmpL.set(camera.position.x + dx, p.y + p.pitch, camera.position.z + dz);
camera.lookAt(tmpL);
}

const ray=new THREE.Raycaster(),ndc=new THREE.Vector2(),meshes=frames.map(f=>f.print);
return {render(p){
loadNearby(p);applyPose(p);renderer.render(scene,camera)
},resize(){
renderer.setSize(W,Ht,false);camera.aspect=W/Ht;camera.fov=portrait()?70:56;camera.updateProjectionMatrix()
},pick(x,y){
ndc.set(x/W*2-1,1-y/Ht*2);ray.setFromCamera(ndc,camera);
const hit=ray.intersectObjects(meshes,false)[0];
return hit&&hit.distance<22?hit.object.userData.slot:-1
}}
}
function project(p){
const lens=Ht/(2*Math.tan((portrait()?35:28)*PI/180)),cp=1/Math.hypot(1,p.pitch),sp=cp*p.pitch;
frames.forEach((f,i)=>{
const outer=f.side==='out',r=outer?R-.1:RIN+.1,d=f.a-p.th,c=Math.cos(d),s=Math.sin(d),cy=Math.cos(p.yaw),sy=Math.sin(p.yaw);
const u=r*c-p.r,v=-r*s,x=u*cy-v*sy,z=u*sy+v*cy,y=p.y-PY,Z=z*cp-y*sp,Y=y*cp+z*sp;
const hidden=Z<.36||Math.abs(x)>W/2/lens*Z+1.5||(!outer&&p.r*c<r-.01)||(outer&&c<Math.cos(Math.acos(RIN/r)+Math.acos(RIN/p.r)));
if(hidden){if(f.el)f.el.hidden=true;return}
if(!f.el){
const el=document.createElement('div'),art=PRINTS[f.idx];f.el=el;el.dataset.slot=i;
el.innerHTML='<img src="'+art.url+'" draggable="false" alt="'+art.title+'"><span>'+art.title+'<br>'+art.artist+'</span>';paper.append(el)
}
const a=(outer?1:-1)*PW/400,b=PH/400,dx=a*(-s*cy+c*sy),dz=a*(-s*sy-c*cy);
f.el.hidden=false;f.el.style.zIndex=Math.round(10000/Z);
f.el.style.opacity=Math.min(1,Math.max(0,(22-Z)/9));
f.el.style.transform='matrix3d('+[dx*lens/Z,dz*sp*lens/Z,0,dz*cp/Z,0,b*cp*lens/Z,0,-b*sp/Z,0,0,1,0,x*lens/Z,Y*lens/Z,0,1].join(',')+')'
})
}
let ready=false,last=0,drag=null;
function refresh(){if(visible&&!listed&&!raf&&W&&Ht)raf=requestAnimationFrame(tick)}
function tick(now){
raf=0;if(!visible||listed||!W||!Ht)return;
const dt=Math.min(.05,(now-last)/1000);last=now;
if(intro){
const t=Math.min(1,(now-intro.t0)/1400);
st.pose=mixPose(intro.from,intro.to,ease.expo(t));if(t>=1)intro=null
}else if(st.mode==='walk'){
const k=reduce?1:1-Math.exp(-dt/TAU_WALK);
st.th+=(st.thTarget-st.th)*k;
if(Math.abs(st.thTarget-st.th)<.00002)st.th=st.thTarget;
st.pose=walkPose()
}else if(st.mode==='glide'){
const g=st.glide,t=g.dur?Math.min(1,(now-g.t0)/g.dur):1;
st.pose=glidePose(g.from,g.to,t);
if(t>=1){st.glide=null;g.then()}
}
if(gl)gl.render(st.pose);if(!gal.classList.contains('gpu'))project(st.pose);
if(intro||st.mode==='glide'||st.mode==='walk'&&st.th!==st.thTarget)refresh()
}
function size(){
W=hall.clientWidth;Ht=hall.clientHeight;if(!W||!Ht)return;
if(gl)gl.resize();
if(st.mode==='focus')st.pose=poseFor('focus',st.pose.th,frames[st.focusSlot].side);
refresh()
}
new ResizeObserver(size).observe(hall);size();
function fallback(){gl=null;gal.classList.remove('gpu');refresh()}
$('#gl').addEventListener('webglcontextlost',fallback);
new IntersectionObserver(([entry])=>{
visible=entry.isIntersecting;
if(visible&&!ready){
ready=true;st.th=st.thTarget=D();st.pose=walkPose();
if(!reduce)intro={from:{...st.pose,th:st.th+.16,r:st.pose.r-.35},to:st.pose,t0:performance.now()};
import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js').catch(()=>import('https://unpkg.com/three@0.160.0/build/three.module.js')).then(lib=>{
gl=gpu(lib);size();gl.render(st.pose)
}).catch(err=>{console.warn('Gallery projection mode:',err.message);fallback()})
}
refresh()
},{threshold:0}).observe(gal);
function pick(e){
const rect=hall.getBoundingClientRect();
return gl&&gal.classList.contains('gpu')?gl.pick(e.clientX-rect.left,e.clientY-rect.top):Number(e.target.closest('[data-slot]')?.dataset.slot??-1)
}
function stepPrint(d){
if(st.mode==='focus'){
const f=frames[st.focusSlot],n=f.side==='out'?N:INNER,offset=f.side==='out'?0:N;
focusSlot(offset+((st.focusSlot-offset-d+n)%n))
}else if(st.mode==='walk'){intro=null;st.thTarget=(Math.round((st.thTarget-D())/STEP)-d)*STEP+D()}
refresh()
}
$('#next').onclick=()=>stepPrint(1);$('#prev').onclick=()=>stepPrint(-1);
hall.onpointerdown=e=>{
if(!e.isPrimary||e.button!==0)return;
drag={x:e.clientX,y:e.clientY,th:st.thTarget,id:e.pointerId,moved:false,slot:pick(e)}
};
hall.onpointermove=e=>{
if(!drag){hall.style.cursor=pick(e)>=0?'zoom-in':'grab';return}
if(e.pointerId!==drag.id)return;
const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
if(Math.max(Math.abs(dx),Math.abs(dy))>6&&!drag.moved){
drag.moved=true;hall.setPointerCapture(e.pointerId);hall.style.cursor='grabbing';
if(st.mode==='focus')stepBack()
}
if(drag.moved&&st.mode==='walk'){
intro=null;st.thTarget=drag.th+(Math.abs(dx)>Math.abs(dy)?dx:dy)*(isMobile()?.0042:.0022)
}
refresh()
};
hall.onpointerup=e=>{
if(!drag||drag.id!==e.pointerId)return;
const {slot,moved}=drag;drag=null;hall.style.cursor='grab';
if(moved)return;
if(st.mode==='walk'&&slot>=0)focusSlot(slot);
else if(st.mode==='focus'){if(slot===st.focusSlot)show(st.current);else if(slot>=0)focusSlot(slot);else stepBack()}
refresh()
};
hall.onpointercancel=hall.onlostpointercapture=()=>{drag=null};

gal.addEventListener('wheel',e=>{
if(listed||e.ctrlKey||viewer.open)return;
if(!e.shiftKey&&Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;
const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
e.preventDefault();intro=null;
if(st.mode==='focus')stepBack();else if(st.mode==='walk')st.thTarget-=delta*(e.deltaMode===1?33:1)*.0016;
refresh()
},{passive:false});
gal.addEventListener('keydown',e=>{
if(listed)return;
if(e.key==='Escape'){stepBack();refresh()}
if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();stepPrint(e.key==='ArrowRight'?1:-1)}
if(e.key==='Enter'&&e.target===hall){
if(st.mode==='focus')show(st.current);else focusSlot((Math.round((st.th-D())/STEP)%N+N)%N);refresh()
}
});
})();