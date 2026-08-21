/* =========================================================
   LR63 — Interaction / Animation script
   ========================================================= */
(() => {
  'use strict';

  /* ------- Custom cursor ------- */
  const dot = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  let mx = 0, my = 0, rx = 0, ry = 0;
  let down = false, isHover = false;

  function onMove(e){
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%,-50%)`;
    // particle glow
    pushParticle(mx, my);
  }
  window.addEventListener('mousemove', onMove);

  function tickRing(){
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
    requestAnimationFrame(tickRing);
  }
  tickRing();

  window.addEventListener('mousedown', ()=>{ down = true; document.body.classList.add('cursor-down'); });
  window.addEventListener('mouseup', ()=>{ down = false; document.body.classList.remove('cursor-down'); });

  // Hover state on interactive elements
  function bindHover(){
    document.querySelectorAll('a, button, [data-magnet], [data-tilt]').forEach(el=>{
      el.addEventListener('mouseenter', ()=>{ isHover = true; document.body.classList.add('cursor-hover'); });
      el.addEventListener('mouseleave', ()=>{ isHover = false; document.body.classList.remove('cursor-hover'); });
    });
  }
  bindHover();

  /* ------- Mouse trail (canvas particles) ------- */
  const canvas = document.getElementById('trail');
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0;
  function resize(){ w = canvas.width = window.innerWidth*devicePixelRatio; h = canvas.height = window.innerHeight*devicePixelRatio; canvas.style.width = window.innerWidth+'px'; canvas.style.height = window.innerHeight+'px'; }
  resize(); window.addEventListener('resize', resize);

  const particles = [];
  function pushParticle(x, y){
    if (isHover){
      particles.push({x:x*devicePixelRatio, y:y*devicePixelRatio, vx:(Math.random()-.5)*2, vy:(Math.random()-.5)*2, life:1, size: (Math.random()*2+1.5)*devicePixelRatio, hue: 290 + Math.random()*60});
    } else {
      particles.push({x:x*devicePixelRatio, y:y*devicePixelRatio, vx:(Math.random()-.5)*1, vy:(Math.random()-.5)*1, life:1, size: (Math.random()*1.5+1)*devicePixelRatio, hue: 180 + Math.random()*90});
    }
    if (particles.length > 220) particles.shift();
  }

  function draw(){
    ctx.clearRect(0,0,w,h);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = particles.length - 1; i >= 0; i--){
      const p = particles[i];
      p.life -= 0.018;
      p.x += p.vx; p.y += p.vy; p.vy += 0.02;
      if (p.life <= 0){ particles.splice(i,1); continue; }
      ctx.beginPath();
      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size*6);
      grad.addColorStop(0, `hsla(${p.hue}, 100%, 70%, ${p.life*0.7})`);
      grad.addColorStop(1, `hsla(${p.hue}, 100%, 50%, 0)`);
      ctx.fillStyle = grad;
      ctx.arc(p.x, p.y, p.size*6, 0, Math.PI*2);
      ctx.fill();
    }
    requestAnimationFrame(draw);
  }
  draw();

  /* ------- Magnetic hover ------- */
  document.querySelectorAll('[data-magnet]').forEach(el=>{
    const strength = 0.25;
    el.addEventListener('mousemove', (e)=>{
      const r = el.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width/2);
      const y = e.clientY - (r.top + r.height/2);
      el.style.transform = `translate(${x*strength}px, ${y*strength}px)`;
    });
    el.addEventListener('mouseleave', ()=>{
      el.style.transform = `translate(0,0)`;
    });
  });

  /* ------- Tilt on cards ------- */
  document.querySelectorAll('[data-tilt]').forEach(el=>{
    const max = 8;
    el.addEventListener('mousemove', (e)=>{
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const rx = (py - 0.5) * -max;
      const ry = (px - 0.5) * max;
      el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
    });
    el.addEventListener('mouseleave', ()=>{
      el.style.transform = `perspective(900px) rotateX(0) rotateY(0) translateY(0)`;
    });
  });

  /* ------- Reveal on scroll ------- */
  const reveals = document.querySelectorAll('.reveal, .reveal-line, .split-line, .transform-step');
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(en=>{
      if (en.isIntersecting){
        const d = +en.target.dataset.delay || 0;
        // for split-line we toggle parent .section-title.in
        if (en.target.classList.contains('split-line')){
          const parent = en.target.closest('.section-title');
          if (parent && !parent.classList.contains('in')){
            parent.classList.add('in');
          }
        }
        setTimeout(()=> en.target.classList.add('in'), d*120);
        io.unobserve(en.target);
      }
    });
  }, {threshold: 0.15, rootMargin: '0px 0px -80px 0px'});
  reveals.forEach(el=>{
    if (el.classList.contains('split-line')) {
      // observe inside, but toggle parent class; mark child itself
      io.observe(el);
    } else {
      io.observe(el);
    }
  });

  // Reveal hero split-lines immediately on load (lines have reveal-line class)
  window.addEventListener('load', ()=>{
    document.querySelectorAll('.reveal-line').forEach((el, i)=>{
      const d = +el.dataset.delay || 0;
      setTimeout(()=> el.classList.add('in'), d*120 + 200);
    });
  });

  /* ------- Nav scroll state ------- */
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', ()=>{
    if (window.scrollY > 40) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  });

  /* ------- Mobile nav toggle ------- */
  const tog = document.getElementById('navToggle');
  const links = document.querySelector('.nav-links');
  if (tog && links){
    tog.addEventListener('click', ()=> links.classList.toggle('open'));
    links.querySelectorAll('a').forEach(a => a.addEventListener('click', ()=> links.classList.remove('open')));
  }

  /* ------- Parallax ------- */
  const parallaxEls = document.querySelectorAll('[data-parallax]');
  window.addEventListener('scroll', ()=>{
    const y = window.scrollY;
    parallaxEls.forEach(el=>{
      const speed = parseFloat(el.dataset.parallax) || 0.3;
      el.style.transform = `translate3d(0, ${-y*speed*0.15}px, 0) scale(${1 + y*speed*0.0004})`;
    });
  }, {passive:true});

  /* ------- Counter ------- */
  const counters = document.querySelectorAll('[data-count]');
  const counterIO = new IntersectionObserver((entries)=>{
    entries.forEach(en=>{
      if (en.isIntersecting){
        const el = en.target;
        const target = +el.dataset.count;
        const dur = 1800;
        const start = performance.now();
        function step(now){
          const t = Math.min((now-start)/dur, 1);
          const eased = 1 - Math.pow(1-t, 3);
          el.textContent = Math.round(target * eased);
          if (t < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
        counterIO.unobserve(el);
      }
    });
  }, {threshold: 0.4});
  counters.forEach(c=> counterIO.observe(c));

  /* ------- Re-bind hover for dynamically styled buttons ------- */
  setTimeout(bindHover, 500);

})();
