(() => {
  const trigger = document.querySelector('.slide-trigger');
  const pool = document.querySelector('.bubble-pool');
  const viewer = document.querySelector('.inspiration-lightbox');
  const art = window.inspirationMaterials;
  if (!trigger || !pool || !viewer || !art?.length) return;

  const bubbles = [];
  const pops = Array.from({length: 4}, () => {
    const audio = new Audio('audio/bubble.mp3');
    audio.preload = 'auto';
    return audio;
  });
  let nextPop = 0, lastCollisionPop = -Infinity;
  function pop(now, landing) {
    if (!landing && now - lastCollisionPop < 130) return;
    if (!landing) lastCollisionPop = now;
    const audio = pops[nextPop++ % pops.length];
    audio.volume = landing ? .32 : .16;
    audio.playbackRate = landing ? 1.03 : 1.13;
    audio.currentTime = 0;
    audio.play().catch(() => {});
  }
  const shapes = ['50%', '51% 49% 60% 40% / 44% 53% 47% 56%', '44% 56% 45% 55% / 58% 43% 57% 42%', '56% 44% 47% 53% / 44% 62% 38% 56%'];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let deck = [], last = null, previous = 0, frame = 0, serial = 0;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const lerp = (a, b, t) => a + (b - a) * t;

  function choose() {
    if (!deck.length) {
      deck = [...art];
      for (let i = deck.length - 1; i > 0; --i) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
      if (deck.length > 1 && deck.at(-1) === last) [deck[0], deck[deck.length - 1]] = [deck.at(-1), deck[0]];
    }
    return last = deck.pop();
  }

  function openImage(src, number) {
    const full = viewer.querySelector('img');
    full.src = src;
    full.alt = 'Inspiration image ' + number;
    if (!viewer.open) viewer.showModal();
  }

  function spawn() {
    const width = pool.clientWidth, height = pool.clientHeight;
    const r = Math.round(clamp(width * (.044 + Math.random() * .032), 22, 83));
    const icon = document.createElement('button');
    const img = document.createElement('img');
    const src = choose(), number = ++serial;
    icon.type = 'button';
    icon.className = 'inspiration-bubble';
    icon.setAttribute('aria-label', 'Open inspiration image ' + number);
    icon.style.setProperty('--diameter', r * 2 + 'px');
    icon.style.setProperty('--shape', shapes[Math.floor(Math.random() * shapes.length)]);
    img.src = src;
    img.alt = '';
    img.decoding = 'async';
    icon.append(img);
    icon.addEventListener('click', () => openImage(src, number));
    const direction = Math.random() * Math.PI * 2;
    const targetX = clamp(width * (.30 + Math.random() * .44), r, width - r);
    const targetY = clamp(height * (.42 + Math.random() * .25), r, height - r);
    const bubble = {
      icon, r, x:reducedMotion ? targetX : width * .475, y:reducedMotion ? targetY : -r,
      vx:Math.cos(direction) * 39, vy:Math.sin(direction) * 39,
      start:performance.now(), targetX, targetY, falling:!reducedMotion, phase:Math.random()*6.28
    };
    pool.append(icon);
    bubbles.push(bubble);
    if (reducedMotion) pop(performance.now(), true);
    draw(bubble);
    if (!frame) frame = requestAnimationFrame(tick);
  }

  function draw(b) {
    b.icon.style.transform = 'translate3d(' + (b.x-b.r).toFixed(1) + 'px,' + (b.y-b.r).toFixed(1) + 'px,0)';
  }
  function walls(b, w, h) {
    if (b.x < b.r) {b.x=b.r;b.vx=Math.abs(b.vx);}
    if (b.x > w-b.r) {b.x=w-b.r;b.vx=-Math.abs(b.vx);}
    if (b.y < b.r) {b.y=b.r;b.vy=Math.abs(b.vy);}
    if (b.y > h-b.r) {b.y=h-b.r;b.vy=-Math.abs(b.vy);}
  }
  function bounce(a,b,now) {
    let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
    const range=(a.r+b.r)*.91;
    if (d>=range) return;
    if (!d) {dx=1;dy=0;d=1;}
    const nx=dx/d,ny=dy/d,separation=(range-d)*.51;
    a.x-=nx*separation;a.y-=ny*separation;b.x+=nx*separation;b.y+=ny*separation;
    const relative=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
    if(relative<0){
      if (relative < -13) pop(now, false);
      a.vx+=relative*nx;a.vy+=relative*ny;b.vx-=relative*nx;b.vy-=relative*ny;
    }
  }

  function tick(now) {
    const dt=previous?Math.min((now-previous)/1000,.037):0;
    previous=now;
    const w=pool.clientWidth,h=pool.clientHeight;
    const afloat=[];
    for (const b of bubbles) {
      if(b.falling){
        const t=clamp((now-b.start)/910,0,1);
        // Four points form a curved path from the green and yellow slide into open water.
        const v=1-t;
        b.x=v*v*v*w*.475+3*v*v*t*w*.46+3*v*t*t*w*.70+t*t*t*b.targetX;
        b.y=v*v*v*(-b.r)+3*v*v*t*h*.12+3*v*t*t*h*.36+t*t*t*b.targetY;
        b.falling=t<1;
        if (!b.falling) pop(now, true);
      } else {
        if(!reducedMotion){
          b.x+=(b.vx+Math.sin(now*.001+b.phase)*9)*dt;
          b.y+=(b.vy+Math.cos(now*.0009+b.phase)*8)*dt;
        }
        walls(b,w,h);
        afloat.push(b);
      }
    }
    for(let i=0;i<afloat.length;i++){
      for(let j=i+1;j<afloat.length;j++)bounce(afloat[i],afloat[j],now);
      walls(afloat[i],w,h);
    }
    for(const b of bubbles)draw(b);
    if(!reducedMotion)frame=requestAnimationFrame(tick);
    else {frame=0;previous=0;}
  }

  trigger.addEventListener('click',spawn);
})();


