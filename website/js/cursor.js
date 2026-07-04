/* ══════════════════════════════════════════════
   CURSOR — intro animation, mouse tracking,
   idle/wink/tongue/rainbow/sleep/bubble states
   ══════════════════════════════════════════════ */

/* ── Shared mouse state (read by ui.js via window) ── */
window._introDone = false;
window._mx = 0;
window._my = 0;

const cur       = document.getElementById('cur');
const curLabel  = document.getElementById('cur-label');
const curRainbow= document.getElementById('cur-rainbow');
const curBubble = document.getElementById('cur-bubble');

/* expose for ui.js */
window._cur       = cur;
window._curLabel  = curLabel;
window._curRainbow= curRainbow;
window._curBubble = curBubble;

/* ── Intro: dot pinned for 5s, then flies to cursor ── */
(function(){
  const bubble = document.getElementById('cur-bubble');
  if (!cur) return;

  document.documentElement.style.cursor = 'auto';

  const SIZE = 52;
  const PX = window.innerWidth  - 160;
  const PY = 160;
  const dotCX = PX;
  const dotCY = PY;

  cur.classList.add('idle', 'intro-pin');
  cur.style.left    = dotCX + 'px';
  cur.style.top     = dotCY + 'px';
  cur.style.opacity = '1';

  if (bubble) {
    bubble.textContent = "Hi, I\u2019m Arno\u2019s agent \u2014 I\u2019ll guide you.";
    bubble.style.left      = dotCX + 'px';
    bubble.style.top       = (dotCY - SIZE/2) + 'px';
    bubble.style.transform = 'translate(-50%, calc(-100% - 12px)) scale(1)';
    bubble.style.opacity   = '1';
    bubble.style.transition = 'none';
    bubble.classList.add('vis');
  }

  setTimeout(function(){
    window._introDone = true;
    document.documentElement.style.cursor = '';

    if (bubble) {
      bubble.classList.remove('vis');
      bubble.style.cssText = '';
    }

    cur.classList.remove('intro-pin', 'idle');
    cur.style.transition =
      'left 0.6s cubic-bezier(0.7,0,0.3,1), top 0.6s cubic-bezier(0.7,0,0.3,1)';
    requestAnimationFrame(function(){
      cur.style.left = window._mx + 'px';
      cur.style.top  = window._my + 'px';
      setTimeout(function(){
        cur.style.transition = '';
        cur.style.left    = '';
        cur.style.top     = '';
        cur.style.opacity = '';
      }, 620);
    });
  }, 5000);
})();

/* ── Mouse tracking ── */
let lx_ = 0, ly_ = 0, lt_ = 0;
window.rawSpeed = 0;
document.addEventListener('mousemove', e => {
  const now = performance.now();
  const dt  = Math.max(1, now - lt_);
  const dx  = e.clientX - lx_, dy = e.clientY - ly_;
  window.rawSpeed = Math.sqrt(dx*dx + dy*dy) / dt * 16;
  lx_ = e.clientX; ly_ = e.clientY; lt_ = now;
  window._mx = e.clientX; window._my = e.clientY;
  if (!window._introDone) return;
  cur.style.left        = window._mx + 'px'; cur.style.top        = window._my + 'px';
  curLabel.style.left   = window._mx + 'px'; curLabel.style.top   = window._my + 'px';
  curRainbow.style.left = window._mx + 'px'; curRainbow.style.top = window._my + 'px';
  curBubble.style.left = window._mx + 'px'; curBubble.style.top = Math.max(window._my, 60) + 'px';
});

/* ── Click pulse ── */
document.addEventListener('pointerdown', () => {
  resetIdle();
  cur.classList.remove('clicked');
  void cur.offsetWidth;
  cur.classList.add('clicked');
  setTimeout(() => cur.classList.remove('clicked'), 450);
});

/* ── Idle smiley ── */
let idleTimer = null;
function resetIdle() {
  clearTimeout(idleTimer);
  cur.classList.remove('idle');
  idleTimer = setTimeout(() => cur.classList.add('idle'), 500);
}
document.addEventListener('mousemove', resetIdle, { passive: true });
resetIdle();

/* ── Rainbow on breath cycle ── */
let breathCnt = 0, nextRainbow = 3 + Math.floor(Math.random() * 5);
setInterval(() => {
  if (cur.classList.contains('idle') || cur.classList.contains('clicked')) return;
  breathCnt++;
  if (breathCnt >= nextRainbow && !curRainbow.classList.contains('vis')) {
    breathCnt = 0;
    nextRainbow = 3 + Math.floor(Math.random() * 5);
    curRainbow.style.width  = '16px';
    curRainbow.style.height = '16px';
    curRainbow.classList.add('vis');
    setTimeout(() => curRainbow.classList.remove('vis'), 3500);
  }
}, 3800);

