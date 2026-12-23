/* SpiritPay, versão J ("Neon + Inter"): interações */
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  // CONFIRMAR: número oficial do WhatsApp comercial (só dígitos, com 55 e DDD)
  var WHATSAPP = '5500000000000';
  document.querySelectorAll('[data-wa]').forEach(function (a) {
    a.href = a.href.replace(/wa\.me\/\d+/, 'wa.me/' + WHATSAPP);
  });

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Rolagem suave */
  var lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
    var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (id.length < 2) return;
        var el = document.querySelector(id);
        if (!el) return;
        e.preventDefault();
        lenis.scrollTo(el, { offset: -88, duration: 1.1 });
      });
    });
  }

  /* Topo preso (como o Neon): se o topo for mais alto que a tela, ele rola até o fim e só então fica parado */
  var nav = document.getElementById('nav');
  var dock = document.getElementById('dock');
  var hero = document.getElementById('topo');
  var foot = document.querySelector('.ft');
  var fitHero = function () {
    hero.style.setProperty('--hero-top', Math.min(0, window.innerHeight - hero.offsetHeight) + 'px');
  };
  fitHero();
  window.addEventListener('resize', fitHero);

  /* Barra fixa de vidro: entra ao abrir a página, escurece sobre fundos escuros e sai perto do rodapé */
  var darks = document.querySelectorAll('[data-tom="escuro"]');
  var onScroll = function () {
    var y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 40);
    var nearFoot = foot.getBoundingClientRect().top < window.innerHeight - 40;
    dock.classList.toggle('is-off', nearFoot);
    dock.querySelector('a').tabIndex = nearFoot ? -1 : 0;
    var probe = window.innerHeight - 56, dark = false;
    darks.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < probe && r.bottom > probe) dark = true; });
    dock.classList.toggle('is-dark', dark);
    /* cabeçalho: logo branco sobre fundo azul, azul sobre fundo claro */
    var topo = false;
    darks.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < 44 && r.bottom > 44) topo = true; });
    nav.classList.toggle('is-dark', topo);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Menu do celular */
  var burger = document.querySelector('.nav__burger');
  var menu = document.getElementById('menu');
  var setMenu = function (open) {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    menu.hidden = !open;
  };
  burger.addEventListener('click', function () { setMenu(menu.hidden); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* Entrada suave, um elemento depois do outro */
  var groups = new Map();
  document.querySelectorAll('.rv').forEach(function (el) {
    var k = el.parentElement, n = groups.get(k) || 0;
    el.style.setProperty('--d', (Math.min(n, 5) * 0.1) + 's');
    groups.set(k, n + 1);
  });
  var targets = document.querySelectorAll('.rv, .cap');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    targets.forEach(function (t) { io.observe(t); });
  } else {
    targets.forEach(function (t) { t.classList.add('is-in'); });
  }

  /* Hero: troca da segunda linha do título */
  var rot = document.querySelectorAll('.rot__item');
  if (rot.length && !reduce) {
    var r = 0;
    setInterval(function () {
      var cur = rot[r];
      cur.classList.remove('is-on'); cur.classList.add('is-out');
      r = (r + 1) % rot.length;
      var nxt = rot[r];
      nxt.classList.remove('is-out'); void nxt.offsetWidth; nxt.classList.add('is-on');
      setTimeout(function () { cur.classList.remove('is-out'); }, 650);
    }, 2600);
  }

  /* Hero: mensagens aparecem em sequência */
  document.querySelectorAll('[data-chat="hero"] > *').forEach(function (m, k) {
    if (reduce) { m.classList.add('is-shown'); return; }
    setTimeout(function () { m.classList.add('is-shown'); }, 600 + k * 650);
  });


  /* Hero: fotos que trocam sozinhas, com setas (param quando a pessoa usa as setas) */
  var hps = document.querySelectorAll('.hp');
  if (hps.length) {
    var hi = 0, ht = null;
    /* fotos com vídeo: só o vídeo do slide da vez toca */
    var syncVid = function () {
      hps.forEach(function (f, k) {
        var v = f.querySelector('.hp__vid');
        if (!v || reduce) return;
        if (k === hi) {
          v.preload = 'auto';
          if (v.ended || v.paused) { try { v.currentTime = 0; } catch (e) {} }
          var p = v.play(); if (p && p.catch) p.catch(function () {});
        } else { v.pause(); }
      });
    };
    document.querySelectorAll('.hp__vid').forEach(function (v) {
      v.addEventListener('playing', function () { v.classList.add('is-ready'); });
    });
    var go = function (n) { hi = (n + hps.length) % hps.length; hps.forEach(function (f, k) { f.classList.toggle('is-on', k === hi); }); syncVid(); };
    syncVid();
    document.querySelectorAll('.hp__btn').forEach(function (b) {
      b.addEventListener('click', function () { clearTimeout(ht); ht = null; go(hi + Number(b.dataset.dir)); });
    });
    /* troca sozinha: 5 s na foto, 8 s quando o slide tem vídeo */
    /* anel em volta da seta "próxima" marca o tempo de cada foto, como no Neon */
    var nxBtn = document.querySelector('.hp__btn--next');
    var ring = function (ms) {
      if (!nxBtn) return;
      nxBtn.classList.remove('tm');
      if (!ms) return;
      nxBtn.style.setProperty('--dur', ms + 'ms'); void nxBtn.offsetWidth; nxBtn.classList.add('tm');
    };
    document.querySelectorAll('.hp__btn').forEach(function (b) { b.addEventListener('click', function () { ring(0); }); });
    var next = function () {
      var ms = hps[hi].querySelector('.hp__vid') ? 8000 : 5000;
      ring(ms);
      ht = setTimeout(function () { go(hi + 1); next(); }, ms);
    };
    if (!reduce) next();
  }

  /* Como funciona: passos sincronizados com a conversa */
  var steps = document.querySelectorAll('.step');
  var items = document.querySelectorAll('[data-chat="steps"] [data-s]');
  var stepNow = 1, auto = null, touched = false;
  var showStep = function (n) {
    stepNow = n;
    steps.forEach(function (b) { var on = Number(b.dataset.step) === n; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', String(on)); });
    items.forEach(function (it) { it.classList.toggle('is-shown', Number(it.dataset.s) <= n); });
  };
  steps.forEach(function (b) { b.addEventListener('click', function () { touched = true; clearInterval(auto); auto = null; showStep(Number(b.dataset.step)); }); });
  var mob = window.matchMedia('(max-width: 900px)');
  if (steps.length) {
    showStep(1);
    /* no computador: passos avançam sozinhos */
    if (!reduce && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        if (mob.matches) return;
        if (en[0].isIntersecting && !auto && !touched) auto = setInterval(function () { showStep(stepNow % steps.length + 1); }, 4200);
        else if (!en[0].isIntersecting && auto) { clearInterval(auto); auto = null; }
      }, { threshold: 0.35 }).observe(document.getElementById('como-funciona'));
    }
    /* no celular: o celular fica preso e cada passo que passa por baixo dele muda a conversa (como o cartão do Neon) */
    var stepLis = document.querySelectorAll('.perks .steps li');
    var media = document.querySelector('.perks .blue__media');
    var syncSteps = function () {
      if (!mob.matches) { stepLis.forEach(function (li) { li.classList.remove('is-now'); }); return; }
      var line = media.getBoundingClientRect().bottom + 90, n = 1;
      stepLis.forEach(function (li, k) { if (li.getBoundingClientRect().top < line) n = k + 1; });
      stepLis.forEach(function (li, k) { li.classList.toggle('is-now', k + 1 === n); });
      if (n !== stepNow) showStep(n);
    };
    syncSteps();
    window.addEventListener('scroll', syncSteps, { passive: true });
    window.addEventListener('resize', syncSteps);
  }

  /* Para quem: setas com anel de 4,8 s que passam os cards sozinhas no celular */
  var track = document.getElementById('pq-cards');
  var rdNext = document.querySelector('.rd-btn--next');
  if (track && rdNext) {
    var rdT = null, rdStop = reduce;
    var step = function (dir) {
      var card = track.querySelector('.vcard');
      var w = card.getBoundingClientRect().width + 20;
      var end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      if (dir > 0 && end) track.scrollTo({ left: 0, behavior: 'smooth' });
      else track.scrollBy({ left: dir * w, behavior: 'smooth' });
    };
    var run = function () {
      clearTimeout(rdT); rdNext.classList.remove('run');
      if (rdStop || !mob.matches) return;
      void rdNext.offsetWidth; rdNext.classList.add('run');
      rdT = setTimeout(function () { step(1); run(); }, 4800);
    };
    document.querySelectorAll('.rd-btn').forEach(function (b) {
      b.addEventListener('click', function () { rdStop = true; run(); step(Number(b.dataset.rd)); });
    });
    track.addEventListener('pointerdown', function () { rdStop = true; run(); }, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) run(); else { clearTimeout(rdT); rdNext.classList.remove('run'); }
      }, { threshold: 0.5 }).observe(track);
    }
  }

  /* Dúvidas: "Abrir tudo" */
  var allBtn = document.querySelector('.abrir-tudo');
  if (allBtn) allBtn.addEventListener('click', function () {
    var open = allBtn.getAttribute('aria-pressed') !== 'true';
    document.querySelectorAll('#duvidas .qa').forEach(function (d) { d.open = open; });
    allBtn.setAttribute('aria-pressed', String(open));
    allBtn.querySelector('span').textContent = open ? 'Fechar tudo' : 'Abrir tudo';
  });

  /* Recursos: pílulas que avançam sozinhas, com barra de progresso */
  var box = document.querySelector('.pills');
  var pills = document.querySelectorAll('.pill');
  var MS = 6000, timer = null, stopped = reduce;
  var select = function (t) {
    pills.forEach(function (x) {
      var on = x === t;
      x.classList.toggle('is-on', on); x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1;
      var p = document.getElementById(x.getAttribute('aria-controls'));
      p.hidden = !on; p.classList.toggle('is-on', on);
      var bar = x.querySelector('.pill__bar'); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
    });
  };
  var stop = function () { stopped = true; clearInterval(timer); timer = null; box.classList.remove('is-auto'); };
  box.style.setProperty('--tab-ms', MS + 'ms');
  pills.forEach(function (t, k) {
    t.tabIndex = k === 0 ? 0 : -1;
    t.addEventListener('click', function () { stop(); select(t); });
    t.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      stop();
      var n = (k + (e.key === 'ArrowRight' ? 1 : pills.length - 1)) % pills.length;
      pills[n].focus(); select(pills[n]);
    });
  });
  if (!reduce && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      if (stopped) return;
      if (en[0].isIntersecting && !timer) {
        box.classList.add('is-auto'); select(document.querySelector('.pill.is-on'));
        timer = setInterval(function () {
          var k = Array.prototype.indexOf.call(pills, document.querySelector('.pill.is-on'));
          select(pills[(k + 1) % pills.length]);
        }, MS);
      } else if (!en[0].isIntersecting && timer) { clearInterval(timer); timer = null; box.classList.remove('is-auto'); }
    }, { threshold: 0.3 }).observe(document.getElementById('recursos'));
  }

  /* Vídeos dos cards: tocam só quando aparecem na tela */
  if (!reduce && 'IntersectionObserver' in window) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting) { v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else v.pause();
      });
    }, { rootMargin: '200px 0px', threshold: 0.2 });
    document.querySelectorAll('.vid video').forEach(function (v) { vio.observe(v); });
  }

  /* Dúvidas: abre uma por vez */
  var qas = document.querySelectorAll('.qa');
  qas.forEach(function (d) {
    d.addEventListener('toggle', function () {
      var all = allBtn && allBtn.getAttribute('aria-pressed') === 'true';
      if (d.open && !all) qas.forEach(function (o) { if (o !== d) o.open = false; });
      if (lenis) lenis.resize();
    });
  });

  /* Agenda de confissão: exemplo clicável */
  var ag = document.getElementById('agenda');
  if (ag) {
    var agOk = ag.querySelectorAll('.agenda__ok b');
    var pick = function (box, out, val) {
      box.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b || b.disabled) return;
        box.querySelectorAll('button:not([disabled])').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        out.textContent = val(b);
        if (box.classList.contains('agenda__dias')) ag.querySelector('.agenda__ok i').textContent = b.dataset.dia === 'sábado' ? 'no' : 'na';
      });
    };
    pick(ag.querySelector('.agenda__dias'), agOk[0], function (b) { return b.dataset.dia; });
    pick(ag.querySelector('.agenda__horas'), agOk[1], function (b) { return b.textContent; });
  }

  var y = document.querySelector('[data-year]');
  if (y) y.textContent = new Date().getFullYear();
})();
