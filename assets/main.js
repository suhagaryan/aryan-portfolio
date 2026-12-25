'use strict';
(() => {
  const select = s => document.querySelector(s);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const menu = select('#index');
  const openMenu = select('.menu-button');
  openMenu.hidden = false;
  openMenu.addEventListener('click', () => menu.showModal());
  menu.addEventListener('click', e => {
    if (e.target.closest('a, .close') || e.clientX < menu.getBoundingClientRect().left) menu.close();
  });

  if ('IntersectionObserver' in window && !motion.matches) {
    const reveal = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('come-in');
        observer.unobserve(entry.target);
      }
    }, {threshold:.07});
    document.querySelectorAll('[data-reveal]').forEach(el => reveal.observe(el));
  }

  const mesh = select('#mesh');
  const intro = select('#intro');
  const moons = [
    [select('#moon-a'),433,287,3.87,.025],
    [select('#moon-b'),351,229,1.06,-.036],
    [select('#moon-c'),265,171,5.1,.05]
  ];
  const TAU = 2 * Math.PI;
  const meridians = 24;
  const radius = 115;
  let targetX=0, targetY=0, mx=0, my=0, elapsed=0, previous=0, frame=0;
  let visible = true;
  const points = [];
  // Circles of latitude in model space.
  for(let n=1;n<12;n++) {
    const latitude = Math.PI * (n/12 - .5);
    const ring = [];
    for(let i=0;i<=96;i++) ring.push([Math.cos(latitude)*Math.cos(TAU*i/96),Math.sin(latitude),Math.cos(latitude)*Math.sin(TAU*i/96)]);
    points.push(ring);
  }
  for(let n=0;n<meridians;n++) {
    const lon = TAU*n/meridians;
    const ring=[];
    for(let i=0;i<=48;i++) {
      const lat = Math.PI*(i/48-.5);
      ring.push([Math.cos(lat)*Math.cos(lon),Math.sin(lat),Math.cos(lat)*Math.sin(lon)]);
    }
    points.push(ring);
  }
  function draw(time) {
    const spin=time*.085+mx*.34, tilt=.4+my*.31, lean=.36+mx*.12;
    const a=Math.cos(spin), b=Math.sin(spin), c=Math.cos(tilt), d=Math.sin(tilt), e=Math.cos(lean), f=Math.sin(lean);
    let path='';
    for(const ring of points) {
      let pen=false;
      for(const [x,y,z] of ring) {
        const X=x*a-z*b, Z=x*b+z*a, Y=y*c+Z*d;
        if (Z*c-y*d < -.06) {pen=false;continue;}
        path+=(pen?'L':'M')+((X*e-Y*f)*radius).toFixed(2)+' '+((Y*e+X*f)*radius).toFixed(2);
        pen=true;
      }
    }
    mesh.setAttribute('d',path);
    for (const [item,rx,ry,initial,speed] of moons) {
      const angle=initial+time*speed+mx*.07;
      item.setAttribute('cx', rx*Math.cos(angle));
      item.setAttribute('cy', ry*Math.sin(angle));
    }
  }
  function step(now) {
    if (now-previous>=40) {
      elapsed += previous ? Math.min(.09,(now-previous)/1000) : 0;
      previous=now;
      mx+=(targetX-mx)*.09;
      my+=(targetY-my)*.09;
      draw(elapsed);
    }
    frame=requestAnimationFrame(step);
  }
  function update() {
    cancelAnimationFrame(frame);
    previous=0;
    if (!motion.matches && visible && !document.hidden) frame=requestAnimationFrame(step);
    else if(motion.matches) {mx=my=0;draw(0);}
  }
  intro.addEventListener('pointermove',event=>{
    if(event.pointerType!=='mouse') return;
    targetX=event.clientX/window.innerWidth*2-1;
    targetY=event.clientY/window.innerHeight*2-1;
  },{passive:true});
  intro.addEventListener('pointerleave',()=>{targetX=targetY=0});
  if ('IntersectionObserver' in window) {
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update();});
    observer.observe(intro);
  }
  motion.addEventListener('change',update);
  document.addEventListener('visibilitychange',update);
  draw(0);
  update();
})();
