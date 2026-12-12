/* =========================================================
   Isaac Quesada · Abogado — Script principal
   Sitio por Wozz Software
   ========================================================= */

/* ---------- CONFIGURACIÓN: cambie estos datos ---------- */
var CONFIG = {
  whatsapp: '50600000000',                 // con código de país, sin + ni espacios  ← EDITAR
  correo:   'contacto@isaacquesada.com',   // ← EDITAR
  mensajeWhatsApp: 'Hola Lic. Quesada, quisiera hacer una consulta.'
};

document.documentElement.classList.add('js');
var REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
var MOTION = !REDUCE && !!(window.gsap && window.ScrollTrigger && window.SplitText && window.Lenis);

/* ---------- Enlaces de WhatsApp y correo desde CONFIG ---------- */
document.querySelectorAll('[data-wa]').forEach(function (a) {
  var txt = a.getAttribute('data-wa') || CONFIG.mensajeWhatsApp;
  a.href = 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(txt);
  a.target = '_blank'; a.rel = 'noopener';
});
document.querySelectorAll('[data-mail]').forEach(function (a) {
  a.href = 'mailto:' + CONFIG.correo;
  if (!a.textContent.trim()) a.textContent = CONFIG.correo;
});
document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

/* ---------- Menú móvil ---------- */
(function () {
  var b = document.querySelector('.burger'), m = document.querySelector('.menu');
  if (!b || !m) return;
  b.addEventListener('click', function () {
    var open = m.classList.toggle('open');
    b.setAttribute('aria-expanded', open);
  });
  m.addEventListener('click', function (e) { if (e.target.closest('a')) { m.classList.remove('open'); b.setAttribute('aria-expanded', false); } });
})();

/* ---------- Barra: fondo al bajar, se esconde/aparece ---------- */
var nav = document.querySelector('.nav'), lastY = 0;
function onScroll(y, dir) {
  nav.classList.toggle('solid', y > 30);
  nav.classList.toggle('hide', dir === 1 && y > 300 && !document.querySelector('.menu.open'));
}
if (!MOTION) addEventListener('scroll', function () { var y = scrollY; onScroll(y, y > lastY ? 1 : -1); lastY = y; }, { passive: true });

/* ---------- Formulario → WhatsApp con el mensaje prellenado ---------- */
(function () {
  var f = document.getElementById('form');
  if (!f) return;
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var err = document.getElementById('err');
    if (!f.nombre.value.trim() || !f.mensaje.value.trim()) { err.textContent = 'Por favor indique su nombre y una breve descripción del caso.'; return; }
    err.textContent = '';
    var txt = 'Hola Lic. Quesada, soy ' + f.nombre.value.trim() +
      (f.empresa.value.trim() ? ' (' + f.empresa.value.trim() + ')' : '') +
      '.\nÁrea: ' + f.area.value + '.\n' + f.mensaje.value.trim();
    window.open('https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(txt), '_blank', 'noopener');
  });
})();

/* ---------- Respaldo sin animaciones ---------- */
if (!MOTION) {
  var els = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    els.forEach(function (el) { io.observe(el); });
  } else els.forEach(function (el) { el.classList.add('in'); });
}

