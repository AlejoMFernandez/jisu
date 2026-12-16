/* JISU · demo de Alejo Martín Fernández */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => n == null ? 'Consultar' : '$' + Number(n).toLocaleString('es-AR');
  const toast = $('.toast');
  function aviso(t) { toast.textContent = t; toast.classList.add('ver'); clearTimeout(aviso.t); aviso.t = setTimeout(() => toast.classList.remove('ver'), 3400); }

  /* ---------------- baldosas: bloques de foto que se destapan ---------------- */
  function taparBloque(b, t, idx = 0) {
    $$('.tl', b).forEach(n => n.remove());
    if (reduce) { b.classList.add('listo'); return; }
    const bw = b.clientWidth, bh = b.clientHeight;
    if (!bw || !bh) return;
    const nc = Math.ceil(bw / t), nr = Math.ceil(bh / t), paso = Math.max(10, 520 / (nc + nr));
    const frag = document.createDocumentFragment();
    for (let y = 0; y < nr; y++) for (let x = 0; x < nc; x++) {
      const d = document.createElement('i');
      d.className = 'tl';
      d.style.cssText = `left:${x * t}px;top:${y * t}px;--d:${Math.round((x + y) * paso + idx * 140)}ms`;
      frag.appendChild(d);
    }
    b.appendChild(frag);
    b.style.setProperty('--tl', t + 'px');
    b.classList.add('armado');
    b.dataset.fin = Math.round((nc + nr) * paso + idx * 140 + 650);
  }
  function voltear(b) {
    if (b.classList.contains('voltea') || b.classList.contains('listo')) return;
    if (!$('.tl', b)) { b.classList.add('listo'); return; }
    requestAnimationFrame(() => {
      b.classList.add('voltea');
      setTimeout(() => { b.classList.add('listo'); $$('.tl', b).forEach(n => n.remove()); }, +b.dataset.fin || 1500);
    });
  }

  // hero
  const plaza = $('.plaza');
  let anchoPrevio = 0;
  function armarPlaza(forzar) {
    if (!plaza) return;
    const w = plaza.clientWidth;
    if (!forzar && w === anchoPrevio) return;
    anchoPrevio = w;
    const cols = w < 768 ? 13 : w < 1100 ? 24 : 40;
    const t = w / cols;
    const minRows = w < 768 ? 24 : w < 1100 ? 20 : 19;
    plaza.style.setProperty('--t', t + 'px');
    plaza.style.setProperty('--cols', cols);
    plaza.style.setProperty('--rows', Math.max(minRows, Math.floor(innerHeight / t)));
    const attr = w < 768 ? 'imgC' : 'img';
    $$('.blq', plaza).forEach(b => { $('.fondo', b).style.backgroundImage = `url(${b.dataset[attr] || b.dataset.img})`; });
    if (!html.classList.contains('intro-lista')) requestAnimationFrame(() => $$('.blq', plaza).forEach((b, i) => {
      if (getComputedStyle(b).display !== 'none') taparBloque(b, w >= 1100 ? t : t / 2, i);
    }));
  }
  armarPlaza(true);
  addEventListener('resize', () => armarPlaza(false), { passive: true });

  // bloques del resto de la página: se tapan al acercarse y se dan vuelta al entrar
  const fotos = $$('.blq-foto');
  fotos.forEach(b => { $('.fondo', b).style.backgroundImage = `url(${b.dataset.img})`; });
  const ioCerca = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    ioCerca.unobserve(e.target);
    taparBloque(e.target, 56);
  }), { rootMargin: '600px 0px 600px 0px' });
  const ioFoto = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    ioFoto.unobserve(e.target);
    if (!e.target.classList.contains('armado')) taparBloque(e.target, 56);
    voltear(e.target);
  }), { threshold: .2 });
  // en la tira horizontal la foto que asoma casi nunca llega al 20 %: se da vuelta apenas se ve
  const ioTira = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    ioTira.unobserve(e.target);
    if (!e.target.classList.contains('armado')) taparBloque(e.target, 56);
    voltear(e.target);
  }), { threshold: .02 });

  /* ---------------- intro ---------------- */
  const intro = $('.intro');
  function terminarIntro() {
    html.classList.add('intro-lista');
    html.classList.remove('con-intro');
    document.body.classList.remove('bloq');
    $$('.blq', plaza || document).forEach(voltear);
    fotos.forEach(b => { ioCerca.observe(b); (b.closest('.sec-track') ? ioTira : ioFoto).observe(b); });
    observar();
  }
  if (html.classList.contains('con-intro') && intro) {
    document.body.classList.add('bloq');
    const celu = innerWidth < 768;
    const ic = celu ? 6 : 14;
    const tam = innerWidth / ic;
    const ir = Math.ceil(innerHeight / tam);
    const grid = $('.intro-baldosas', intro);
    grid.style.setProperty('--ic', ic);
    grid.style.gridAutoRows = tam + 'px';
    const cx = (ic - 1) / 2, cy = (ir - 1) / 2;
    let h = '';
    for (let y = 0; y < ir; y++) for (let x = 0; x < ic; x++) h += `<i style="--d:${Math.round(Math.hypot(x - cx, (y - cy) * 1.1) * (celu ? 55 : 32))}ms"></i>`;
    grid.innerHTML = h;
    intro.classList.add('armada');
    const logo = $('.barra .logo img');
    Promise.race([
      Promise.all([document.fonts ? document.fonts.ready : 0, new Promise(r => setTimeout(r, celu ? 950 : 1150))]),
      new Promise(r => setTimeout(r, 2400))
    ]).then(() => {
      intro.classList.add('gira');
      setTimeout(() => {
        const rr = $('.intro-reloj', intro).getBoundingClientRect();
        const lr = logo.getBoundingClientRect();
        const s = lr.height / rr.height;
        const dx = lr.left + lr.height * 1.12 / 2 - (rr.left + rr.width / 2);
        const dy = lr.top + lr.height / 2 - (rr.top + rr.height / 2);
        intro.style.setProperty('--vuelo', `translate(${dx}px,${dy}px) scale(${s}) rotate(360deg)`);
        intro.classList.add('vuela'); html.classList.add('intro-vuela');
        // la plaza empieza a destaparse debajo mientras el reloj vuela: al levantarse la intro ya se ven las fotos
        $$('.blq', plaza || document).forEach(voltear);
        // las baldosas se levantan cuando el reloj ya está llegando al logo
        setTimeout(() => { intro.classList.add('sale'); terminarIntro(); setTimeout(() => { intro.remove(); html.classList.remove('intro-vuela'); }, celu ? 900 : 1100); }, 220);
      }, 380);
    });
  } else { intro && intro.remove(); terminarIntro(); }

  function observar() {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); }
    }), { threshold: .18 });
    $$('.rv').forEach(el => io.observe(el));
  }

  /* la píldora "Probá el panel" se esconde mientras el hero o el reloj están en pantalla */
  const tapan = new Set();
  const ioPill = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? tapan.add(e.target) : tapan.delete(e.target)); html.classList.toggle('pill-off', tapan.size > 0); }, { threshold: .15 });
  [plaza, $('.rl-obj'), $('.calib'), $('.fila'), $('.sedes'), $('.pie'), $('.carta-pie')].forEach(el => el && ioPill.observe(el));

  /* ---------------- barra y menú ---------------- */
  const barra = $('.barra');
  // con una ventana del kit abierta el scroll se bloquea en 0: la barra no cambia de estado
  const fija = () => { if (html.classList.contains('kit-lock')) return; barra.classList.toggle('fija', scrollY > 40); };
  addEventListener('scroll', fija, { passive: true }); fija();
  const menu = $('#menu'), bMenu = $('.b-menu');
  let scMenu = 0;
  function bloquear(on) {
    if (on) { scMenu = scrollY; document.body.style.cssText = `position:fixed;top:${-scMenu}px;left:0;right:0`; html.classList.add('kit-lock'); }
    else { document.body.style.cssText = ''; html.classList.remove('kit-lock'); window.scrollTo({ top: scMenu, behavior: 'instant' }); }
  }
  function abrirMenu() { menu.hidden = false; bMenu.setAttribute('aria-expanded', 'true'); bloquear(true); $('.cerrar', menu).focus(); }
  function cerrarMenu(ir) { menu.hidden = true; bMenu.setAttribute('aria-expanded', 'false'); bloquear(false); if (!ir) bMenu.focus({ preventScroll: true }); }
  bMenu.addEventListener('click', abrirMenu);
  $('.cerrar', menu).addEventListener('click', () => cerrarMenu());
  $$('a[href^="#"]', menu).forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); cerrarMenu(true);
    const d = $(a.getAttribute('href')); d && setTimeout(() => d.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }), 30);
  }));
  menu.addEventListener('click', e => { if (e.target === menu) cerrarMenu(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) cerrarMenu(); });

  /* ======================================================================
     EL KIT: todo lo que sigue usa los datos de cliente.json (y lo que el dueño edita en /admin)
     ====================================================================== */
  let kit = null, productos = [];
  const PROD = id => productos.find(p => p.id === id);
  const precioDe = p => p ? (p.variantes?.length ? p.variantes[0].precio : p.precio) : null;
  async function conKit(k) {
    kit = k;
    productos = await kit.store.getProductos();
    kit.store.onChange(async () => { productos = await kit.store.getProductos(); pintarPrecios(); pintarFila(); pintarReloj(); });
    try { kit.carrito.setSucursal('madero'); } catch (e) {}
    pintarPrecios(); pintarFila(); armarReloj(); pintarSedes();
  }
  if (window.__kit) conKit(window.__kit); else document.addEventListener('jisu:kit', e => conKit(e.detail), { once: true });

  function pintarPrecios() { $$('[data-precio]').forEach(el => { const p = PROD(el.dataset.precio); if (p) el.textContent = money(precioDe(p)); }); }

  /* ---------------- calibrador: tamaño, opciones y adicionales ---------------- */
  const calib = $('#calib');
  let cal = null, calOrigen = null;
  const necesita = p => p && ((p.variantes?.length > 1) || p.opciones?.length || p.adicionales?.length);
  addEventListener('click', e => {
    const b = e.target.closest('[data-kit-add]');
    if (!b || !kit || b.closest('.kit-root.kit-drawer, .kit-cart, .kit-panel')) return;
    const p = PROD(b.dataset.kitAdd);
    if (!necesita(p) || b.closest('[data-kit-linea]')) return;
    e.preventDefault(); e.stopPropagation();
    abrirCalib(p, b);
  }, true);
  function abrirCalib(p, origen) {
    calOrigen = origen;
    cal = { p, variante: p.variantes?.[0]?.id, opc: {}, extras: [] };
    (p.opciones || []).forEach(g => { cal.opc[g.id] = g.valores[0].id; });
    $('#calib-t').textContent = p.nombre;
    $('.calib-d', calib).textContent = p.descripcion || '';
    const f = $('.calib-foto', calib); f.hidden = !p.foto; if (p.foto) f.src = kit.asset(p.foto);
    const g = [];
    if (p.variantes?.length > 1) g.push({ id: '_v', nombre: 'Tamaño', multi: false, valores: p.variantes.map(v => ({ id: v.id, nombre: `${v.nombre} · ${money(v.precio)}` })) });
    (p.opciones || []).forEach(o => g.push({ id: o.id, nombre: o.nombre, multi: false, valores: o.valores }));
    if (p.adicionales?.length) g.push({ id: '_x', nombre: 'Sumale', multi: true, valores: p.adicionales.map(a => ({ id: a.id, nombre: `${a.nombre} +${money(a.precio)}` })) });
    $('.calib-grupos', calib).innerHTML = g.map(gr => `<div class="cg" data-g="${esc(gr.id)}"><p>${esc(gr.nombre)}</p><div role="group" aria-label="${esc(gr.nombre)}">${gr.valores.map(v => `<button type="button" data-v="${esc(v.id)}" aria-pressed="false">${esc(v.nombre)}</button>`).join('')}</div></div>`).join('');
    pintarCalib();
    calib.hidden = false; bloquear(true);
    $('.calib-ok', calib).focus();
  }
  function pintarCalib() {
    $$('.cg', calib).forEach(gr => {
      const g = gr.dataset.g;
      $$('button', gr).forEach(b => {
        const v = b.dataset.v;
        const on = g === '_v' ? cal.variante === v : g === '_x' ? cal.extras.includes(v) : cal.opc[g] === v;
        b.setAttribute('aria-pressed', on);
      });
    });
    const p = cal.p;
    let tot = p.variantes?.length ? p.variantes.find(v => v.id === cal.variante).precio : p.precio;
    cal.extras.forEach(x => { tot += p.adicionales.find(a => a.id === x)?.precio || 0; });
    $('.calib-total', calib).textContent = money(tot);
  }
  calib.addEventListener('click', e => {
    if (e.target === calib) return cerrarCalib();
    const b = e.target.closest('.cg button');
    if (b) {
      const g = b.closest('.cg').dataset.g, v = b.dataset.v;
      if (g === '_v') cal.variante = v;
      else if (g === '_x') cal.extras = cal.extras.includes(v) ? cal.extras.filter(x => x !== v) : [...cal.extras, v];
      else cal.opc[g] = v;
      pintarCalib();
    }
  });
  $('.calib-x', calib).addEventListener('click', () => cerrarCalib());
  $('.calib-ok', calib).addEventListener('click', () => {
    const o = { origen: calOrigen && calOrigen.isConnected ? calOrigen : null };
    if (cal.variante) o.variante = cal.variante;
    if (Object.keys(cal.opc).length) o.opc = { ...cal.opc };
    if (cal.extras.length) o.extras = cal.extras.slice();
    kit.carrito.agregar(cal.p.id, 1, o);
    cerrarCalib();
  });
  function cerrarCalib() { if (calib.hidden) return; calib.hidden = true; bloquear(false); calOrigen?.isConnected && calOrigen.focus({ preventScroll: true }); }
  addEventListener('keydown', e => { if (e.key === 'Escape' && !calib.hidden) cerrarCalib(); });

  /* ---------------- la carta en momentos ---------------- */
  const MOMENTOS = [
    { id: 'cafe', nombre: 'Café', cats: ['cafe-clasico', 'te-matcha'] },
    { id: 'autor', nombre: 'De autor', cats: ['autor', 'filtrados'] },
    { id: 'manana', nombre: 'Mañana y tarde', cats: ['manana'] },
    { id: 'brunch', nombre: 'Brunch y combos', cats: ['brunch', 'combos'] },
    { id: 'almuerzo', nombre: 'Almuerzo', cats: ['almuerzo', 'wraps'] },
    { id: 'sandwiches', nombre: 'Poke, sándwiches y ensaladas', cats: ['poke', 'sandwiches', 'ensaladas'] },
    { id: 'panaderia', nombre: 'Medialunas y chipá', cats: ['panaderia'] },
    { id: 'dulces', nombre: 'Dulces', cats: ['dulces'] },
    { id: 'bebidas', nombre: 'Fríos y bebidas', cats: ['frios', 'jugos', 'bebidas'] },
  ];
  const NEGRO = ['autor'];
  const FUERA = ['grano']; // tiene su propia sección
  const momBox = $('.momentos'), panBox = $('.carta-paneles'), cfoto = $('.carta-foto');
  let momActual = 'cafe';
  document.addEventListener('kit:carta', e => {
    if (e.detail.el.id !== 'kit-carta') return;
    const { el, categorias } = e.detail;
    const panels = $$('.kit-carta__panel', el);
    const deCat = id => panels.find(p => $('.kit-item', p)?.dataset.cat === id);
    const usadas = new Set();
    const moms = MOMENTOS.map(m => ({ ...m, grupos: m.cats.map(c => { usadas.add(c); const pn = deCat(c); const cat = categorias.find(x => x.id === c); return pn && cat ? { cat, pn } : null; }).filter(Boolean) }));
    const resto = categorias.filter(c => !usadas.has(c.id) && !FUERA.includes(c.id)).map(cat => ({ cat, pn: deCat(cat.id) })).filter(g => g.pn);
    if (resto.length) moms.push({ id: 'mas', nombre: 'Más', grupos: resto });
    const vis = moms.filter(m => m.grupos.length);
    if (!vis.some(m => m.id === momActual)) momActual = vis[0]?.id;
    momBox.innerHTML = vis.map(m => { const n = m.grupos.reduce((a, g) => a + $$('.kit-item', g.pn).length, 0); return `<button class="momento" type="button" role="tab" id="mt-${m.id}" aria-controls="mp-${m.id}" aria-selected="${m.id === momActual}" data-m="${m.id}">${esc(m.nombre)} <small>${n}</small></button>`; }).join('');
    panBox.innerHTML = '';
    vis.forEach(m => {
      const div = document.createElement('div');
      div.className = 'mom-panel'; div.id = 'mp-' + m.id; div.setAttribute('role', 'tabpanel'); div.setAttribute('aria-labelledby', 'mt-' + m.id);
      div.hidden = m.id !== momActual;
      m.grupos.forEach(({ cat, pn }) => {
        const g = document.createElement('div');
        const n = $$('.kit-item', pn).length;
        const cortos = $$('.kit-item', pn).filter(it => !$('.item-des', it) || $('.item-des', it).textContent.length < 40).length;
        g.className = 'grupo' + (NEGRO.includes(cat.id) ? ' negro' : '') + (n >= 3 && cortos / n > .7 ? ' cols2' : '');
        g.innerHTML = `<h3>${esc(cat.nombre)} <small>${n} ${n === 1 ? 'opción' : 'opciones'}</small></h3>`;
        pn.hidden = false; pn.removeAttribute('role'); pn.removeAttribute('aria-labelledby');
        $$('.kit-item', pn).forEach((it, i) => it.style.setProperty('--i', i));
        g.appendChild(pn);
        div.appendChild(g);
      });
      panBox.appendChild(div);
    });
    kit?.carrito?.sync(panBox);
    fotoDe(primeraFoto());
  });
  function irMomento(id, foco) {
    momActual = id;
    $$('.momento', momBox).forEach(b => b.setAttribute('aria-selected', b.dataset.m === id));
    $$('.mom-panel', panBox).forEach(p => {
      const on = p.id === 'mp-' + id; p.hidden = !on;
      if (on && !reduce) { p.classList.remove('entra'); void p.offsetWidth; p.classList.add('entra'); }
    });
    const b = $(`#mt-${id}`); b && b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' });
    if (foco) $('#carta').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    fotoDe(primeraFoto());
  }
  momBox.addEventListener('click', e => { const b = e.target.closest('.momento'); if (b) irMomento(b.dataset.m); });
  momBox.addEventListener('keydown', e => {
    if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
    const bs = $$('.momento', momBox), i = bs.indexOf(document.activeElement); if (i < 0) return;
    e.preventDefault(); const n = bs[(i + (/Right|Down/.test(e.key) ? 1 : -1) + bs.length) % bs.length]; n.focus(); irMomento(n.dataset.m);
  });
  const paso = d => { const bs = $$('.momento', momBox), i = bs.findIndex(b => b.dataset.m === momActual); const n = bs[i + d]; if (n) irMomento(n.dataset.m, true); };
  $('.carta-prev').addEventListener('click', () => paso(-1));
  $('.carta-next').addEventListener('click', () => paso(1));
  // foto del plato al pasar el mouse (desktop)
  const primeraFoto = () => $(`#mp-${momActual} .kit-item[data-photo]`);
  function fotoDe(it) {
    if (!it || !cfoto) return;
    const img = $('img', cfoto), src = it.dataset.photo;
    if (img.getAttribute('src') !== src) { img.style.opacity = 0; img.onload = () => { img.style.opacity = 1; }; img.src = src; if (img.complete) img.style.opacity = 1; }
    $('figcaption', cfoto).textContent = $('.item-nom', it)?.firstChild?.textContent.trim() || '';
  }
  let rafF = 0;
  panBox.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse') return;
    const it = e.target.closest('.kit-item[data-photo]'); if (!it) return;
    cancelAnimationFrame(rafF); rafF = requestAnimationFrame(() => fotoDe(it));
  });

  /* ---------------- al mediodía: fila de platos ---------------- */
  const FILA = ['risotto', 'wrap-pulled-pork', 'caesar', 'poke-primavera-andina', 'salmon', 'pollo-spicy', 'ciabatta-vegetariana', 'wrap-pollo', 'roast-beef', 'tostado-ahumado'];
  const fila = $('.fila');
  function pintarFila() {
    const cats = { wraps: 'Wrap', sandwiches: 'Sándwich', ensaladas: 'Ensalada', poke: 'Poke', almuerzo: 'Plato', manana: 'Mañana y tarde' };
    fila.innerHTML = FILA.map(id => PROD(id)).filter(Boolean).map(p => `<article class="plato">
      <div class="pf"><img src="${esc(kit.asset(p.foto))}" alt="${esc(p.nombre)}" width="560" height="560" loading="lazy" decoding="async"></div>
      <div class="pt"><span class="cat">${esc(cats[p.categoria] || '')}</span><h3>${esc(p.nombre)}</h3><p>${esc(p.descripcion || '')}</p>
      <div class="pp"><span class="precio">${money(precioDe(p))}</span>${kit.pedible(p) ? `<div class="kit-qty" data-kit-qty="${esc(p.id)}"></div>` : ''}</div></div></article>`).join('');
    kit.carrito?.sync(fila);
    estadoFlechas();
  }
  const fPrev = $('.f-prev'), fNext = $('.f-next');
  const pasoFila = () => (fila.querySelector('.plato')?.offsetWidth || 300) + 18;
  function estadoFlechas() { fPrev.disabled = fila.scrollLeft < 8; fNext.disabled = fila.scrollLeft + fila.clientWidth >= fila.scrollWidth - 8; }
  fila.addEventListener('scroll', () => requestAnimationFrame(estadoFlechas), { passive: true });
  fPrev.addEventListener('click', () => fila.scrollBy({ left: -pasoFila() * 2, behavior: 'smooth' }));
  fNext.addEventListener('click', () => fila.scrollBy({ left: pasoFila() * 2, behavior: 'smooth' }));
  // arrastre con el mouse
  let arrF = null;
  fila.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.target.closest('button')) return; arrF = { x: e.clientX, s: fila.scrollLeft, mov: 0 }; });
  addEventListener('pointermove', e => { if (!arrF) return; const dx = e.clientX - arrF.x; arrF.mov = Math.max(arrF.mov, Math.abs(dx)); if (arrF.mov > 4) { fila.classList.add('arrastrando'); fila.scrollLeft = arrF.s - dx; } });
  addEventListener('pointerup', () => { if (!arrF) return; const m = arrF.mov; arrF = null; fila.classList.remove('arrastrando'); if (m > 4) { const st = e => { e.stopPropagation(); e.preventDefault(); }; fila.addEventListener('click', st, { capture: true, once: true }); setTimeout(() => fila.removeEventListener('click', st, true), 50); } });

  /* ---------------- la plaza: secuencia horizontal con el scroll (desktop) ---------------- */
  const secu = $('.secuencia'), track = $('.sec-track');
  const mqSec = matchMedia('(min-width: 1100px)');
  function armarSecu() {
    if (reduce || !mqSec.matches) { secu.classList.remove('pin'); secu.style.height = ''; track.style.transform = ''; return; }
    secu.classList.add('pin');
    const dist = Math.max(0, track.scrollWidth - innerWidth);
    secu.style.height = `calc(100svh + ${dist}px)`;
    secu.dataset.dist = dist;
    moverSecu();
  }
  function moverSecu() {
    if (!secu.classList.contains('pin')) return;
    const r = secu.getBoundingClientRect(), dist = +secu.dataset.dist || 0;
    const p = Math.min(1, Math.max(0, -r.top / Math.max(1, dist)));
    track.style.transform = `translate3d(${-p * dist}px,0,0)`;
  }
  let rafS = 0;
  addEventListener('scroll', () => { cancelAnimationFrame(rafS); rafS = requestAnimationFrame(moverSecu); }, { passive: true });
  addEventListener('resize', armarSecu, { passive: true });
  addEventListener('load', armarSecu);
  armarSecu();

  /* ---------------- puntos JISU ---------------- */
  const DIAS = [['lun', 'Lunes'], ['mar', 'Martes'], ['mie', 'Miércoles'], ['jue', 'Jueves'], ['vie', 'Viernes'], ['sab', 'Sábado'], ['dom', 'Domingo']];
  const COORD = { madero: [-34.5990909, -58.3644286], palermo: [-34.5792595, -58.4401958] };
  let sedeMapa = 'madero';
  function resumenHorario(h) {
    const grupos = [];
    DIAS.forEach(([k, n]) => {
      const t = (h[k] || []).map(([a, b]) => `${a} a ${b} hs`).join(' y ') || 'Cerrado';
      const ult = grupos[grupos.length - 1];
      if (ult && ult.t === t) ult.hasta = n; else grupos.push({ desde: n, hasta: null, t });
    });
    return grupos.map(g => `<b>${g.hasta ? `${g.desde.slice(0, 3)} a ${g.hasta.slice(0, 3).toLowerCase()}` : g.desde.slice(0, 3)}</b><span>${g.t}</span>`).join('');
  }
  function pintarSedes() {
    const S = kit.config.sucursales || [];
    $('.sedes').innerHTML = S.map(s => {
      const e = kit.abierto(s.horarios);
      const est = e.abierto ? `Abierto ahora · cierra ${e.cierra} hs` : e.abre ? `Cerrado · abre hoy ${e.abre} hs` : 'Cerrado ahora';
      const [la, ln] = COORD[s.id] || [];
      return `<article class="sede${s.id === sedeMapa ? ' activa' : ''}" data-s="${esc(s.id)}">
        <h3>${esc(s.nombre)}</h3><p class="dir">${esc(s.direccion)}</p>
        <p class="estado${e.abierto ? ' abierto' : ''}"><i></i>${esc(est)}</p>
        <ul class="hs">${resumenHorario(s.horarios || {})}</ul>
        <div class="sede-acc"><button class="b-ver" type="button" data-ver="${esc(s.id)}">Ver en el mapa</button>
        <a class="lnk" href="https://www.google.com/maps/dir/?api=1&destination=${la},${ln}" target="_blank" rel="noopener">Cómo llego</a>
        <button class="lnk" type="button" data-pedir="${esc(s.id)}">Pedir para retirar acá</button></div></article>`;
    }).join('');
  }
  $('.sedes').addEventListener('click', e => {
    const v = e.target.closest('[data-ver]'), p = e.target.closest('[data-pedir]');
    if (v) {
      sedeMapa = v.dataset.ver;
      const s = kit.config.sucursales.find(x => x.id === sedeMapa), [lat, lng] = COORD[sedeMapa];
      $('.mapa').__kitMapa?.irA({ lat, lng, nombre: 'JISU ' + s.nombre, direccion: `${s.direccion}, ${s.barrio}`, destino: `${lat},${lng}` });
      $$('.sede').forEach(x => x.classList.toggle('activa', x.dataset.s === sedeMapa));
    }
    if (p) { kit.carrito.setSucursal(p.dataset.pedir); setPunto(p.dataset.pedir); $('#pedir').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
  });

  /* ======================================================================
     EL RELOJ DE ARENA
     ====================================================================== */
  const RELOJ = [
    { id: 'cortado', img: 'img/d-cortado.webp' }, { id: 'flat-white', img: 'img/d-flat.webp' }, { id: 'latte', img: 'img/d-latte.webp' },
    { id: 'miau', img: 'img/d-miau.webp', variante: '8' }, { id: 'origami', img: 'img/d-origami.webp', variante: '1' }, { id: 'iced-strawberry-matcha', img: 'img/d-matcha.webp' },
  ];
  const CATN = { 'cafe-clasico': 'Café clásico', autor: 'Bebida de autor', filtrados: 'Filtrado', frios: 'Frío · 16 oz' };
  const obj = $('.rl-obj');
  const gira = $('.rl-gira', obj), foto = $('.rl-foto', obj), info = $('.rl-info', obj), listo = $('.rl-listo', obj);
  const aSup = $('.rl-arena-sup', obj), monton = $('.rl-monton', obj), chorro = $('.rl-chorro', obj), hint = $('.rl-hint', obj);
  const ul = $('.fichas');
  const bVuelta = $('.b-vuelta'), bOtro = $('.b-otro'), bPunto = $('.b-punto');
  let cafes = [], sel = 1, min = 15, punto = 'madero', estado = 'elige', ocupado = false, tocado = false;

  function cafeInfo(c) {
    const p = PROD(c.id); if (!p) return null;
    const v = c.variante && p.variantes?.find(x => x.id === c.variante);
    const pre = p.variantes?.length ? p.variantes.map(x => `${x.nombre} ${money(x.precio)}`).join(' · ') : money(p.precio);
    return { ...c, p, nom: p.nombre, cat: CATN[p.categoria] || '', des: p.descripcion || '', pre, corto: money(v ? v.precio : precioDe(p)) };
  }
  function armarReloj() {
    pintarReloj();
    elegir(1, true);
  }
  function pintarReloj() {
    cafes = RELOJ.map(cafeInfo).filter(Boolean);
    ul.innerHTML = cafes.map((c, i) => `<li><button class="ficha" type="button" data-i="${i}" aria-pressed="${i === sel}"><span class="f"><img src="${c.img}" alt="" width="64" height="64" loading="lazy" decoding="async"></span><span class="n">${esc(c.nom)}</span><span class="p">${c.corto}</span></button></li>`).join('');
    if (estado === 'elige' && cafes[sel]) pintarInfo(cafes[sel]);
  }
  ul.addEventListener('click', e => { const b = e.target.closest('.ficha'); if (b) { tocado = true; elegir(+b.dataset.i); } });
  function encajar(el) {
    // el ancho disponible es el del triángulo a la altura del nombre, no el de la caja
    el.style.fontSize = '';
    const inf = $('.rl-inf', obj).getBoundingClientRect();
    if (!inf.height) return;
    const base = parseFloat(getComputedStyle(el).fontSize);
    let f = base;
    const cabe = () => { const r = el.getBoundingClientRect(); const yTop = (r.top - inf.top) / inf.height; return el.scrollWidth <= inf.width * Math.max(0, yTop) - 14; };
    while (!cabe() && f > base * .5) { f -= 1; el.style.fontSize = f + 'px'; }
  }
  function pintarInfo(c) {
    $('.cat', info).textContent = c.cat; $('.nom', info).textContent = c.nom;
    $('.des', info).textContent = c.des; $('.pre', info).textContent = c.pre;
    encajar($('.nom', info));
  }
  addEventListener('resize', () => { const n = $('.rl-info .nom'); n && encajar(n); }, { passive: true });
  function elegir(i, sinAnim) {
    if (ocupado || !cafes[i]) return;
    if (estado === 'listo') reiniciar();
    sel = i;
    const c = cafes[i];
    $$('.ficha', ul).forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    if (tocado) hint.style.opacity = 0;
    if (sinAnim) { foto.src = c.img; pintarInfo(c); return; }
    foto.classList.add('cambia'); info.style.opacity = 0;
    setTimeout(() => {
      foto.src = c.img; pintarInfo(c);
      const ok = () => foto.classList.remove('cambia');
      foto.complete ? ok() : (foto.onload = ok);
      info.style.opacity = 1;
    }, 220);
  }
  $$('.chip').forEach(b => b.addEventListener('click', () => { min = +b.dataset.min; $$('.chip').forEach(x => x.setAttribute('aria-pressed', x === b)); }));
  const NOMBRE_PUNTO = { madero: 'Puerto Madero', palermo: 'Palermo Hollywood' };
  const PUNTO_CORTO = { madero: 'Madero', palermo: 'Palermo' };
  function setPunto(id) { punto = id; bPunto.textContent = NOMBRE_PUNTO[id] || id; }
  bPunto.addEventListener('click', () => { const ids = Object.keys(NOMBRE_PUNTO); setPunto(ids[(ids.indexOf(punto) + 1) % ids.length]); kit?.carrito?.setSucursal(punto); });

  // la hora de retiro sale de las reglas del kit (horario del local + preparación)
  function horaRetiro() {
    const op = kit?.carrito?.retiroHoyOpciones?.();
    const ahora = new Date(Date.now() + min * 60000).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Argentina/Buenos_Aires' });
    if (!op || !op.fecha) return { hora: ahora, texto: `Sale ${ahora}`, kitHora: null };
    if (op.esHoy) {
      const h = op.horas.find(x => x >= ahora) || null;
      if (h) return { hora: h, texto: `Sale ${h}`, kitHora: h };
      return { hora: op.asap?.hora || ahora, texto: `Sale ${op.asap?.hora || ahora}`, kitHora: op.asap ? 'asap' : null };
    }
    const h = op.horas[Math.min(op.horas.length - 1, Math.round(min / 5))] || op.horas[0];
    return { hora: h, texto: `Sale ${h}`, kitHora: h, otroDia: true };
  }

  function darVuelta(yaGirado) {
    if (ocupado || estado === 'listo' || !cafes[sel]) return;
    ocupado = true; tocado = true; hint.style.opacity = 0;
    const c = cafes[sel];
    info.style.opacity = 0; foto.style.opacity = 0;
    if (!yaGirado) { gira.classList.add('anima'); gira.style.setProperty('--rot', '180deg'); }
    setTimeout(() => {
      gira.classList.remove('anima'); gira.style.setProperty('--rot', '0deg');
      aSup.style.transition = 'none'; aSup.style.transform = 'scaleY(1)';
      foto.style.opacity = 1;
      obj.classList.add('listo');
      const r = horaRetiro();
      $('.h', listo).textContent = r.otroDia ? r.texto.replace(/^sale/i, 'Mañana') : r.texto;
      $('.h', listo).classList.toggle('largo', !!r.otroDia);
      $('.d', listo).textContent = c.nom;
      $('.d2', listo).textContent = `Retirás en ${PUNTO_CORTO[punto] || NOMBRE_PUNTO[punto]}`;
      void aSup.offsetWidth;
      const dur = reduce ? 10 : 2600;
      aSup.style.transition = `transform ${dur}ms linear`;
      monton.style.transition = `transform ${dur}ms cubic-bezier(.3,.6,.4,1)`;
      chorro.style.opacity = 1;
      aSup.style.transform = 'scaleY(0)'; monton.style.transform = 'scaleY(1)';
      setTimeout(() => {
        chorro.style.opacity = 0;
        estado = 'listo'; ocupado = false;
        if (kit) {
          kit.carrito.setSucursal(punto);
          const o = { origen: bVuelta }; if (c.variante) o.variante = c.variante;
          kit.carrito.agregar(c.id, 1, o);
          if (r.kitHora) kit.carrito.setHora(r.kitHora);
        }
        $('span', bVuelta).textContent = 'Ver mi pedido';
        bOtro.hidden = false;
        aviso(`${c.nom} sumado a tu pedido · ${r.otroDia ? r.texto.replace(/^sale/i, 'sale mañana') .toLowerCase() : r.texto.toLowerCase()} hs`);
      }, dur);
    }, reduce ? 20 : 640);
  }
  function reiniciar() {
    estado = 'elige';
    obj.classList.remove('listo');
    aSup.style.transition = 'none'; aSup.style.transform = 'scaleY(0)';
    monton.style.transition = 'none'; monton.style.transform = 'scaleY(0)';
    info.style.opacity = 1;
    $('span', bVuelta).textContent = 'Dar vuelta';
    bOtro.hidden = true;
  }
  bVuelta.addEventListener('click', () => { if (estado === 'listo') { kit?.carrito?.abrir(); return; } darVuelta(); });
  bOtro.addEventListener('click', () => { reiniciar(); elegir((sel + 1) % cafes.length); });

  // arrastrar el reloj para darlo vuelta (dedo y mouse)
  let arr = null;
  obj.addEventListener('pointerdown', e => {
    if (ocupado || estado === 'listo') return;
    const r = obj.getBoundingClientRect();
    arr = { id: e.pointerId, cx: r.left + r.width / 2, cy: r.top + r.height / 2, a0: Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)), rot: 0, x: e.clientX, y: e.clientY };
    obj.setPointerCapture(e.pointerId); obj.style.cursor = 'grabbing';
  });
  obj.addEventListener('pointermove', e => {
    if (!arr || e.pointerId !== arr.id) return;
    let d = (Math.atan2(e.clientY - arr.cy, e.clientX - arr.cx) - arr.a0) * 180 / Math.PI;
    if (d > 180) d -= 360; if (d < -180) d += 360;
    arr.rot = Math.max(-180, Math.min(180, d));
    gira.style.setProperty('--rot', arr.rot + 'deg');
  });
  const soltar = e => {
    if (!arr) return;
    const moved = Math.hypot(e.clientX - arr.x, e.clientY - arr.y), rot = arr.rot;
    arr = null; obj.style.cursor = '';
    gira.classList.add('anima');
    if (Math.abs(rot) > 70) { gira.style.setProperty('--rot', (rot > 0 ? 180 : -180) + 'deg'); darVuelta(true); }
    else { gira.style.setProperty('--rot', '0deg'); setTimeout(() => gira.classList.remove('anima'), 640); if (moved < 8) { tocado = true; hint.style.opacity = 0; } }
  };
  obj.addEventListener('pointerup', soltar);
  // si el navegador se queda con el gesto (scroll vertical con el dedo), el reloj vuelve a su lugar sin darse vuelta
  obj.addEventListener('pointercancel', () => { if (!arr) return; arr = null; obj.style.cursor = ''; gira.classList.add('anima'); gira.style.setProperty('--rot', '0deg'); setTimeout(() => gira.classList.remove('anima'), 640); });
  obj.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); darVuelta(); } });
})();
