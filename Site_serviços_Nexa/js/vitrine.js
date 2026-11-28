(function () {
  'use strict';

  // CANVAS STARFIELD
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas.getContext('2d');
  function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
  resize();
  let resizeTimer;
  window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 150); }, { passive: true });
  window.addEventListener('orientationchange', () => setTimeout(resize, 200));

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
  function closeMenu() { hamburger.classList.remove('open'); mobileMenu.classList.remove('open'); document.body.style.overflow = ''; }
  function openMenu()  { hamburger.classList.add('open');    mobileMenu.classList.add('open');    document.body.style.overflow = 'hidden'; }
  hamburger.addEventListener('click', e => { e.stopPropagation(); hamburger.classList.contains('open') ? closeMenu() : openMenu(); });
  mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('click', e => { if (mobileMenu.classList.contains('open') && !mobileMenu.contains(e.target) && !hamburger.contains(e.target)) closeMenu(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  window.addEventListener('resize', () => { if (window.innerWidth > 768) closeMenu(); });

  // FILTROS
  const filterBtns = document.querySelectorAll('.vt-btn');
  const cards      = document.querySelectorAll('.vt-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      cards.forEach(card => {
        const show = filter === 'all' || card.dataset.cat === filter;
        if (show) {
          card.style.display = '';
          card.style.opacity = '0';
          card.style.transform = 'scale(0.95)';
          requestAnimationFrame(() => {
            setTimeout(() => {
              card.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
              card.style.opacity = '1';
              card.style.transform = 'scale(1)';
            }, 10);
          });
        } else {
          card.style.opacity = '0';
          card.style.transform = 'scale(0.92)';
          setTimeout(() => { card.style.display = 'none'; }, 280);
        }
      });
    });
  });

  // TILT 3D NOS CARDS (desktop)
  if (window.innerWidth > 768) {
    cards.forEach(card => {
      card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const dx = (e.clientX - rect.left) / rect.width - 0.5;
        const dy = (e.clientY - rect.top)  / rect.height - 0.5;
        card.style.transform = `translateY(-6px) perspective(800px) rotateY(${dx * 6}deg) rotateX(${-dy * 4}deg)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // TOUCH FEEDBACK (mobile)
  if (window.innerWidth <= 768) {
    cards.forEach(card => {
      card.addEventListener('touchstart', () => { card.style.transform = 'scale(0.98)'; }, { passive: true });
      card.addEventListener('touchend',   () => { card.style.transform = ''; });
    });
  }

  // REVEAL ON SCROLL
  cards.forEach((el, i) => {
    el.classList.add('reveal');
    if (i % 3 === 1) el.classList.add('d1');
    if (i % 3 === 2) el.classList.add('d2');
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in-view'); observer.unobserve(e.target); } });
  }, { threshold: 0.08 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

})();