/* ── Wink ── */
(function scheduleWink() {
  let first = true;
  (function next() {
    setTimeout(() => {
      if (cur.classList.contains('idle') && !cur.classList.contains('wink')) {
        cur.classList.add('wink');
        setTimeout(() => cur.classList.remove('wink'), 200);
      }
      first = false;
      next();
    }, first ? 4000 : 30000 + Math.random() * 15000);
  })();
})();

/* ── Tongue ── */
(function scheduleTongue() {
  setTimeout(() => {
    const svg = document.querySelector('#cur-face svg');
    if (svg && !svg.__tongueDone) {
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
      el.id = 'cur-tongue';
      el.setAttribute('cx', '13.0');
      el.setAttribute('cy', '14.2');
      el.setAttribute('rx', '2.3');
      el.setAttribute('ry', '2.1');
      el.setAttribute('fill', 'currentColor');
      svg.appendChild(el);
      svg.style.overflow = 'visible';
      svg.__tongueDone = true;
    }
    if (cur.classList.contains('idle') && !cur.classList.contains('tongue')) {
      cur.classList.add('tongue');
      setTimeout(() => cur.classList.remove('tongue'), 800);
    }
    scheduleTongue();
  }, 30000 + Math.random() * 15000);
})();

/* ── Speech bubble messages ── */
const BUBBLE_MSGS = [
  'Did you read my newest Medium post?',
  'Scroll down to brew a coffee.',
  'Checkout my LinkedIn.',
  'Currently available for hire. 👀',
  'I write clean code. Mostly.',
  'Go on, inspect element. I dare you.',
  'Deploy on Friday? Never again.',
  'No frameworks were harmed here.',
  "git commit -m 'it works, don't touch'",
  'Coffee count today: ∞',
  'Berlin-based, world-deployed.',
  'Open to work. Open to coffee.',
  'This was hand-coded. Respect.',
  'Tabs? Spaces? ...Yes.',
];
let lastBIdx = -1, bubbleTout = null, hasBubbleMoved = false;
document.addEventListener('mousemove', () => { hasBubbleMoved = true; }, { once: true });
function pickBubbleMsg() {
  if (Math.random() < 0.28) {
    const h = new Date().getHours(), day = new Date().getDay();
    if (day === 5) return 'Friday. No deploys. Period.';
    if (day === 0 || day === 6) return 'Weekend work. Respect.';
    if (h < 6)  return 'Up past midnight. Bold move.';
    if (h < 9)  return 'Early bird. Coffee first.';
    if (h < 12) return 'Morning. Good time to build.';
    if (h < 14) return 'Lunch scroll. Good taste.';
    if (h < 18) return 'Deep work hours. Quick visit.';
    if (h < 22) return 'Evening. Hope the build passed.';
    return 'Night owl energy. Same.';
  }
  let i; do { i = Math.floor(Math.random() * BUBBLE_MSGS.length); } while (i === lastBIdx);
  lastBIdx = i; return BUBBLE_MSGS[i];
}
function showBubble(override) {
  if (!hasBubbleMoved && !override) return;
  if (curBubble.classList.contains('sticky') && !override) return;
  curBubble.textContent = override || pickBubbleMsg();
  curBubble.classList.add('vis');
  clearTimeout(bubbleTout);
  bubbleTout = setTimeout(() => curBubble.classList.remove('vis'), override ? 4500 : 3500);
}
(function scheduleBubble(delay) {
  const next = delay ?? (55000 + Math.random() * 30000);
  setTimeout(() => { showBubble(); scheduleBubble(); }, next);
})(60000);

/* ── Scroll velocity → surprised face ── */
let _sY = scrollY, _sT = performance.now(), _sOut = null;
document.addEventListener('scroll', () => {
  const now = performance.now();
  const spd = Math.abs(scrollY - _sY) / Math.max(1, now - _sT);
  _sY = scrollY; _sT = now;
  if (spd > 1.8) {
    cur.classList.add('surprised');
    clearTimeout(_sOut);
    _sOut = setTimeout(() => cur.classList.remove('surprised'), 380);
  }
}, { passive: true });

/* ── Sleep after 1 min inactivity ── */
let _sleepT = null;
function _resetSleep() {
  if (cur.classList.contains('sleeping')) {
    cur.classList.remove('sleeping');
    curBubble.classList.remove('sticky');
    clearTimeout(bubbleTout);
    curBubble.classList.remove('vis');
    setTimeout(() => showBubble('Back already?'), 400);
  }
  clearTimeout(_sleepT);
  _sleepT = setTimeout(() => {
    cur.classList.add('sleeping');
    curBubble.textContent = 'zzz...';
    curBubble.classList.add('vis', 'sticky');
    clearTimeout(bubbleTout);
  }, 60000);
}
document.addEventListener('mousemove', _resetSleep, { passive: true });
document.addEventListener('scroll',    _resetSleep, { passive: true });
document.addEventListener('keydown',   _resetSleep);
_resetSleep();
