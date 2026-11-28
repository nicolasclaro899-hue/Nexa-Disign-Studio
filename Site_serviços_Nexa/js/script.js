(function () {
  'use strict';

  // HEADER SCROLL
  const header = document.getElementById('header');
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 50);
    backTop.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  // HAMBURGER
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  function closeMobileMenu() {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  }

  function openMobileMenu() {
    hamburger.classList.add('open');
    mobileMenu.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  hamburger.addEventListener('click', e => {
    e.stopPropagation();
    const isOpen = hamburger.classList.contains('open');
    isOpen ? closeMobileMenu() : openMobileMenu();
  });

  mobileMenu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', closeMobileMenu);
  });

  // Fecha ao clicar fora do menu
  document.addEventListener('click', e => {
    if (mobileMenu.classList.contains('open') &&
        !mobileMenu.contains(e.target) &&
        !hamburger.contains(e.target)) {
      closeMobileMenu();
    }
  });

  // Fecha com a tecla ESC
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('open')) closeMobileMenu();
  });

  // Fecha automaticamente se a tela for redimensionada para desktop
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768 && mobileMenu.classList.contains('open')) closeMobileMenu();
  });

  // SMOOTH SCROLL
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - header.offsetHeight - 12, behavior: 'smooth' });
    });
  });

  // BACK TO TOP
  const backTop = document.getElementById('backTop');
  backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // PORTFOLIO FILTER
  const pfBtns = document.querySelectorAll('.pf-btn');
  const pfItems = document.querySelectorAll('.portfolio-item');
  pfBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      pfBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      pfItems.forEach(item => {
        const show = filter === 'all' || item.dataset.cat === filter;
        item.style.display = show ? '' : 'none';
      });
    });
  });

  // REVEAL ON SCROLL
  const reveals = [];
  document.querySelectorAll('.service-card, .portfolio-item, .price-card, .about-img, .about-text, .contact-info, .contact-form-wrap').forEach((el, i) => {
    el.classList.add('reveal');
    if (i % 3 === 1) el.classList.add('d1');
    if (i % 3 === 2) el.classList.add('d2');
    reveals.push(el);
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in-view'); observer.unobserve(e.target); } });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  reveals.forEach(el => observer.observe(el));

  // ── CANVAS STARFIELD BACKGROUND ─────────────────────────────────
  const canvas = document.createElement('canvas');
  canvas.id = 'bg-canvas';
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');

  function resizeCanvas() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resizeCanvas, 150);
  }, { passive: true });

  window.addEventListener('orientationchange', () => {
    setTimeout(resizeCanvas, 200);
  });

  const STARS = [];
  const COUNT = window.innerWidth > 768 ? 90 : 40;
  for (let i = 0; i < COUNT; i++) {
    STARS.push({
      x:     Math.random(),
      y:     Math.random(),
      r:     Math.random() * 1.1 + 0.2,
      alpha: Math.random() * 0.45 + 0.08,
      speed: Math.random() * 0.0003 + 0.00008,
      phase: Math.random() * Math.PI * 2,
    });
  }

  // Faint lines connecting nearby stars
  function drawStars(t) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const W = canvas.width, H = canvas.height;

    STARS.forEach(s => {
      const a = s.alpha * (0.6 + 0.4 * Math.sin(t * s.speed * 1000 + s.phase));
      ctx.beginPath();
      ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(140,180,255,${a})`;
      ctx.fill();
    });

    // Subtle connecting lines between close stars
    for (let i = 0; i < STARS.length; i++) {
      for (let j = i + 1; j < STARS.length; j++) {
        const dx   = (STARS[i].x - STARS[j].x) * W;
        const dy   = (STARS[i].y - STARS[j].y) * H;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 140) {
          ctx.beginPath();
          ctx.moveTo(STARS[i].x * W, STARS[i].y * H);
          ctx.lineTo(STARS[j].x * W, STARS[j].y * H);
          ctx.strokeStyle = `rgba(26,79,214,${0.07 * (1 - dist / 140)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  let raf;
  function loop(t) {
    drawStars(t);
    raf = requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // Pausa quando tab fica oculta para economizar recursos
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else requestAnimationFrame(loop);
  });

  // ── SECTION GLOW ────────────────────────────────────────────────
  document.querySelectorAll('.section').forEach(s => s.classList.add('section-glow'));

  // ── HERO IMAGE TILT (mouse) ─────────────────────────────────────
  const heroImg = document.querySelector('.hero-img');
  if (heroImg && window.innerWidth > 768) {
    const img = heroImg.querySelector('img');

    heroImg.addEventListener('mousemove', e => {
      const rect  = heroImg.getBoundingClientRect();
      const cx    = rect.left + rect.width  / 2;
      const cy    = rect.top  + rect.height / 2;
      const dx    = (e.clientX - cx) / (rect.width  / 2); // -1 to 1
      const dy    = (e.clientY - cy) / (rect.height / 2); // -1 to 1

      const rotY  =  dx * 10;   // tilt left/right  ±10°
      const rotX  = -dy *  7;   // tilt up/down     ±7°

      heroImg.style.transform = `perspective(900px) rotateY(${rotY}deg) rotateX(${rotX}deg) scale(1.02)`;
      heroImg.classList.add('tilting');

      // imagem interna se move levemente no sentido oposto (paralaxe)
      if (img) img.style.transform = `translate(${dx * -6}px, ${dy * -6}px) scale(1.06)`;
    });

    heroImg.addEventListener('mouseleave', () => {
      heroImg.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg) scale(1)';
      heroImg.classList.remove('tilting');
      if (img) img.style.transform = 'translate(0,0) scale(1)';
    });
  }

  // ── HERO IMAGE TILT (toque — celular/tablet) ─────────────────────
  if (heroImg && window.innerWidth <= 768) {
    const img = heroImg.querySelector('img');
    heroImg.style.transition = 'transform 0.2s ease';
    if (img) img.style.transition = 'transform 0.2s ease';

    heroImg.addEventListener('touchmove', e => {
      const touch = e.touches[0];
      const rect  = heroImg.getBoundingClientRect();
      const dx    = (touch.clientX - (rect.left + rect.width / 2))  / (rect.width  / 2);
      const dy    = (touch.clientY - (rect.top  + rect.height / 2)) / (rect.height / 2);

      heroImg.style.transform = `perspective(900px) rotateY(${dx * 6}deg) rotateX(${-dy * 4}deg) scale(1.01)`;
      if (img) img.style.transform = `translate(${dx * -4}px, ${dy * -4}px) scale(1.03)`;
    }, { passive: true });

    heroImg.addEventListener('touchend', () => {
      heroImg.style.transform = '';
      if (img) img.style.transform = '';
    });
  }

  // ── SERVICE CARDS 3D TILT (mouse) ─────────────────────────────────
  if (window.innerWidth > 768) {
    document.querySelectorAll('.service-card').forEach(card => {
      const icon = card.querySelector('.sc-icon');

      card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const cx   = rect.left + rect.width  / 2;
        const cy   = rect.top  + rect.height / 2;
        const dx   = (e.clientX - cx) / (rect.width  / 2);
        const dy   = (e.clientY - cy) / (rect.height / 2);

        const rotY =  dx * 8;
        const rotX = -dy * 6;

        card.style.transform = `perspective(700px) rotateY(${rotY}deg) rotateX(${rotX}deg) translateY(-4px)`;

        // ícone flutua levemente para o lado oposto
        if (icon) icon.style.transform = `translate(${dx * -5}px, ${dy * -5}px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(700px) rotateY(0deg) rotateX(0deg) translateY(0)';
        if (icon) icon.style.transform = 'translate(0,0)';
      });
    });
  }

  // ── SERVICE CARDS — FEEDBACK DE TOQUE (celular/tablet) ────────────
  if (window.innerWidth <= 768) {
    document.querySelectorAll('.service-card, .price-card, .portfolio-item').forEach(card => {
      card.style.transition = 'transform 0.15s ease, border-color 0.15s ease';

      card.addEventListener('touchstart', () => {
        card.style.transform = 'scale(0.97)';
      }, { passive: true });

      card.addEventListener('touchend', () => {
        card.style.transform = '';
      }, { passive: true });
    });
  }

  // FORM → WHATSAPP
  const form      = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();

      const nome     = document.getElementById('nome').value.trim();
      const email    = document.getElementById('email').value.trim();
      const servico  = document.getElementById('servico').value || 'Não informado';
      const mensagem = document.getElementById('mensagem').value.trim();

      const texto =
        `Olá! Vim pelo site da Nexa Design Studio. 🎨\n\n` +
        `*Nome:* ${nome}\n` +
        `*E-mail:* ${email}\n` +
        `*Serviço:* ${servico}\n\n` +
        `*Mensagem:*\n${mensagem}`;

      const url = `https://wa.me/556993563596?text=${encodeURIComponent(texto)}`;

      submitBtn.textContent = 'Abrindo WhatsApp...';
      submitBtn.disabled = true;

      setTimeout(() => {
        window.open(url, '_blank');
        submitBtn.textContent = 'Enviar pelo WhatsApp';
        submitBtn.disabled = false;
        form.reset();
      }, 600);
    });
  }

  // IMAGE FALLBACK
  document.querySelectorAll('img').forEach(img => {
    img.addEventListener('error', function () {
      this.style.display = 'none';
      const ph = document.createElement('div');
      ph.style.cssText = 'width:100%;height:100%;background:#0d1a2e;display:flex;align-items:center;justify-content:center;color:#1a2a40;font-size:2rem;';
      ph.textContent = '✦';
      this.parentElement.appendChild(ph);
    });
  });

})();