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
const list=[['0','日出','sunrise'],['S3-221','四叶','sound'],['G15-1','落日','gravity'],['2','流沙','gravity'],['1','花旋','sound'],['G6-1','回旋','gravity']];
const viewer=document.querySelector('#viewer');
let current=0;
function view(i){
 current=(i+list.length)%list.length;
 const [file,name,key]=list[current],link=viewer.querySelector('a');
 viewer.querySelector('img').src='art/'+file+'.webp';
 viewer.querySelector('strong').textContent=name;
 link.textContent='体验'+pages[key][1]+'　↗';link.href='#'+key;
 if(!viewer.open)viewer.showModal();
}
list.forEach(([file,name,key],i)=>{
 const button=document.createElement('button');
 button.innerHTML='<img loading="lazy" src="art/'+file+'.webp" alt=""><span>'+name+'<em>'+pages[key][1]+'</em></span>';
 button.onclick=()=>view(i);document.querySelector('#works').append(button);
});
viewer.querySelector('a').onclick=()=>viewer.close();
viewer.querySelectorAll('div button').forEach((b,i)=>b.onclick=()=>view(current+(i?1:-1)));
viewer.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight')view(current+(e.key==='ArrowRight'?1:-1))};
window.addEventListener('hashchange',()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
