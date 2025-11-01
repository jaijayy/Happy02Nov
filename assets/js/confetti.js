export function burstConfetti(canvas) {
  const ctx = canvas.getContext("2d", { alpha: true });
  const W = (canvas.width = canvas.offsetWidth);
  const H = (canvas.height = canvas.offsetHeight);
  const particles = Array.from({ length: 90 }, () => ({
    x: W / 2,
    y: H / 2,
    r: 2 + Math.random() * 4,
    a: Math.random() * Math.PI * 2,
    v: 2 + Math.random() * 6,
    g: 0.15 + Math.random() * 0.25,
    c: `hsl(${Math.random() * 360},90%,60%)`,
    o: 1,
  }));
  let t = 0;
  function tick() {
    t++;
    ctx.clearRect(0, 0, W, H);
    for (const p of particles) {
      p.v *= 0.98;
      p.x += Math.cos(p.a) * p.v;
      p.y += Math.sin(p.a) * p.v + p.g * t * 0.02;
      p.o *= 0.985;
      ctx.globalAlpha = p.o;
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (t < 120) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// Festive love hearts effect for the special day
export function burstHearts(canvas) {
  if (!canvas) return;
  const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  function fit() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
  }
  fit();
  const ctx = canvas.getContext("2d", { alpha: true });
  const hearts = Array.from({ length: 80 }, () => ({
    x: Math.random() * canvas.width,
    y: -Math.random() * 50,
    s: (8 + Math.random() * 18) * dpr,
    vx: (-0.5 + Math.random()) * dpr,
    vy: (1.2 + Math.random() * 2.2) * dpr,
    a: Math.random() * Math.PI,
    hue: 330 + Math.random() * 30,
    o: 1,
  }));
  function drawHeart(x, y, s, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -0.5);
    ctx.bezierCurveTo(0.5, -1.2, 1.6, -0.1, 0, 1.0);
    ctx.bezierCurveTo(-1.6, -0.1, -0.5, -1.2, 0, -0.5);
    ctx.fill();
    ctx.restore();
  }
  let t = 0;
  function tick() {
    t++;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const h of hearts) {
      h.x += h.vx + Math.sin(h.a) * 0.4 * dpr;
      h.y += h.vy;
      h.a += 0.02;
      if (h.y > canvas.height + 40 * dpr) {
        h.y = -20 * dpr;
        h.x = Math.random() * canvas.width;
        h.vy = (1.2 + Math.random() * 2.2) * dpr;
        h.vx = (-0.5 + Math.random()) * dpr;
      }
      ctx.globalAlpha = h.o;
      drawHeart(h.x, h.y, h.s / 20, `hsla(${h.hue},85%,70%,0.9)`);
    }
    ctx.globalAlpha = 1;
    if (t < 360) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  const onResize = () => fit();
  window.addEventListener("resize", onResize, { passive: true });
  setTimeout(() => window.removeEventListener("resize", onResize), 4000);
}

export function burstHeartsArea(canvas, opts = {}) {
  if (!canvas) return;
  const { count = 160, size = 2.2, duration = 7000, loop = false } = opts;
  const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  function fit() {
    const w = canvas.clientWidth || (canvas.parentElement ? canvas.parentElement.clientWidth : window.innerWidth);
    const h = canvas.clientHeight || (canvas.parentElement ? canvas.parentElement.clientHeight : window.innerHeight);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
  }
  fit();
  const ctx = canvas.getContext("2d", { alpha: true });
  const hearts = Array.from({ length: count }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height * 0.4,
    s: (18 + Math.random() * 34) * size * dpr,
    vx: (-0.8 + Math.random() * 1.6) * dpr,
    vy: (0.8 + Math.random() * 2.0) * dpr,
    a: Math.random() * Math.PI,
    hue: 330 + Math.random() * 30,
    o: 0.95,
  }));
  function drawHeart(x, y, s, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -0.5);
    ctx.bezierCurveTo(0.5, -1.2, 1.6, -0.1, 0, 1.0);
    ctx.bezierCurveTo(-1.6, -0.1, -0.5, -1.2, 0, -0.5);
    ctx.fill();
    ctx.restore();
  }
  const frames = loop ? Infinity : Math.max(120, Math.floor(duration / 16));
  let t = 0;
  function tick() {
    t++;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const h of hearts) {
      h.x += h.vx + Math.sin(h.a) * 0.5 * dpr;
      h.y += h.vy;
      h.a += 0.018;
      h.o *= 0.997;
      if (h.y > canvas.height + 60 * dpr) {
        h.y = -20 * dpr;
        h.x = Math.random() * canvas.width;
        h.vy = (0.8 + Math.random() * 2.0) * dpr;
        h.vx = (-0.8 + Math.random() * 1.6) * dpr;
        h.o = 0.95;
      }
      ctx.globalAlpha = Math.max(0.06, h.o);
      drawHeart(h.x, h.y, h.s / 26, `hsla(${h.hue},85%,70%,0.95)`);
    }
    ctx.globalAlpha = 1;
    if (loop || t < frames) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  const onResize = () => fit();
  window.addEventListener("resize", onResize, { passive: true });
  if (!loop) {
    setTimeout(() => window.removeEventListener("resize", onResize), duration + 1000);
  }
}
