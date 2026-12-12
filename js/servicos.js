(function () {
  'use strict';

  // CANVAS STARFIELD
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas.getContext('2d');
  function resizeCanvas() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas, { passive: true });

  const COUNT = window.innerWidth > 768 ? 80 : 35;
  const STARS = Array.from({ length: COUNT }, () => ({
    x: Math.random(), y: Math.random(),
    r: Math.random() * 1.1 + 0.2,
    alpha: Math.random() * 0.4 + 0.08,
    speed: Math.random() * 0.0003 + 0.00008,
    phase: Math.random() * Math.PI * 2,
  }));

  let raf;
  function loop(t) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const W = canvas.width, H = canvas.height;
    STARS.forEach(s => {
      const a = s.alpha * (0.6 + 0.4 * Math.sin(t * s.speed * 1000 + s.phase));
      ctx.beginPath();
      ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(140,180,255,${a})`;
      ctx.fill();
    });
    for (let i = 0; i < STARS.length; i++) {
      for (let j = i + 1; j < STARS.length; j++) {
        const dx = (STARS[i].x - STARS[j].x) * W;
        const dy = (STARS[i].y - STARS[j].y) * H;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 130) {
          ctx.beginPath();
          ctx.moveTo(STARS[i].x * W, STARS[i].y * H);
          ctx.lineTo(STARS[j].x * W, STARS[j].y * H);
          ctx.strokeStyle = `rgba(26,79,214,${0.07 * (1 - dist / 130)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
    raf = requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else requestAnimationFrame(loop);
  });

  // HEADER SCROLL
  const header = document.getElementById('header');
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 50);
  }, { passive: true });

  // HAMBURGER
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  hamburger.addEventListener('click', () => {
    const open = hamburger.classList.toggle('open');
    mobileMenu.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });
  mobileMenu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      hamburger.classList.remove('open');
      mobileMenu.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  // FAQ ACCORDION
  document.querySelectorAll('.faq-item').forEach(item => {
    item.querySelector('.faq-q').addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      // Fecha todos
      document.querySelectorAll('.faq-item.open').forEach(el => el.classList.remove('open'));
      // Abre o clicado se estava fechado
      if (!isOpen) item.classList.add('open');
    });
  });

  // REVEAL ON SCROLL
  document.querySelectorAll('.srv-content, .srv-img, .price-row, .faq-item, .neg-box').forEach((el, i) => {
    el.classList.add('reveal');
    if (i % 3 === 1) el.classList.add('d1');
    if (i % 3 === 2) el.classList.add('d2');
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in-view'); observer.unobserve(e.target); }
    });
  }, { threshold: 0.08 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

  // SMOOTH SCROLL
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - header.offsetHeight - 12, behavior: 'smooth' });
    });
  });

  // SRV IMG TILT
  if (window.innerWidth > 768) {
    document.querySelectorAll('.srv-img').forEach(el => {
      const img = el.querySelector('img');
      el.style.transition = 'transform 0.12s ease, box-shadow 0.12s ease';
      el.style.willChange = 'transform';
      el.addEventListener('mousemove', e => {
        const rect = el.getBoundingClientRect();
        const dx = (e.clientX - rect.left) / rect.width - 0.5;
        const dy = (e.clientY - rect.top) / rect.height - 0.5;
        el.style.transform = `perspective(900px) rotateY(${dx * 8}deg) rotateX(${-dy * 6}deg) scale(1.01)`;
        if (img) img.style.transform = `translate(${dx * -5}px, ${dy * -5}px) scale(1.05)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
        if (img) img.style.transform = '';
      });
    });
  }

})();