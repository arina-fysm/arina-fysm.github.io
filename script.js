(function () {
  var root = document.documentElement;
  var body = document.body;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- флажки ---------- */
  var COLORS = ['#ff8fc4', '#7cc6ff', '#ffd84d', '#ff7b3a', '#b9a2ff', '#8ff0d2'];
  var NS = 'http://www.w3.org/2000/svg';
  var garland = document.querySelector('[data-garland]');

  function buildGarland() {
    if (!garland) return;
    var W = garland.clientWidth;
    var phone = W < 700;
    var top = document.querySelector('[data-top]');
    var y0 = top ? top.offsetTop + top.offsetHeight + (phone ? 4 : 8) : (phone ? 40 : 46);   // натянута ниже шапки
    var sag = phone ? 28 : 52;         // провис в середине
    var step = phone ? 34 : 56;
    var fw = phone ? 22 : 30, fh = phone ? 28 : 38;
    var H = y0 + sag + fh + 10;
    garland.style.height = H + 'px';

    var y = function (x) { var t = 2 * x / W - 1; return y0 + sag * (1 - t * t); };
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);

    var d = 'M0 ' + y(0).toFixed(1);
    for (var x = 10; x <= W; x += 10) d += ' L' + x + ' ' + y(x).toFixed(1);
    var path = document.createElementNS(NS, 'path');
    path.setAttribute('d', d);
    svg.appendChild(path);

    var n = Math.floor((W - step) / step);
    var start = (W - (n - 1) * step) / 2;
    for (var i = 0; i < n; i++) {
      var fx = start + i * step;
      var t = 2 * fx / W - 1;
      var slope = -2 * sag * t * (2 / W);
      var ang = Math.atan(slope) * 180 / Math.PI;
      var outer = document.createElementNS(NS, 'g');
      outer.setAttribute('transform', 'translate(' + fx.toFixed(1) + ' ' + y(fx).toFixed(1) + ') rotate(' + ang.toFixed(1) + ')');
      var g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'flag');
      g.style.setProperty('--sd', (-(i * 0.37) % 3.4).toFixed(2) + 's');
      var poly = document.createElementNS(NS, 'polygon');
      poly.setAttribute('points', (-fw / 2) + ',0 ' + (fw / 2) + ',0 0,' + fh);
      poly.setAttribute('fill', COLORS[i % COLORS.length]);
      poly.style.setProperty('--fd', (0.04 * i).toFixed(2) + 's');
      g.appendChild(poly);
      outer.appendChild(g);
      svg.appendChild(outer);
    }
    garland.innerHTML = '';
    garland.appendChild(svg);
  }
  buildGarland();
  var rt;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(buildGarland, 120); });

  /* ---------- появление ---------- */
  function go() {
    if (body.classList.contains('is-in')) return;
    body.classList.add('is-in');
    setTimeout(function () { body.classList.add('is-settled'); }, 2600);
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { requestAnimationFrame(go); });
  setTimeout(go, 1200);

  /* ---------- звёзды тянутся за курсором ---------- */
  var sparks = [].slice.call(document.querySelectorAll('.spark[data-p]'));
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    window.addEventListener('pointermove', function (e) {
      var dx = e.clientX / window.innerWidth - 0.5;
      var dy = e.clientY / window.innerHeight - 0.5;
      sparks.forEach(function (s) {
        var p = parseFloat(s.dataset.p);
        s.style.setProperty('--px', (dx * p * 28).toFixed(1) + 'px');
        s.style.setProperty('--py', (dy * p * 22).toFixed(1) + 'px');
      });
    }, { passive: true });
  }

  /* ---------- отсчёт до конца набора на ретрит (конец 15.12 по Таиланду) ---------- */
  var END = new Date('2026-12-16T00:00:00+07:00');
  function plural(n, one, few, many) {
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  }
  function tick() {
    var left = END - new Date();
    var text;
    if (left <= 0) text = 'набор закрыт';
    else {
      var days = Math.ceil(left / 86400000);
      if (left >= 86400000) text = 'ещё ' + days + ' ' + plural(days, 'день', 'дня', 'дней');
      else {
        var h = Math.max(1, Math.ceil(left / 3600000));
        text = 'ещё ' + h + ' ' + plural(h, 'час', 'часа', 'часов');
      }
    }
    document.querySelectorAll('[data-countdown]').forEach(function (el) { el.textContent = text; });
  }
  tick();
  setInterval(tick, 30000);

  /* ---------- большой отсчёт в разделе ретрита ---------- */
  function tickBoxes() {
    var left = Math.max(0, END - new Date());
    var d = Math.floor(left / 86400000), h = Math.floor(left % 86400000 / 3600000), m = Math.floor(left % 3600000 / 60000);
    var set = function (k, v, one, few, many) {
      var b = document.querySelector('[data-cd="' + k + '"]'), l = document.querySelector('[data-cd-l="' + k + '"]');
      if (b) b.textContent = v;
      if (l) l.textContent = plural(v, one, few, many);
    };
    set('d', d, 'день', 'дня', 'дней');
    set('h', h, 'час', 'часа', 'часов');
    set('m', m, 'минута', 'минуты', 'минут');
    var lab = document.querySelector('.cd__label');
    if (lab && left <= 0) lab.textContent = 'набор закрыт';
  }
  tickBoxes();
  setInterval(tickBoxes, 20000);

  /* ---------- появление разделов при прокрутке ---------- */
  var rvs = [].slice.call(document.querySelectorAll('.rv'));
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        var sib = [].slice.call(el.parentNode.children).filter(function (x) { return x.classList.contains('rv'); });
        var idx = Math.max(0, sib.indexOf(el));
        el.style.transitionDelay = Math.min(idx, 6) * 0.08 + 's';
        el.classList.add('on');
        setTimeout(function () { el.style.transitionDelay = ''; }, 1400);
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rvs.forEach(function (el) { io.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add('on'); });
  }

  /* ---------- кейсы: листание ---------- */
  var rail = document.getElementById('rail'), count = document.getElementById('count');
  if (rail) {
    var cards = rail.querySelectorAll('.case');
    var stepW = function () { return cards[0].getBoundingClientRect().width + parseFloat(getComputedStyle(rail).columnGap || 22); };
    var upd = function () {
      var i = Math.round(rail.scrollLeft / stepW()) + 1;
      if (rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4) i = cards.length;
      count.textContent = Math.min(i, cards.length) + ' / ' + cards.length;
    };
    var st; rail.addEventListener('scroll', function () { upd(); clearTimeout(st); st = setTimeout(upd, 120); }, { passive: true });
    document.querySelectorAll('[data-rail]').forEach(function (b) {
      b.addEventListener('click', function () { rail.scrollBy({ left: stepW() * parseInt(b.dataset.rail, 10), behavior: reduce ? 'auto' : 'smooth' }); });
    });
    rail.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        rail.scrollBy({ left: stepW() * (e.key === 'ArrowRight' ? 1 : -1), behavior: 'smooth' });
      }
    });
    upd();
  }

  /* ---------- видео играют только на экране ---------- */
  var vids = [].slice.call(document.querySelectorAll('video'));
  if ('IntersectionObserver' in window) {
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && !reduce) { var p = e.target.play(); if (p && p.catch) p.catch(function () {}); }
        else e.target.pause();
      });
    }, { threshold: 0.2 });
    vids.forEach(function (v) { if (reduce) v.removeAttribute('autoplay'); vio.observe(v); });
  }

  /* ---------- закреплённая шапка и меню ---------- */
  var bar = document.querySelector('[data-bar]');
  var fin = document.getElementById('start');
  function onScroll() {
    var started = window.scrollY > 120;
    var atEnd = fin && fin.getBoundingClientRect().top < window.innerHeight * 0.45;
    bar.classList.toggle('is-shown', started && !atEnd);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  var menu = document.querySelector('[data-menu]');
  var mbtns = document.querySelectorAll('[data-menu-btn]');
  function setMenu(open) {
    menu.hidden = !open;
    body.classList.toggle('menu-open', open);
    mbtns.forEach(function (b) {
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      b.querySelector('.menu-btn__label').textContent = open ? 'Закрыть' : 'Меню';
    });
  }
  mbtns.forEach(function (b) { b.addEventListener('click', function () { setMenu(menu.hidden); }); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });
})();
