/* ══════════════════════════════════════════════
   UI — nav, scroll, reveals, accordion,
   parallax, spotlights, magnetic buttons,
   scramble, ripple, counters, hero parallax
   ══════════════════════════════════════════════ */

const progress  = document.getElementById('progress');
const navEl     = document.querySelector('nav');
const heroImg   = document.getElementById('heroImg');
const secTitles = [...document.querySelectorAll('.sec-title')];

/* ── Unified RAF loop (parallax + velocity dot) ── */
let velSmoothed = 0;
(function loop() {
  velSmoothed = velSmoothed * 0.82 + (window.rawSpeed || 0) * 0.18;
  window.rawSpeed = (window.rawSpeed || 0) * 0.88;
  const cur = window._cur;
  if (cur && !cur.classList.contains('idle')) {
    const sz = Math.max(4, 8 - velSmoothed * 0.22).toFixed(2);
    document.documentElement.style.setProperty('--cur-size', sz + 'px');
  }
  secTitles.forEach(el => {
    const r = el.getBoundingClientRect();
    const p = (r.top + r.height * 0.5 - window.innerHeight * 0.5) / window.innerHeight;
    el.style.transform = `translateX(${p * 30}px)`;
  });
  requestAnimationFrame(loop);
})();

/* ── Active nav indicator ── */
const navAnchors  = [...document.querySelectorAll('.nav-links a[data-nav]')];
const navSections = ['about','projects','impact','radar','contact'].map(id => document.getElementById(id)).filter(Boolean);
function updateActiveNav() {
  const sy  = window.scrollY;
  const max = document.body.scrollHeight - window.innerHeight;
  const mid = sy + window.innerHeight * 0.45;
  let activeId = null;
  navSections.forEach(el => { if (el.offsetTop <= mid) activeId = el.id; });
  if (sy >= max - 80) activeId = navSections[navSections.length - 1].id;
  navAnchors.forEach(a => a.classList.toggle('active', a.dataset.nav === activeId));
}
window.addEventListener('scroll', updateActiveNav, { passive: true });
updateActiveNav();

/* ── Coffee progress ── */
const cpFill   = document.querySelector('.cp-fill');
const cpStages = [...document.querySelectorAll('.cp-stage')];
function updateCoffee(pct) {
  cpFill.style.height = (pct * 100) + '%';
  const n = cpStages.length;
  const active = Math.min(n - 1, Math.round(pct * (n - 1)));
  cpStages.forEach((s, i) => {
    s.classList.toggle('active', i === active);
    s.classList.toggle('done',   i < active);
  });
}
updateCoffee(0);

/* ── Scroll: progress bar ── */
let rafPending = false;
window.addEventListener('scroll', () => {
  if (rafPending) return; rafPending = true;
  requestAnimationFrame(() => {
    const sy  = window.scrollY;
    const max = document.body.scrollHeight - window.innerHeight;
    const pct = sy / Math.max(1, max);
    progress.style.transform = `scaleX(${pct})`;
    updateCoffee(pct);
    rafPending = false;
  });
}, { passive: true });

/* ── Hero photo parallax ── */
if (heroImg) {
  document.addEventListener('mousemove', e => {
    const px = (e.clientX / window.innerWidth  - 0.5) * 10;
    const py = (e.clientY / window.innerHeight - 0.5) * 7;
    heroImg.style.transform = `scale(1.06) translate(${px}px,${py}px)`;
  });
}

/* ── Scroll reveals + stack tag stagger ── */
document.querySelectorAll('.stag').forEach(tag => {
  tag.style.opacity    = '0';
  tag.style.transform  = 'translateY(8px)';
  tag.style.transition = 'opacity .4s var(--ease), transform .4s var(--ease),' +
                         'border-color .25s var(--ease), color .25s var(--ease), background .25s var(--ease)';
});
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  const tags = [...e.target.querySelectorAll('.stag')];
  tags.forEach((tag, i) => setTimeout(() => {
    tag.style.opacity   = '1';
    tag.style.transform = 'none';
  }, 200 + i * 55));
  io.unobserve(e.target);
}), { threshold: 0.07 });
document.querySelectorAll('.rv').forEach(el => io.observe(el));

/* ── Stat counters ── */
const co = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target, target = +el.dataset.count;
  const span = el.querySelector('.n');
  const t0 = performance.now(), dur = 1200;
  (function tick(now) {
    const p = Math.min((now - t0) / dur, 1);
    span.textContent = Math.round((1 - Math.pow(1 - p, 3)) * target);
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
  co.unobserve(el);
}), { threshold: 0.5 });
document.querySelectorAll('.stat-num[data-count]').forEach(el => co.observe(el));

