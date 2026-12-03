(() => {
 const routes=new Set(['Portfolio','BitsPieces','Inspiration','WhoIAm']);
 const embedded=new URLSearchParams(location.search).has('pool');
 const page = location.pathname.split('/').at(-1).toLowerCase();
 if (page && page !== 'index.html' && (page !== 'whoiam.html' || embedded)) {
  const water = new Audio('audio/water.mp3');
  water.preload = 'auto';
  water.volume = .05;
  let lastWave = -Infinity;
  document.addEventListener('pointermove', event => {
   if (event.pointerType !== 'mouse') return;
   const now = performance.now();
   if (now - lastWave < 350) return;
   lastWave = now;
   water.currentTime = 0;
   water.play().catch(() => {});
  }, {passive: true});
 }
 if(embedded&&window.parent!==window){
  document.documentElement.classList.add('pool-embedded');
  for(const image of document.querySelectorAll('.artwork image')){
   const url=image.getAttribute('href')||image.getAttributeNS('http://www.w3.org/1999/xlink','href');
   if(url==='img/ripple.gif')image.remove();
  }
  document.addEventListener('click',e=>{
   const link=e.target.closest('a[href="index.html"]');
   if(link){e.preventDefault();window.parent.postMessage({poolAction:'home'},'*');}
  });
  return;
 }
 if(!location.pathname.endsWith('/')&&!/\/index\.html$/i.test(location.pathname))return;
 const home=document.createElement('div');
 home.className='pool-home-pane';
 for(const el of document.querySelectorAll('.welcome-text,.floating-item,.bottom-menu'))home.append(el);
 document.body.append(home);
 const pages = new Map();
 const loader = document.createElement('div');
 loader.className = 'pool-loader';
 loader.hidden = true;
 loader.setAttribute('role', 'status');
 loader.setAttribute('aria-label', 'Loading page');
 loader.innerHTML = '<span class="pool-spinner" aria-hidden="true"></span>';
 document.body.append(loader);
 let pane=null, pending=null, current='', ticket=0;
 const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:580;
 const slide=(el,from,to)=>el.animate([{transform:'translateX('+from+'%)'},{transform:'translateX('+to+'%)'}],{duration,easing:'cubic-bezier(.55,.04,.22,1)',fill:'both'});
 async function show(route){
  if(pending?.title===route)return;
  const request=++ticket;
  loader.hidden = true;
  pending=null;
  if(current===route)return;
  const previous=pane;
  if(!route){
   current='';pane=null;home.hidden=false;
   if(previous){
    home.inert=true;
    previous.inert=true;
    const a=slide(home,-100,0),b=slide(previous,0,100);
    await Promise.allSettled([a.finished,b.finished]);
    if (previous !== pane) previous.hidden = true;
    a.cancel();b.cancel();
    if(ticket===request)home.inert=false;
   }else home.inert=false;
   return;
  }
  if (!pages.has(route)) {
   const frame = document.createElement('iframe');
   frame.className = 'pool-page-pane';
   frame.title = route;
   frame.style.visibility = 'hidden';
   frame.inert = true;
   const ready = new Promise(resolve => {
    frame.addEventListener('load', async () => {
     const images = Array.from(frame.contentDocument?.images || []).filter(
      image => !image.closest('dialog') && (image.currentSrc || image.getAttribute('src'))
     );
     await Promise.allSettled(images.map(image => {
      image.loading = 'eager';
      return image.decode();
     }));
     frame.hidden = true;
     frame.style.visibility = '';
     resolve();
    }, {once:true});
   });
   frame.src = route + '.html?pool=1';
   pages.set(route, {frame, ready});
   document.body.append(frame);
  }
  const {frame: incoming, ready} = pages.get(route);
  pending = incoming;
  const showLoader = setTimeout(() => {
   if (ticket === request) loader.hidden = false;
  }, 180);
  await ready;
  clearTimeout(showLoader);
  if (request !== ticket) return;
  loader.hidden = true;
  pending = null;
  incoming.hidden = false;
  incoming.inert = false;
  current=route;pane=incoming;
  const outgoing=previous||home;
  outgoing.inert=true;
  const a=slide(outgoing,0,-100),b=slide(incoming,100,0);
  await Promise.allSettled([a.finished,b.finished]);
  if(previous && previous !== pane) previous.hidden=true;
  else if(!previous && current) home.hidden=true;
  a.cancel();incoming.style.transform='';b.cancel();
 }
 function go(route){if(location.hash.slice(1)===route)show(route);else location.hash=route;}
 function sync(){const route=location.hash.slice(1);show(routes.has(route)?route:'');}
 home.addEventListener('click',e=>{
  const a=e.target.closest('a');if(!a||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const route=a.getAttribute('href').replace(/\.html$/,'');
  if(routes.has(route)){e.preventDefault();go(route);}
 });
 window.addEventListener('message',e=>{
  if(e.source===pane?.contentWindow&&e.data?.poolAction==='home')go('');
 });
 window.addEventListener('hashchange',sync);
 sync();
})();

