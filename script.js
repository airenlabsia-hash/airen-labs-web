// ---------- Site header: mobile nav toggle ----------
(() => {
  const toggle = document.getElementById('siteNavToggle');
  const nav = document.getElementById('siteNav');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
})();

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

// ---------- Animated star / neural network background ----------
(() => {
  const canvas = document.getElementById('stars');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const COLORS = ['rgba(250,250,250,', 'rgba(238,61,180,', 'rgba(161,46,219,', 'rgba(134,134,255,'];
  let particles = [];
  let width, height, dpr;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed();
  }

  function seed() {
    const count = Math.round((width * height) / 13000);
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.8 + 0.7,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      phase: Math.random() * Math.PI * 2,
      speed: 0.6 + Math.random() * 0.8,
    }));
  }

  function step(t) {
    ctx.clearRect(0, 0, width, height);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = width;
      if (p.x > width) p.x = 0;
      if (p.y < 0) p.y = height;
      if (p.y > height) p.y = 0;
    }

    const linkDist = 120;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i], b = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < linkDist) {
          ctx.strokeStyle = `rgba(238,61,180,${(1 - dist / linkDist) * 0.12})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    for (const p of particles) {
      const twinkle = 0.5 + 0.5 * Math.sin(t * 0.001 * p.speed + p.phase);
      const alpha = 0.3 + twinkle * 0.6;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color + alpha + ')';
      ctx.shadowColor = p.color + (alpha * 0.9) + ')';
      ctx.shadowBlur = p.r * 5;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    if (!reduceMotion) requestAnimationFrame(step);
  }

  window.addEventListener('resize', resize);
  requestAnimationFrame(() => {
    resize();
    if (reduceMotion) {
      step(0);
    } else {
      requestAnimationFrame(step);
    }
  });
})();

// ---------- Rotating word effect (letter-by-letter stagger) ----------
(() => {
  document.querySelectorAll('.rotate-word').forEach((el) => {
    const texts = (el.dataset.rotateTexts || '').split('|').filter(Boolean);
    if (texts.length < 2) return;

    const interval = parseInt(el.dataset.rotateInterval, 10) || 2600;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stagger = 25;
    const exitDuration = 320;
    let index = 0;

    function buildChars(text) {
      const frag = document.createDocumentFragment();
      Array.from(text).forEach((ch) => {
        const slot = document.createElement('span');
        slot.className = 'rotate-word__slot';
        const inner = document.createElement('span');
        inner.className = 'rotate-word__char';
        inner.textContent = ch === ' ' ? '\u00A0' : ch;
        slot.appendChild(inner);
        frag.appendChild(slot);
      });
      return frag;
    }

    function render(text) {
      el.innerHTML = '';
      el.appendChild(buildChars(text));
    }

    function measureWidth(text) {
      const clone = el.cloneNode(false);
      clone.removeAttribute('id');
      clone.style.position = 'absolute';
      clone.style.visibility = 'hidden';
      clone.style.width = 'auto';
      clone.style.top = '-9999px';
      clone.style.left = '-9999px';
      clone.appendChild(buildChars(text));
      document.body.appendChild(clone);
      const width = clone.getBoundingClientRect().width;
      document.body.removeChild(clone);
      return width;
    }

    function init() {
      render(texts[0]);
    }

    // Wait for the web font to finish loading before the first render, so
    // character widths (and later width transitions) are measured against
    // the real typeface instead of a narrower fallback font.
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(init);
    } else {
      init();
    }

    function rotate() {
      index = (index + 1) % texts.length;
      const nextText = texts[index];

      if (reduceMotion) {
        render(nextText);
        return;
      }

      el.style.width = el.getBoundingClientRect().width + 'px';

      const outgoing = Array.from(el.children);
      outgoing.forEach((slot, i) => {
        const inner = slot.firstChild;
        inner.style.transitionDelay = (i * stagger) + 'ms';
        inner.classList.add('is-leaving');
      });

      const targetWidth = measureWidth(nextText);
      requestAnimationFrame(() => {
        el.style.width = targetWidth + 'px';
      });

      window.setTimeout(() => {
        render(nextText);
        el.style.width = '';
        const incoming = Array.from(el.children);
        incoming.forEach((slot, i) => {
          const inner = slot.firstChild;
          inner.classList.add('is-entering');
          inner.style.transitionDelay = (i * stagger) + 'ms';
          void inner.offsetWidth;
          inner.classList.remove('is-entering');
        });
      }, exitDuration);
    }

    setInterval(rotate, interval);
  });
})();
