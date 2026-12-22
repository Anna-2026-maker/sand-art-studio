'use strict';
const pages={sunrise:['sun/index.html?v=2','日出沙画'],sound:['lab/index.html?v=2','声音作画'],gravity:['lab/gravity.html?v=2','重力作画']};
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
 if(!entry)return;
 if(!rooms.has(key)){
  const frame=document.createElement('iframe');
  frame.allow='microphone; accelerometer; gyroscope; fullscreen';
  frame.src=entry[0];frame.title=entry[1];
  document.getElementById('rooms').append(frame);rooms.set(key,frame)
 }
 const room=rooms.get(key);room.inert=false;room.classList.add('active');room.contentWindow.enterStudio?.()
}
window.addEventListener('hashchange',navigate);
document.querySelector('#help').onclick=()=>document.querySelector('#guide').showModal();
navigate();
// Use one download context for all three workspaces, including embedded Safari.
window.saveStudioArt=function(data,name){
 const url=typeof data==='string'?data:URL.createObjectURL(data);
 const a=document.createElement('a');
 a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
 if(typeof data!=='string')setTimeout(()=>URL.revokeObjectURL(url),90000)
};
