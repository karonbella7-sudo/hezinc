const viewer=document.querySelector('.lightbox');
if(viewer){
  document.querySelectorAll('[data-image]').forEach(button=>button.addEventListener('click',()=>{
    const img=viewer.querySelector('img');
    img.src=button.dataset.image;
    img.alt=button.querySelector('img').alt;
    viewer.querySelector('p').textContent=button.dataset.caption;
    viewer.showModal();
  }));
  viewer.querySelector('.close').addEventListener('click',()=>viewer.close());
  viewer.addEventListener('click',event=>{if(event.target===viewer)viewer.close();});
}
const embedded = new URLSearchParams(location.search).has('pool');
const music = embedded ? null : document.querySelector('#bgm');
const bubble=new Audio('audio/bubble.mp3');
bubble.volume=.3;
if(music){
  music.volume=.2;
  music.addEventListener('loadedmetadata',()=>{
    const time=Number(sessionStorage.getItem('bgmCurrentTime'));
    if(Number.isFinite(time)&&time>0&&time<music.duration)music.currentTime=time;
  },{once:true});
  music.addEventListener('timeupdate',()=>sessionStorage.setItem('bgmCurrentTime',music.currentTime));
  music.play().catch(()=>{});
  document.addEventListener('pointerdown',()=>music.play().catch(()=>{}),{once:true});
}
document.querySelectorAll('.pool-link,.project-hit').forEach(control=>control.addEventListener('pointerenter',()=>{
  bubble.currentTime=0;
  bubble.play().catch(()=>{});
}));
document.querySelectorAll('[data-project]').forEach(button=>{
 const dialog=document.getElementById(button.dataset.project);
 const video=dialog.querySelector('video');
 const scroll=dialog.querySelector('.project-scroll');
 let resumeMusic=false;
 button.addEventListener('click',()=>{
   resumeMusic=Boolean(music&&!music.paused);
   music?.pause();
   for(const el of dialog.querySelectorAll('[data-src]')){
    el.src=el.dataset.src;
    delete el.dataset.src;
   }
   dialog.showModal();
   scroll.scrollTop=0;
   document.body.style.overflow='hidden';
 });
 dialog.querySelector('.close').addEventListener('click',()=>dialog.close());
 dialog.querySelector('.spread-link').addEventListener('click',event=>{
   event.preventDefault();
   dialog.querySelector('.spreads').scrollIntoView({block:'start'});
 });
 dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
 dialog.addEventListener('close',()=>{
   video.pause();
   document.body.style.overflow='';
   if(resumeMusic)music.play().catch(()=>{});
   button.focus({preventScroll:true});
 });
});


if (!document.querySelector('.fixed-bits-art')) {
  const original = document.querySelector('.stage > .artwork');
  if (original?.querySelector('text')) {
    for (const image of original.querySelectorAll('image')) {
      const href = image.getAttribute('href') || image.getAttributeNS('http://www.w3.org/1999/xlink', 'href');
      if (href === 'img/ripple.gif') image.remove();
    }
    const overlay = original.cloneNode(false);
    const defs = original.querySelector('defs');
    if (defs) overlay.append(defs.cloneNode(true));
    for (const title of original.querySelectorAll('text')) overlay.append(title);
    const layer = document.createElement('div');
    layer.className = 'fixed-art-title';
    layer.append(overlay);
    document.body.prepend(layer);
  }
}