/* ---------- Animaciones: GSAP + ScrollTrigger + SplitText + Lenis ---------- */
if (MOTION) {
  document.documentElement.classList.add('gs');
  gsap.registerPlugin(ScrollTrigger, SplitText);

  var lenis = new Lenis({ lerp: .1 });
  window.lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  lenis.on('scroll', function (l) { onScroll(l.scroll, l.direction); });
  gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
  gsap.ticker.lagSmoothing(0);

  // Anclas internas con scroll suave
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href'); if (id.length < 2) return;
      var t = document.querySelector(id);
      if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -70 }); }
    });
  });

  // Títulos: línea por línea, con máscara
  document.fonts.ready.then(function () {
    document.querySelectorAll('.split').forEach(function (el) {
      var s = new SplitText(el, { type: 'lines,words', linesClass: 'ln' });
      gsap.set(s.lines, { overflow: 'hidden', paddingBottom: '.1em', marginBottom: '-.1em' });
      var top = el.closest('.hero,.page-hero');
      gsap.from(s.words, {
        yPercent: 115, duration: 1.15, ease: 'expo.out', stagger: .035,
        delay: top ? .15 : 0,
        scrollTrigger: top ? null : { trigger: el, start: 'top 86%' }
      });
    });
    ScrollTrigger.refresh();
  });

  // Elementos que aparecen
  gsap.utils.toArray('.rv').forEach(function (el) {
    var top = !!el.closest('.hero,.page-hero');
    var i = parseFloat(getComputedStyle(el).getPropertyValue('--i')) || 0;
    gsap.from(el, {
      y: 26, autoAlpha: 0, duration: 1, ease: 'power3.out',
      delay: top ? .55 + i * .12 : i * .08,
      scrollTrigger: top ? null : { trigger: el, start: 'top 90%' }
    });
  });

  // Tarjetas de áreas: entrada escalonada
  if (document.querySelector('.areas')) {
    gsap.from('.area', { y: 60, autoAlpha: 0, duration: 1.1, ease: 'power3.out', stagger: .12,
      scrollTrigger: { trigger: '.areas', start: 'top 82%' } });
  }

  // Retrato con leve parallax
  if (document.querySelector('.portrait')) {
    gsap.fromTo('.portrait', { yPercent: 6 }, { yPercent: -6, ease: 'none',
      scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });
  }

  // Progreso del hero → la balanza 3D se equilibra al bajar
  if (document.querySelector('.scale')) {
    window.__scaleP = 0;
    ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom 30%', scrub: true,
      onUpdate: function (s) { window.__scaleP = s.progress; window.__scaleDraw && window.__scaleDraw(); } });
  }
}

/* =========================================================
   COMPONENTES (idea tomada de Essenza Perfumería)
   ========================================================= */

/* ---------- Contadores animados ---------- */
(function () {
  var els = document.querySelectorAll('[data-contar]');
  if (!els.length || REDUCE || !('IntersectionObserver' in window)) return;
  els.forEach(function (el) { el.textContent = '0'; });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      var el = e.target, meta = +el.dataset.contar, t0 = performance.now();
      (function paso(now) {
        var t = Math.min((now - t0) / 1800, 1);
        el.textContent = Math.round(meta * (1 - Math.pow(1 - t, 3)));
        if (t < 1) requestAnimationFrame(paso);
      })(t0);
    });
  }, { threshold: .3 });
  els.forEach(function (el) { io.observe(el); });
})();

/* ---------- Filtros de preguntas frecuentes ---------- */
(function () {
  var botones = document.querySelectorAll('.filters [data-filtro]');
  botones.forEach(function (b) {
    b.addEventListener('click', function () {
      botones.forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      var f = b.dataset.filtro;
      document.querySelectorAll('.faq details').forEach(function (d) {
        var ver = f === 'todas' || d.dataset.area === f;
        d.hidden = !ver;
        if (ver && window.gsap && MOTION) gsap.fromTo(d, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .45, ease: 'power2.out' });
      });
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    });
  });
})();

