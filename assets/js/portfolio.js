const viewer=document.querySelector('dialog');
const photo=viewer.querySelector('img');
document.querySelectorAll('.zoom').forEach(link=>link.onclick=e=>{
 if(!viewer.showModal||e.ctrlKey||e.metaKey)return;
 e.preventDefault();
 photo.src=link.href;
 photo.alt=link.firstElementChild.alt;
 viewer.classList.remove('large');
 viewer.showModal();
});
viewer.onclick=e=>{
 if(e.target===photo)viewer.classList.toggle('large');
 else viewer.close();
};
const menu=document.querySelector('#menu'), trigger=document.querySelector('a[href="#menu"]');
document.querySelectorAll('.tiles article').forEach(tile=>{
 tile.style.backgroundImage='url("'+tile.querySelector('img').getAttribute('src')+'")';
});
function syncMenu(){
 const open=document.body.classList.contains('is-menu-visible');
 menu.inert=!open;
 document.querySelector('#wrapper').inert=open;
 trigger.setAttribute('aria-expanded',String(open));
 if(open)menu.querySelector('a').focus();
 else if(menu.contains(document.activeElement))trigger.focus();
}
new MutationObserver(syncMenu).observe(document.body,{attributes:true,attributeFilter:['class']});
syncMenu();
window.addEventListener('pageshow',()=>document.querySelectorAll('.is-transitioning').forEach(el=>el.classList.remove('is-transitioning')));
const bio=document.querySelector('details#about');
if(bio){
 function openBio(){
  if(location.hash==='#about'){
   bio.open=true;
   bio.scrollIntoView({block:'start'});
  }
 }
 window.addEventListener('hashchange',openBio);
 document.querySelectorAll('a[href="#about"]').forEach(link=>link.addEventListener('click',()=>{bio.open=true;}));
 bio.addEventListener('toggle',()=>{
  if(!bio.open&&location.hash==='#about')history.replaceState(null,'',location.pathname+location.search);
 });
 openBio();
}

// Keep native touch scrolling and arrow navigation in the same page order.
const gallery=document.querySelector('.gallery');
if(gallery){
 const rail=gallery.querySelector('.rail');
 const slides=[...rail.children];
 const [prev,next]=gallery.querySelectorAll('button');
 const count=gallery.querySelector('output');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const pad=n=>String(n).padStart(2,'0');
 let current=0;
 function syncPosition(){
  const n=Math.min(slides.length-1,Math.max(0,Math.round(rail.scrollLeft/rail.clientWidth)));
  current=n;
  const label=pad(n+1)+' / '+pad(slides.length);
  if(count.value!==label)count.value=label;
  prev.disabled=n===0;
  next.disabled=n===slides.length-1;
  slides.forEach((s,i)=>s.firstElementChild.tabIndex=i===n?0:-1);
 }
 function move(step){
  const target=Math.max(0,Math.min(slides.length-1,current+step));
  if(rail.contains(document.activeElement))rail.focus({preventScroll:true});
  rail.scrollTo({left:rail.clientWidth*target,behavior:reduced.matches?'instant':'smooth'});
 }
 prev.onclick=()=>move(-1);
 next.onclick=()=>move(1);
 rail.addEventListener('scroll',syncPosition,{passive:true});
 document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||viewer.open||document.body.classList.contains('is-menu-visible'))return;
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  const rect=gallery.getBoundingClientRect();
  if(!gallery.contains(document.activeElement)&&(rect.bottom<64||rect.top>innerHeight))return;
  e.preventDefault();
  move(e.key==='ArrowRight'?1:-1);
 });
 new ResizeObserver(()=>{rail.scrollLeft=current*rail.clientWidth;syncPosition()}).observe(rail);
 syncPosition();
}
