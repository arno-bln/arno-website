document.addEventListener('DOMContentLoaded', () => {
  updateCopyrightYear();
  initNavScroll();
  initSectionReveal();
  initParallax();
  initStaggerReveal();
  initSmoothScroll();
  initCursor();
});

function updateCopyrightYear() {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

function initNavScroll() {
  const nav = document.querySelector('.glass-nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 80);
  }, { passive: true });
}

function initSectionReveal() {
  const hero = document.getElementById('hero');
  if (hero) hero.classList.add('active');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(({ isIntersecting, target }) => {
      if (isIntersecting) target.classList.add('active');
    });
  }, { threshold: 0.25 });

  document.querySelectorAll('.layer').forEach(section => observer.observe(section));
}

function initParallax() {
  const hero = document.getElementById('hero');
  if (!hero) return;

  const titleEl   = hero.querySelector('.title');
  const taglineEl = hero.querySelector('.tagline');

  document.addEventListener('mousemove', e => {
    const x = (e.clientX / innerWidth  - 0.5) * 2;
    const y = (e.clientY / innerHeight - 0.5) * 2;
    if (titleEl)   titleEl.style.transform   = `translate(${x * 12}px, ${y * 10}px)`;
    if (taglineEl) taglineEl.style.transform = `translate(${x * 6}px, ${y * 5}px)`;
  }, { passive: true });
}

function initStaggerReveal() {
  const SELECTOR = '.timeline-item, .stack-category, .project-card, .social-card';
  const elements = document.querySelectorAll(SELECTOR);

  elements.forEach(el => el.classList.add('stagger-item'));

  const observer = new IntersectionObserver(entries => {
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      const index = Array.from(target.parentElement.children).indexOf(target);
      const delay = Math.min(index * 80, 320);
      setTimeout(() => target.classList.add('visible'), delay);
    });
  }, { threshold: 0.1 });

  elements.forEach(el => observer.observe(el));
}

function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    });
  });
}

function initCursor() {
  if (window.matchMedia('(pointer: coarse)').matches) return;
  const MESSAGES = [
    'Did you read my newest Medium post?',
    'Scroll down to brew a coffee.',
    'Check out my LinkedIn.',
    'AI lead by day, agent builder by night.',
    'I write clean code. Mostly.',
    'Go on, inspect element. I dare you.',
    'Deploy on Friday? Never again.',
    'No LLMs were harmed here.',
    "git commit -m 'it works, don\\'t touch'",
    'Coffee count today: ∞',
    'Stuttgart-based, cloud-deployed.',
    'MCP servers before they were cool.',
    'This was hand-coded. Respect.',
    'Kotlin in prod. TypeScript for agents.',
  ];

  // ── Build DOM ──
  const cur        = document.createElement('div');
  const curRainbow = document.createElement('div');
  const curBubble  = document.createElement('div');

  cur.id = 'cur';
  cur.innerHTML = `<span id="cur-face">
    <svg viewBox="0 0 20 20" width="22" height="22" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="7.5" cy="8" r="1.5" fill="currentColor"/>
      <circle cx="12.5" cy="8" r="1.5" fill="currentColor"/>
      <path d="M6.5 12 Q10 15.5 13.5 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
    </svg>
  </span>`;
  curRainbow.id = 'cur-rainbow';
  curBubble.id  = 'cur-bubble';

  document.body.appendChild(cur);
  document.body.appendChild(curRainbow);
  document.body.appendChild(curBubble);

  // ── State ──
  let mx = window.innerWidth / 2;
  let my = window.innerHeight / 2;
  let hasMoved    = false;
  let rawSpeed    = 0;
  let velSmoothed = 0;
  let lx = mx, ly = my, lt = 0;
  let lastMsgIndex  = -1;
  let bubbleTimeout = null;
  let idleTimer     = null;

  // ── Mouse tracking ──
  document.addEventListener('mousemove', e => {
    const now = performance.now();
    const dt  = Math.max(1, now - lt);
    rawSpeed  = Math.sqrt((e.clientX - lx) ** 2 + (e.clientY - ly) ** 2) / dt * 16;
    lx = e.clientX; ly = e.clientY; lt = now;
    mx = e.clientX; my = e.clientY;

    cur.style.left        = `${mx}px`;
    cur.style.top         = `${my}px`;
    curRainbow.style.left = `${mx}px`;
    curRainbow.style.top  = `${my}px`;
    curBubble.style.left  = `${mx}px`;
    curBubble.style.top   = `${Math.max(my, 60)}px`;

    if (!hasMoved) {
      hasMoved = true;
      scheduleBubble(2000);
    }
  }, { passive: true });

  // ── Click pulse ──
  document.addEventListener('click', () => {
    cur.classList.add('clicked');
    setTimeout(() => cur.classList.remove('clicked'), 450);
  });

  // ── Velocity-driven dot size ──
  (function rafLoop() {
    velSmoothed = velSmoothed * 0.82 + rawSpeed * 0.18;
    rawSpeed   *= 0.88;
    if (!cur.classList.contains('idle')) {
      const sz = Math.max(4, 8 - velSmoothed * 0.22).toFixed(2);
      document.documentElement.style.setProperty('--cur-size', sz + 'px');
    }
    requestAnimationFrame(rafLoop);
  })();

  // ── Idle: emoji face appears after 2.5s of no movement ──
  function resetIdle() {
    clearTimeout(idleTimer);
    cur.classList.remove('idle');
    idleTimer = setTimeout(() => cur.classList.add('idle'), 2500);
  }
  document.addEventListener('mousemove', resetIdle, { passive: true });

  // ── Rainbow ring: appears every 3–7 breath cycles (~11–27s) ──
  let breathCnt   = 0;
  let nextRainbow = 3 + Math.floor(Math.random() * 5);
  setInterval(() => {
    if (cur.classList.contains('idle') || cur.classList.contains('clicked')) return;
    breathCnt++;
    if (breathCnt >= nextRainbow && !curRainbow.classList.contains('vis')) {
      breathCnt   = 0;
      nextRainbow = 3 + Math.floor(Math.random() * 5);
      curRainbow.classList.add('vis');
      setTimeout(() => curRainbow.classList.remove('vis'), 2500);
    }
  }, 3800);

  // ── Wink: every 4–12s while idle ──
  (function scheduleWink() {
    setTimeout(() => {
      if (cur.classList.contains('idle') && !cur.classList.contains('wink')) {
        cur.classList.add('wink');
        setTimeout(() => cur.classList.remove('wink'), 200);
      }
      scheduleWink();
    }, 4000 + Math.random() * 8000);
  })();

  // ── Speech bubble messages ──
  function pickMessage() {
    let index;
    do { index = Math.floor(Math.random() * MESSAGES.length); }
    while (index === lastMsgIndex);
    lastMsgIndex = index;
    return MESSAGES[index];
  }

  function showBubble() {
    if (!hasMoved) return;
    curBubble.textContent = pickMessage();
    curBubble.classList.add('vis');
    clearTimeout(bubbleTimeout);
    bubbleTimeout = setTimeout(() => curBubble.classList.remove('vis'), 3500);
  }

  function scheduleBubble(delay) {
    const next = delay ?? (5000 + Math.random() * 5000);
    setTimeout(() => { showBubble(); scheduleBubble(); }, next);
  }
}