/* ---------- Modal de servicio: se llena con los datos del botón ---------- */
(function () {
  var dlg = document.getElementById('modalServicio');
  if (!dlg || typeof dlg.showModal !== 'function') return;
  function cerrar() { dlg.close(); }
  dlg.addEventListener('close', function () {
    document.documentElement.classList.remove('modal-open');
    window.lenis && window.lenis.start();
  });
  dlg.querySelector('[data-cerrar]').addEventListener('click', cerrar);
  dlg.addEventListener('click', function (e) { if (e.target === dlg) cerrar(); });   // clic fuera
  document.querySelectorAll('[data-servicio]').forEach(function (b) {
    b.addEventListener('click', function () {
      var d = b.dataset;
      dlg.querySelector('#mArea').textContent = d.area;
      dlg.querySelector('#mTitulo').textContent = d.servicio;
      dlg.querySelector('#mDesc').textContent = d.desc;
      var ul = dlg.querySelector('#mIncluye'); ul.innerHTML = '';
      d.incluye.split('|').forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
      var txt = 'Hola Lic. Quesada, quisiera información sobre: ' + d.servicio + ' (' + d.area + ').';
      dlg.querySelector('#mWhats').href = 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(txt);
      window.lenis && window.lenis.stop();
      document.documentElement.classList.add('modal-open');
      dlg.showModal();
    });
  });
})();

/* ---------- Volver arriba con anillo de progreso ---------- */
(function () {
  var b = document.querySelector('.top');
  if (!b) return;
  var c = b.querySelector('.ring circle'), L = 2 * Math.PI * 22;
  function update() {
    var max = document.documentElement.scrollHeight - innerHeight;
    var p = max > 0 ? scrollY / max : 0;
    c.style.strokeDashoffset = L * (1 - p);
    b.classList.toggle('visible', scrollY > 500);
  }
  addEventListener('scroll', update, { passive: true }); update();
  b.addEventListener('click', function () {
    if (window.lenis) window.lenis.scrollTo(0, { duration: 1.4 });
    else scrollTo({ top: 0, behavior: REDUCE ? 'auto' : 'smooth' });
  });
})();

/* ---------- Imágenes: revelado con cortina y parallax ---------- */
if (MOTION) {
  // Tarjetas de áreas: la foto se descubre de abajo hacia arriba y se asienta
  gsap.utils.toArray('.area__img').forEach(function (box, i) {
    var img = box.querySelector('img');
    if (!img) return;
    var tl = gsap.timeline({ scrollTrigger: { trigger: box, start: 'top 85%' }, delay: i * .12 });
    tl.fromTo(img, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'expo.inOut' })
      .fromTo(img, { scale: 1.35 }, { scale: 1, duration: 1.6, ease: 'expo.out', clearProps: 'transform' }, '<.15');
  });

  // Retrato: cortina lateral
  var pr = document.querySelector('.portrait');
  if (pr) gsap.fromTo(pr, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut',
    scrollTrigger: { trigger: pr, start: 'top 80%' } });

  // Portadas: la foto baja más lento que el contenido (parallax)
  var media = document.querySelector('.page-hero__media');
  if (media) gsap.to(media, { yPercent: 14, ease: 'none',
    scrollTrigger: { trigger: '.page-hero', start: 'top top', end: 'bottom top', scrub: true } });
}

/* =========================================================
   PORTADA CINEMATOGRÁFICA: intro, tres palabras y linterna
   ========================================================= */
