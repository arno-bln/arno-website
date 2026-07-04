/* ══════════════════════════════════════════════
   GRAIN — animated SVG grain filter
   ══════════════════════════════════════════════ */

const turbEl = document.querySelector('#grain-filter feTurbulence');
if (turbEl) {
  let seed = 0;
  setInterval(() => turbEl.setAttribute('seed', (++seed % 100).toString()), 110);
}