/* ── Accordion project rows ── */
document.querySelectorAll('.proj-row').forEach(row => {
  row.querySelector('.proj-head').addEventListener('click', () => {
    const isOpen = row.classList.contains('open');
    document.querySelectorAll('.proj-row').forEach(r => {
      r.classList.remove('open');
      r.querySelector('.proj-body').style.height = '0';
    });
    if (!isOpen) {
      row.classList.add('open');
      const inner = row.querySelector('.proj-body-in');
      row.querySelector('.proj-body').style.height = inner.scrollHeight + 'px';
    }
  });
});

/* ── Magnetic buttons ── */
document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('mousemove', e => {
    const r  = btn.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width  / 2);
    const dy = e.clientY - (r.top  + r.height / 2);
    const tx = Math.max(-10, Math.min(10, dx * 0.38));
    const ty = Math.max(-8,  Math.min(8,  dy * 0.38));
    btn.style.transition = 'transform .06s linear, background .25s var(--ease), box-shadow .25s var(--ease)';
    btn.style.transform  = `translate(${tx}px, ${ty}px)`;
  });
  btn.addEventListener('mouseleave', () => {
    btn.style.transition = 'transform .6s var(--ease), background .25s var(--ease), box-shadow .25s var(--ease)';
    btn.style.transform  = '';
    setTimeout(() => { btn.style.transition = ''; }, 650);
  });
});

/* ── Text scramble on project name hover ── */
const SC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_.$#@!?';
class Scramble {
  constructor(el) { this.el = el; this.orig = el.textContent; this.raf = null; }
  run() {
    cancelAnimationFrame(this.raf);
    const orig = this.orig, len = orig.length;
    let frame = 0; const total = 50;
    const tick = () => {
      this.el.textContent = [...orig].map((ch, i) => {
        if (ch === ' ') return ' ';
        if (frame / total > i / len + 0.08) return ch;
        return SC[Math.floor(Math.random() * SC.length)];
      }).join('');
      frame++;
      if (frame < total + 4) this.raf = requestAnimationFrame(tick);
      else this.el.textContent = orig;
    };
    tick();
  }
}
document.querySelectorAll('.proj-name').forEach(el => {
  const sc = new Scramble(el);
  const head = el.closest('.proj-row').querySelector('.proj-head');
  head.addEventListener('mouseenter', () => sc.run());
});

/* ── Button click ripple ── */
document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('pointerdown', e => {
    const r   = btn.getBoundingClientRect();
    const dot = document.createElement('span');
    dot.className  = 'btn-ripple';
    dot.style.left = (e.clientX - r.left) + 'px';
    dot.style.top  = (e.clientY - r.top)  + 'px';
    btn.appendChild(dot);
    setTimeout(() => dot.remove(), 750);
  });
});

/* ── Cursor labels ── */
[
  ['.proj-row', 'OPEN'],
  ['.c-link',   'VISIT'],
].forEach(([sel, txt]) => {
  document.querySelectorAll(sel).forEach(el => {
    el.addEventListener('mouseenter', () => {
      window._curLabel.textContent = txt;
      window._curLabel.classList.add('vis');
    });
    el.addEventListener('mouseleave', () => window._curLabel.classList.remove('vis'));
  });
});

/* ── Element spotlight ── */
[...document.querySelectorAll('.proj-row, .stat, .c-link')].forEach(el => {
  el.addEventListener('mousemove', e => {
    const r  = el.getBoundingClientRect();
    const lx = (e.clientX - r.left) / r.width;
    const ly = (e.clientY - r.top)  / r.height;
    const bx = (lx - 0.5) * 60;
    const by = (ly - 0.5) * 36;
    el.style.transition = 'background .35s var(--ease)';
    el.style.boxShadow  =
      `inset ${bx}px ${by}px 90px rgba(155,115,255,0.1),` +
      `inset ${-bx * 0.35}px ${-by * 0.35}px 45px rgba(0,0,0,0.08)`;
  });
  el.addEventListener('mouseleave', () => {
    el.style.transition = 'background .35s var(--ease), box-shadow .5s var(--ease)';
    el.style.boxShadow  = '';
    setTimeout(() => { el.style.transition = ''; }, 550);
  });
});
