// heavy-JS animated interactions and progressive reveals
(() => {
  const COLORS = ['#efe1f3','#9e84dd','#cc92d3','#a32372','#97023f','#e3c3f2'];

  /* ---------- Canvas particle background ---------- */
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas.getContext('2d');
  let W = canvas.width = innerWidth;
  let H = canvas.height = innerHeight;
  const particles = [];
  const P = 70;
  function rand(min,max){return Math.random()*(max-min)+min}
  for(let i=0;i<P;i++){
    particles.push({
      x: rand(0,W), y: rand(0,H),
      vx: rand(-0.25,0.25), vy: rand(-0.2,0.2),
      r: rand(0.6,2.6),
      hue: COLORS[Math.floor(Math.random()*COLORS.length)]
    });
  }
  function drawParticles(){
    ctx.clearRect(0,0,W,H);
    particles.forEach(p=>{
      p.x += p.vx; p.y += p.vy;
      if(p.x<0) p.x=W; if(p.x>W) p.x=0;
      if(p.y<0) p.y=H; if(p.y>H) p.y=0;
      ctx.beginPath();
      ctx.fillStyle = p.hue;
      ctx.globalAlpha = 0.12;
      ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fill(); ctx.closePath();
    });
    // line connections
    for(let i=0;i<P;i++){
      for(let j=i+1;j<P;j++){
        const a=particles[i], b=particles[j];
        const dx=a.x-b.x, dy=a.y-b.y;
        const d=Math.sqrt(dx*dx+dy*dy);
        if(d<120){
          ctx.beginPath();
          ctx.strokeStyle = a.hue;
          ctx.globalAlpha = 0.02 + (120-d)/120 * 0.08;
          ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke(); ctx.closePath();
        }
      }
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(drawParticles);
  }
  drawParticles();
  addEventListener('resize', ()=>{W=canvas.width=innerWidth; H=canvas.height=innerHeight});

  /* ---------- Avatar upload + ring animation ---------- */
  const avatarInput = document.getElementById('avatarInput');
  const uploadBtn = document.getElementById('uploadBtn');
  const avatarImg = document.getElementById('avatarImg');
  uploadBtn.addEventListener('click', ()=> avatarInput.click());
  avatarInput.addEventListener('change', e=>{
    const file = e.target.files && e.target.files[0];
    if(!file) return;
    const url = URL.createObjectURL(file);
    avatarImg.style.backgroundImage = `url('${url}')`;
  });

  // subtle halo rotation
  const avatarGlow = document.getElementById('avatarGlow');
  let angle = 0;
  function animateHalo(){
    angle += 0.002;
    avatarGlow.style.background = `conic-gradient(from ${angle*360}deg, rgba(158,132,221,0.08), rgba(227,195,242,0.06), rgba(163,35,114,0.06))`;
    requestAnimationFrame(animateHalo);
  }
  animateHalo();

  /* ---------- Stats counters ---------- */
  const metrics = document.querySelectorAll('.metric');
  metrics.forEach(metric=>{
    const target = +metric.dataset.target;
    const valEl = metric.querySelector('.metric-value');
    let current = 0;
    const step = Math.max(1, Math.floor(target/60));
    const id = setInterval(()=>{
      current += step;
      if(current >= target){ current = target; clearInterval(id); }
      valEl.textContent = current + (target>100?'+':'');
    }, 16);
  });

  /* ---------- Live progress animation ---------- */
  const progressBar = document.getElementById('progressBar');
  setTimeout(()=> progressBar.style.width = '78%', 600);
  const liveDot = document.getElementById('liveDot');
  setInterval(()=> { liveDot.style.transform = `scale(${1 + Math.random()*0.18})`; }, 1200);

  /* ---------- Spark grid items dynamic content ---------- */
  const sparkGrid = document.getElementById('sparkGrid');
  const sparks = ['React','Next.js','TypeScript','Vite','Tailwind','GSAP','Playwright','Node.js','GraphQL'];
  sparks.forEach((s,i)=>{
    const div = document.createElement('div');
    div.className = 'spark-item';
    div.textContent = s;
    div.style.border = `1px solid ${COLORS[i % COLORS.length]}55`;
    div.addEventListener('click', ()=> flashInfo(s));
    sparkGrid.appendChild(div);
  });
  function flashInfo(label){
    const el = document.createElement('div');
    el.textContent = `${label} • used in 12 projects`;
    el.style.position='fixed'; el.style.right='28px'; el.style.bottom='28px';
    el.style.padding='10px 14px'; el.style.borderRadius='10px'; el.style.background='linear-gradient(90deg,var(--lav),var(--pink))';
    el.style.color='#12020b'; el.style.zIndex=9999; document.body.appendChild(el);
    setTimeout(()=> el.style.opacity=0, 1600);
    setTimeout(()=> el.remove(), 2200);
  }

  /* ---------- Stack matrix interactive build ---------- */
  const stackMatrix = document.getElementById('stackMatrix');
  const matrix = [
    {title:'Languages', items:'JS,TS,HTML,CSS'},
    {title:'UI', items:'React,Preact,Web Components'},
    {title:'Frameworks', items:'Next.js,Vite'},
    {title:'Styling', items:'Tailwind,SCSS,CSS Modules'},
    {title:'State', items:'Redux,Zustand,Query'},
    {title:'Build/Test', items:'Webpack,Vite,Jest,Playwright'},
    {title:'Infra', items:'Node,Serverless,Docker'},
    {title:'Data', items:'GraphQL,REST,Realtime'}
  ];
  matrix.forEach((m,i)=>{
    const card = document.createElement('div');
    card.className = 'matrix-card';
    card.innerHTML = `<div><strong>${m.title}</strong><div class="muted small">${m.items}</div></div><div class="chev">›</div><div class="matrix-detail" aria-hidden="true">Detailed notes about ${m.title}</div>`;
    card.addEventListener('click', ()=> toggleMatrix(card));
    stackMatrix.appendChild(card);
  });
  function toggleMatrix(card){
    const detail = card.querySelector('.matrix-detail');
    const open = detail.style.maxHeight && detail.style.maxHeight !== '0px';
    const all = document.querySelectorAll('.matrix-detail');
    all.forEach(d=>{ d.style.maxHeight = '0'; d.style.opacity=0 });
    if(!open){
      detail.style.maxHeight = '120px';
      detail.style.opacity = 1;
      // typed detail
      detail.textContent = 'Loading details…';
      setTimeout(()=> detail.textContent = `${card.querySelector('strong').textContent}: Proven patterns, libs, and trade-offs.`, 260);
    }
  }

  /* ---------- SVG architecture drawing ---------- */
  const archSVG = document.getElementById('archSVG');
  function drawArch(){
    const w = archSVG.clientWidth || 800;
    const h = 240;
    archSVG.setAttribute('viewBox',`0 0 ${w} ${h}`);
    archSVG.innerHTML = '';
    const nodes = [
      {x:60,y:50,label:'Presentation'},
      {x:260,y:50,label:'Component Library'},
      {x:480,y:50,label:'State & Cache'},
      {x:680,y:50,label:'API Layer'},
      {x:120,y:170,label:'Design System'},
      {x:420,y:170,label:'Build & CI'},
      {x:680,y:170,label:'Monitoring'}
    ];
    const ns = 'http://www.w3.org/2000/svg';
    // lines
    nodes.forEach((n,i)=>{
      nodes.slice(i+1).forEach(m=>{
        const dist = Math.hypot(n.x-m.x,n.y-m.y);
        if(dist<260){
          const line = document.createElementNS(ns,'path');
          line.setAttribute('d',`M${n.x} ${n.y} C ${(n.x+m.x)/2} ${n.y-20}, ${(n.x+m.x)/2} ${m.y+20}, ${m.x} ${m.y}`);
          line.setAttribute('stroke', COLORS[i%COLORS.length]);
          line.setAttribute('stroke-width','1.6');
          line.setAttribute('fill','none');
          line.setAttribute('stroke-linecap','round');
          line.style.opacity = 0.12;
          archSVG.appendChild(line);
          // animate stroke drawing
          const len = line.getTotalLength();
          line.style.strokeDasharray = len;
          line.style.strokeDashoffset = len;
          setTimeout(()=> { line.style.transition = 'stroke-dashoffset 1s ease-out'; line.style.strokeDashoffset = '0'; }, 200 + (i*80));
        }
      });
    });
    // nodes
    nodes.forEach((n,i)=>{
      const g = document.createElementNS(ns,'g');
      const circ = document.createElementNS(ns,'circle');
      circ.setAttribute('cx',n.x); circ.setAttribute('cy',n.y); circ.setAttribute('r',14);
      circ.setAttribute('fill', COLORS[i%COLORS.length]);
      circ.setAttribute('opacity',0.95);
      g.appendChild(circ);
      const txt = document.createElementNS(ns,'text');
      txt.setAttribute('x', n.x); txt.setAttribute('y', n.y+34);
      txt.setAttribute('text-anchor','middle'); txt.setAttribute('fill','#efe1f3');
      txt.setAttribute('font-size','12'); txt.textContent = n.label;
      g.appendChild(txt);
      archSVG.appendChild(g);
    });
  }
  drawArch();
  addEventListener('resize', ()=> drawArch());

  /* ---------- Case card charts (mini canvas) ---------- */
  document.querySelectorAll('.case-chart').forEach((btn, idx)=>{
    btn.addEventListener('click', (e)=>{
      const card = e.target.closest('.case');
      // simple sparkline overlay
      const overlay = document.createElement('div');
      overlay.style.position='absolute'; overlay.style.inset='0'; overlay.style.borderRadius='10px';
      overlay.style.background='linear-gradient(90deg, rgba(14,6,10,0.6), rgba(14,6,10,0.9))'; overlay.style.display='flex';
      overlay.style.alignItems='center'; overlay.style.justifyContent='center';
      overlay.style.zIndex=1200; overlay.innerHTML='<canvas width=300 height=120></canvas><button class="btn outline" style="position:absolute; top:12px; right:12px">Close</button>';
      card.style.position='relative'; card.appendChild(overlay);
      const c = overlay.querySelector('canvas'); const cx = c.getContext('2d');
      const data = Array.from({length:20}, ()=> Math.random()*100);
      cx.strokeStyle = COLORS[idx%COLORS.length]; cx.lineWidth=2;
      cx.beginPath(); for(let i=0;i<data.length;i++){
        const x = (i/(data.length-1))*c.width;
        const y = c.height - (data[i]/100)*c.height;
        if(i===0) cx.moveTo(x,y); else cx.lineTo(x,y);
      } cx.stroke();
      overlay.querySelector('.btn.outline').addEventListener('click', ()=> overlay.remove());
    });
  });

  /* ---------- Project card tilt interaction ---------- */
  document.querySelectorAll('.case').forEach(card=>{
    card.addEventListener('mousemove', (e)=>{
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left; const y = e.clientY - rect.top;
      const px = (x / rect.width - 0.5) * 12;
      const py = (y / rect.height - 0.5) * -8;
      card.style.transform = `perspective(800px) rotateX(${py}deg) rotateY(${px}deg) translateZ(6px)`;
      card.style.transition = 'transform .06s';
    });
    card.addEventListener('mouseleave', ()=> card.style.transform = 'none');
  });

  /* ---------- Intersection reveal ---------- */
  const observer = new IntersectionObserver(entries=>{
    entries.forEach(ent=>{
      if(ent.isIntersecting) ent.target.classList.add('visible');
    });
  }, {threshold:0.12});
  document.querySelectorAll('.reveal').forEach(r => observer.observe(r));

  /* ---------- Terminal mini interactive ---------- */
  const termOut = document.getElementById('termOut');
  const termIn = document.getElementById('termInput');
  function termWrite(text){
    const line = document.createElement('div');
    line.textContent = text; termOut.appendChild(line); termOut.scrollTop = termOut.scrollHeight;
  }
  termWrite('> portfolio@engineer:~$ ready. type help');
  termIn.addEventListener('keydown', (e)=>{
    if(e.key !== 'Enter') return;
    const v = termIn.value.trim(); if(!v) return;
    termWrite(`> ${v}`);
    if(v.toLowerCase()==='help'){
      termWrite('commands: about, stack, cases, contact');
    } else if(v.toLowerCase()==='about'){
      termWrite('Senior Web Engineer — systems, motion, performance.');
    } else if(v.toLowerCase()==='stack'){
      termWrite('React · Next.js · TS · Vite · Tailwind · Node.js');
    } else if(v.toLowerCase()==='cases'){
      termWrite('Payment Platform, Healthcare Dashboard, E-commerce Engine');
    } else if(v.toLowerCase()==='contact'){
      termWrite('Email: dev@engineer.dev');
    } else {
      termWrite('command not found');
    }
    termIn.value='';
  });

  /* ---------- tiny accessibility: underline keyboard focus for nav ---------- */
  document.querySelectorAll('.nav a').forEach(a=>{
    a.addEventListener('focus', ()=> a.classList.add('focused'));
    a.addEventListener('blur', ()=> a.classList.remove('focused'));
  });

  /* ---------- small parallax for hero on mouse move ---------- */
  document.querySelector('.hero').addEventListener('mousemove', e=>{
    const hero = e.currentTarget;
    const rect = hero.getBoundingClientRect();
    const dx = (e.clientX - rect.left) / rect.width - 0.5;
    const dy = (e.clientY - rect.top) / rect.height - 0.5;
    hero.style.transform = `translateY(${dy*6}px) translateX(${dx*6}px)`;
    hero.style.transition = 'transform .2s';
  });
  document.querySelector('.hero').addEventListener('mouseleave', e=> e.currentTarget.style.transform='none');

  /* ---------- small entrance bounce on load for header tiles ---------- */
  setTimeout(()=> document.querySelectorAll('.tile').forEach((t,i)=>{
    t.style.transition = `transform .6s cubic-bezier(.2,.9,.2,1) ${i*80}ms`;
    t.style.transform = 'translateY(-6px)'; setTimeout(()=> t.style.transform='none', 700);
  }), 700);

})();
