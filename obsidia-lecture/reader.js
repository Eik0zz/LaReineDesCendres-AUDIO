'use strict';
const q=(sel,r=document)=>r.querySelector(sel);
const all=(sel,r=document)=>[...r.querySelectorAll(sel)];
const sound=q('#sound'), now=q('#now'), volume=q('.volume input'), nowPlay=q('.now-play');
const header=document.querySelector('.header');
const resizeHeader=new ResizeObserver(()=>document.documentElement.style.setProperty('--reading-header',Math.ceil(header.getBoundingClientRect().height+18)+'px'));
resizeHeader.observe(header);
const dockBreakpoint=matchMedia('(min-width:1050px)');
function placeDock(){
 const mount=q(dockBreakpoint.matches?'#desktop-audio':'#mobile-audio');
 if(now.parentElement!==mount){const focused=now.contains(document.activeElement)?document.activeElement:null;mount.append(now);focused?.focus({preventScroll:true});}
}
dockBreakpoint.addEventListener('change',placeDock);placeDock();
const cues=all('.cue'), paragraphs=all('[data-original]');
const stored=(k)=>{try{return localStorage.getItem('obsidia.reader.'+k);}catch{return null;}};
const save=(k,v)=>{try{localStorage.setItem('obsidia.reader.'+k,String(v));}catch{}};
const localPlayback=()=>window.OBSIDIA_LOCALE?.playback()||{pause:'Mettre en pause',play:'Lire',resume:'Reprendre la musique',error:'INDISPONIBLE',playing:'EN COURS',paused:'EN PAUSE'};
const format=(time)=>{if(!Number.isFinite(time)||time<0)return '0:00';const s=Math.floor(time);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
let current=null,playVersion=0,mode='paused', raf=0,lastBookmark=0,positions=[];
let size=Number(stored('font'))||0;
function font(){
 document.documentElement.style.setProperty('--reader-size',(14/12+size*.095).toFixed(5)+'rem');
 for(const b of all('[data-size]'))b.disabled=size+(+b.dataset.size)>3||size+(+b.dataset.size)<-1;
}
for(const b of all('[data-size]'))b.addEventListener('click',()=>{size=Math.min(3,Math.max(-1,size+(+b.dataset.size)));font();save('font',size);});
font();
const vol=stored('volume');volume.value=vol===null?'45':String(Math.max(0,Math.min(100,Number(vol)||0)));
const syncMusicVolume=()=>{sound.volume=Number(volume.value)/100;};
syncMusicVolume();
volume.addEventListener('input',()=>{syncMusicVolume();save('volume',volume.value);});
const updateVolumeTitle=()=>{volume.title=document.documentElement.lang==='en'?'Volume: '+volume.value+'%':'Volume : '+volume.value+' %';};
volume.addEventListener('change',updateVolumeTitle);
function icon(target,type){target.replaceChildren(q('#'+type+'-icon').content.cloneNode(true));}
function state(el,playing){
 const p=q('.player-play',el);
 el.dataset.state=playing?'playing':'paused';
 icon(p,playing?'pause':'play');p.setAttribute('aria-label',(playing?localPlayback().pause:localPlayback().play)+' '+el.dataset.song);
 p.setAttribute('aria-pressed',String(playing));
}
function resetSlider(el){
 if(!el)return;
 const s=q('[data-seek]',el);s.disabled=true;s.value=0;q('[data-time]',el).textContent='0:00';
}
function sync(){
 const el=current;if(!el)return;
 const duration=sound.duration, known=Number.isFinite(duration)&&duration>0;
 const r=q('[data-seek]',el), t=q('[data-time]',el);
 if(known){
  r.max=String(duration);r.disabled=false;
  if(document.activeElement!==r||!r.matches(':active'))r.value=String(sound.currentTime);
  t.textContent=format(sound.currentTime)+' / '+format(duration);
 }else resetSlider(el);
 q('.now-progress').style.transform='scaleX('+(known?sound.currentTime/duration:0)+')';
 if(known){r.setAttribute('aria-valuetext',format(Number(r.value)));}
}
function status(){
 if(!current)return;
 const playing=!sound.paused&&mode!=='error';
 state(current,playing);
 icon(nowPlay,playing?'pause':'play');
 const copy=localPlayback();
 nowPlay.setAttribute('aria-label',playing?copy.pause:copy.resume);
 q('.now-name span').textContent=mode==='error'?copy.error:playing?copy.playing:copy.paused;
}
async function toggle(el,automatic=false){
 if(!el)return;
 if(automatic&&el===current&&!sound.paused)return;
 if(!automatic&&el===current&&!sound.paused){++playVersion;sound.pause();mode='paused';status();return;}
 if(el!==current){
  ++playVersion;
  if(current){state(current,false);resetSlider(current);q('[data-error]',current).hidden=true;}
  sound.pause();current=el;sound.src=el.dataset.src;
  q('.now-name strong').textContent=el.dataset.song;
  q('.now-name a').setAttribute('href','#'+el.id);now.hidden=false;
  sound.loop=q('[data-loop]',el).getAttribute('aria-pressed')==='true';
  resetSlider(el);sync();
 }
 q('[data-error]',el).hidden=true;mode='starting';
 const nonce=++playVersion;
 try{
  await sound.play();
  if(nonce===playVersion&&el===current){mode='playing';status();}
 }catch(err){
  if(nonce===playVersion&&el===current&&err?.name!=='AbortError'){
   mode='error';q('[data-error]',el).hidden=false;status();
  }
 }
}
for(const el of cues){
 const p=q('.player-play',el);p.role='button';p.setAttribute('aria-pressed','false');
 p.addEventListener('click',ev=>{ev.preventDefault();void toggle(el);});
 p.addEventListener('keydown',ev=>{if(ev.code==='Space'){ev.preventDefault();void toggle(el);}});
 q('[data-loop]',el).addEventListener('click',ev=>{
  const b=ev.currentTarget, on=b.getAttribute('aria-pressed')!=='true';
  b.setAttribute('aria-pressed',String(on));if(current===el)sound.loop=on;
 });
 q('[data-seek]',el).addEventListener('input',ev=>{
  if(current!==el||!Number.isFinite(sound.duration))return;
  sound.currentTime=Number(ev.currentTarget.value);sync();
 });
}
for(const event of ['timeupdate','durationchange','loadedmetadata'])sound.addEventListener(event,sync);
for(const event of ['playing','pause','ended'])sound.addEventListener(event,()=>{if(current&&mode!=='error'){mode=sound.paused?'paused':'playing';status();}});
sound.addEventListener('error',()=>{if(current&&sound.getAttribute('src')){mode='error';q('[data-error]',current).hidden=false;status();}});
nowPlay.addEventListener('click',()=>void toggle(current));
q('.now-stop').addEventListener('click',()=>{
 if(!current)return;
 ++playVersion;sound.pause();const was=current;current=null;
 sound.removeAttribute('src');sound.load();
 state(was,false);resetSlider(was);q('[data-error]',was).hidden=true;now.hidden=true;
 const origin=q('.player-play',was), box=origin.getBoundingClientRect();
 (box.top>115&&box.bottom<innerHeight?origin:q('.wordmark')).focus({preventScroll:true});
});
const modal=q('#image-modal');
let lastImage;
for(const a of all('.view-art')){
 a.addEventListener('click',ev=>{
  if(typeof modal.showModal!=='function'||ev.metaKey||ev.ctrlKey||ev.shiftKey)return;
  ev.preventDefault();lastImage=a;
  const img=q('img',modal);img.alt=q('img',a).alt;img.src=a.getAttribute('href');modal.showModal();
 });
}
q('.close-image').addEventListener('click',()=>modal.close());
modal.addEventListener('click',e=>{if(e.target===modal)modal.close();});
modal.addEventListener('close',()=>lastImage?.focus({preventScroll:true}));
for(const [i,p] of paragraphs.entries())p.id='paragraphe-'+(i+1);
const layout=()=>{positions=paragraphs.map(p=>p.getBoundingClientRect().top+scrollY);};
// A deliberate start reveals the book and starts its first soundtrack in the same gesture.
const readingArea=q('#reading-area'), readingEnd=q('#reading-end'), startReading=q('#start-reading');
function revealReading(){
 readingArea.hidden=false;readingEnd.hidden=false;startReading.setAttribute('aria-expanded','true');layout();
}
function moveToReading(target){
 const focus=target.querySelector('h2')||target;
 if(!focus.matches('a,button,input,[tabindex]'))focus.setAttribute('tabindex','-1');
 focus.focus({preventScroll:true});
 target.scrollIntoView({block:'start',behavior:'instant'});
}
let lastScrollY=scrollY,followMusic=false,startingScroll=false,localizing=false;
// If several readers pass in one frame, pick the last one reached in that direction.
function lastCrossedReader(stops,from,to){
 if(from===to)return -1;
 if(to>from)return stops.findLastIndex(stop=>from<stop&&stop<=to);
 return stops.findIndex(stop=>to<stop&&stop<=from);
}
function advanceSoundtrack(){
 const y=scrollY, previous=lastScrollY;
 lastScrollY=y;
 if(!followMusic||startingScroll||localizing||y===previous)return;
 const line=header.getBoundingClientRect().bottom+14;
 const stops=cues.map(cue=>cue.getBoundingClientRect().bottom+y-line);
 const index=lastCrossedReader(stops,previous,y);
 if(index>=0)void toggle(cues[index],true);
}
readingArea.hidden=true;readingEnd.hidden=true;startReading.hidden=false;
function openPrologue(){
 const target=q('#prologue');
 revealReading();
 if(location.hash!=='#prologue')history.pushState(null,'','#prologue');
 followMusic=true;startingScroll=true;
 void toggle(cues[0],true);
 requestAnimationFrame(()=>{
  moveToReading(target);
  // A deliberate jump to the opening must not select an intermediate reader.
  lastScrollY=scrollY;startingScroll=false;
 });
}
startReading.addEventListener('click',openPrologue);
q('#sommaire a[href="#prologue"]').addEventListener('click',event=>{
 if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
 event.preventDefault();openPrologue();
});
const ro=new ResizeObserver(layout);ro.observe(q('#recit'));
layout();
function update(){
 raf=0;
 if(readingArea.hidden)return;
 advanceSoundtrack();
 const h=innerHeight, y=scrollY, book=q('#recit').getBoundingClientRect();
 const ratio=book.height>h?Math.max(0,Math.min(1,-book.top/(book.height-h*.63))):0;
 q('.progress i').style.transform='scaleX('+ratio+')';
 if(book.top<h*.27&&book.bottom>h*.25&&performance.now()-lastBookmark>650){
  let l=0,r=positions.length;
  while(l<r){const m=(l+r)>>1;if(positions[m]<y+h*.30)l=m+1;else r=m;}
  const p=paragraphs[Math.max(0,l-1)];if(p){save('point',p.id);lastBookmark=performance.now();}
 }
}
addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(update);},{passive:true});
addEventListener('resize',()=>{layout();update();},{passive:true});
update();

// A language reflow is not a user scrolling past a music cue.
let localeTransition = 0;
window.OBSIDIA_LOCALE?.start({
 beforeChange(){localizing=true;},
 afterChange(){
  layout();
  lastScrollY=scrollY;
  if(volume.title)updateVolumeTitle();
  if(current)status();
  const transition=++localeTransition;
  requestAnimationFrame(()=>{
   if(transition!==localeTransition)return;
   lastScrollY=scrollY;
   localizing=false;
   update();
  });
 }
});