(function () {
  var hero = document.querySelector('.hero--cine');
  var root = document.documentElement;
  if (!hero) return;
  if (!MOTION) { root.classList.remove('con-intro'); return; }

  // Barra dorada: se dibuja de arriba hacia abajo
  var style = document.createElement('style');
  style.textContent = '.hero__words::before{transform:scaleY(var(--bar,1))}';
  document.head.appendChild(style);
  function barra(d) { gsap.fromTo('.hero__words', { '--bar': 0 }, { '--bar': 1, duration: 1.2, ease: 'expo.inOut', delay: d || 0 }); }

  // 2) Intro con el monograma (solo la primera visita de la sesión)
  if (root.classList.contains('con-intro')) {
    lenis.stop();
    gsap.set('.hero__words .w, .hero__in, .hero__eyebrow, .hero__scroll', { autoAlpha: 0 });
    var it = gsap.timeline({ onComplete: function () {
      root.classList.remove('con-intro');
      try { sessionStorage.setItem('iq-intro', '1'); } catch (e) {}
      lenis.start();
    } });
    it.to('.intro__mark circle', { strokeDashoffset: 0, duration: .8, ease: 'power2.inOut' })
      .to('.intro__mark text', { strokeDashoffset: 0, duration: .7, ease: 'power2.inOut' }, '-=.45')
      .to('.intro__mark text', { fill: getComputedStyle(root).getPropertyValue('--gold-2'), duration: .3 }, '-=.1')
      .to('.intro__line', { scaleX: 1, duration: .45, ease: 'expo.out' }, '-=.15')
      .to('.intro__mark', { autoAlpha: 0, y: -10, duration: .35 }, '+=.15')
      .to('.intro__half--top', { yPercent: -100, duration: .9, ease: 'expo.inOut' }, '-=.05')
      .to('.intro__half--bottom', { yPercent: 100, duration: .9, ease: 'expo.inOut' }, '<')
      .add(function () { gsap.set('.hero__words .w, .hero__in, .hero__eyebrow, .hero__scroll', { clearProps: 'opacity,visibility' }); arranque(); }, '-=.55');
  } else {
    arranque();
  }

  function arranque() {
    barra(.1);
    var tl = gsap.timeline();
    tl.from('.hero__media', { scale: 1.15, duration: 2.2, ease: 'expo.out' }, 0)
      .from('.hero__eyebrow', { y: 16, autoAlpha: 0, duration: .8, ease: 'power3.out' }, .15)
      .from('.hero__words .w', { autoAlpha: 0, y: 40, letterSpacing: '-.14em', filter: 'blur(10px)', duration: 1.3, ease: 'expo.out', stagger: .22, clearProps: 'filter,letterSpacing' }, .25)
      .from('.hero__in', { y: 22, autoAlpha: 0, duration: .9, ease: 'power3.out', stagger: .12 }, 1)
      .from('.hero__scroll', { autoAlpha: 0, duration: .6 }, 1.5);
  }

  // 3) Linterna: la luz sigue al cursor (en celular se mueve sola)
  var spot = hero.querySelector('.hero__spot'), pos = { x: 72, y: 42 };
  function pinta() { spot.style.setProperty('--x', pos.x + '%'); spot.style.setProperty('--y', pos.y + '%'); }
  if (matchMedia('(pointer: fine)').matches) {
    var qx = gsap.quickTo(pos, 'x', { duration: .9, ease: 'power3.out', onUpdate: pinta });
    var qy = gsap.quickTo(pos, 'y', { duration: .9, ease: 'power3.out', onUpdate: pinta });
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      qx((e.clientX - r.left) / r.width * 100); qy((e.clientY - r.top) / r.height * 100);
    });
    hero.addEventListener('pointerleave', function () { qx(72); qy(42); });
  } else {
    var paseo = gsap.timeline({ repeat: -1, yoyo: true, onUpdate: pinta, defaults: { ease: 'sine.inOut', duration: 3.5 } });
    paseo.to(pos, { x: 40, y: 30 }).to(pos, { x: 75, y: 22 }).to(pos, { x: 60, y: 55 });
    ScrollTrigger.create({ trigger: hero, start: 'top top', end: 'bottom top', onToggle: function (s) { s.isActive ? paseo.play() : paseo.pause(); } });
  }

  // 4) Al bajar: el texto sube y se desvanece, la foto se acerca
  gsap.to('.hero__content', { y: -90, autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom 35%', scrub: true } });
  gsap.to('.hero__media picture', { scale: 1.12, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
})();

/* ---------- Retrato: en pantallas táctiles el efecto se activa al aparecer ---------- */
(function () {
  var pr = document.querySelector('.portrait');
  if (!pr || matchMedia('(hover: hover)').matches || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (es) {
    es.forEach(function (e) { pr.classList.toggle('activo', e.intersectionRatio > .55); });
  }, { threshold: [0, .55, 1] }).observe(pr);
})();
