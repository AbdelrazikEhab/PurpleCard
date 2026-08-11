// Purple Cards — lightweight canvas confetti. window.pcConfetti(x, y) fires a burst at screen coords.
(function () {
  const COLORS = ['#A738F9', '#8A2FE8', '#BD66FF', '#F5A524', '#16C5D9', '#F2469D', '#15B886'];
  let canvas, ctx, parts = [], raf = null;

  function ensure() {
    if (canvas) return;
    canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999';
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
    resize();
    window.addEventListener('resize', resize);
  }
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function burst(x, y, n) {
    ensure();
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    x = x ?? window.innerWidth / 2;
    y = y ?? window.innerHeight / 3;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 4 + Math.random() * 9;
      parts.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - (4 + Math.random() * 4),
        g: 0.22 + Math.random() * 0.12,
        s: 5 + Math.random() * 7,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.35,
        c: COLORS[(Math.random() * COLORS.length) | 0],
        life: 0, max: 70 + Math.random() * 40,
        shape: Math.random() < 0.5 ? 'rect' : 'circ',
      });
    }
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    parts = parts.filter(p => p.life < p.max);
    for (const p of parts) {
      p.life++;
      p.vy += p.g;
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.99;
      p.rot += p.vr;
      const alpha = Math.max(0, 1 - p.life / p.max);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.c;
      if (p.shape === 'rect') ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6);
      else { ctx.beginPath(); ctx.arc(0, 0, p.s / 2, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    if (parts.length) raf = requestAnimationFrame(tick);
    else { raf = null; ctx.clearRect(0, 0, canvas.width, canvas.height); }
  }

  // public: pcConfetti(x,y) single burst; pcConfettiBig() celebratory double burst
  window.pcConfetti = (x, y, n = 70) => burst(x, y, n);
  window.pcConfettiBig = (x, y) => {
    burst(x, y, 120);
    setTimeout(() => burst(x, y, 80), 180);
  };
})();
