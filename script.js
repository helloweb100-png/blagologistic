/* ==========================================================
   BLAGOLOGISTIC — script.js
   Vanilla JS: sin librerías, la página no depende de CDN.
   ========================================================== */

// Único lugar donde vive el número de WhatsApp (formato internacional sin "+").
// Si queda vacío, los botones y el envío del formulario se ocultan con gracia.
const WHATSAPP_NUMBER = "522219687112";

(function () {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const html = document.documentElement;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const safe = (fn) => { try { fn(); } catch (e) { console.warn('[blago]', e); } };
  if (RM) html.classList.add('rm');

  let vh = innerHeight, vw = innerWidth;
  const scrubs = [];
  const secProg = (el) => {
    const r = el.getBoundingClientRect();
    const total = r.height - vh;
    const vis = r.bottom > -150 && r.top < vh + 150;
    const p = RM ? 1 : (total <= 0 ? (r.top < 0 ? 1 : 0) : clamp(-r.top / total));
    return { p, vis, r };
  };

  /* ---------------- WhatsApp ---------------- */
  const waOn = !!WHATSAPP_NUMBER;
  const waUrl = (msg) => 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(msg);
  safe(() => {
    if (!waOn) { html.classList.add('nowa'); return; }
    $$('[data-wa]').forEach((a) => { a.href = waUrl(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });
    $$('[data-wa-u]').forEach((a) => {
      a.href = waUrl('Hola, quiero cotizar esta unidad: ' + a.dataset.waU + '.');
      a.target = '_blank'; a.rel = 'noopener';
    });
  });

  /* ---------------- Cargador ---------------- */
  safe(() => {
    const L = $('#cargador'); if (!L) return;
    const num = $('#cargNum'), aro = $('#aro'), truck = $('#cargTruck'), txt = $('#cargTxt');
    const frases = ['VALIDANDO MANIFIESTO…', 'ASIGNANDO UNIDAD…', 'ABRIENDO RUTA ALTAMIRA ⇄ MONTERREY…'];
    const DUR = RM ? 700 : 1900;
    const t0 = performance.now();
    let done = false;
    const finish = () => {
      if (done) return; done = true;
      L.classList.add('out');
      html.classList.add('listo');
      setTimeout(() => L.classList.add('fin'), 900);
      setTimeout(() => L.remove(), 1500);
    };
    const tick = (now) => {
      if (done) return;
      const e = now - t0, p = clamp(e / DUR), v = ease(p);
      num.textContent = String(Math.round(v * 100)).padStart(3, '0') + ' %';
      aro.style.strokeDashoffset = String(100 - v * 100);
      truck.style.left = (v * 78) + '%';
      txt.textContent = frases[Math.floor(e / 450) % 3];
      if (p >= 1) { setTimeout(finish, 120); return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    setTimeout(finish, 2200); // tope duro
  });
  setTimeout(() => html.classList.add('listo'), 2400); // respaldo extra

  /* ---------------- Header, progreso, menú ---------------- */
  const hd = $('#hd'), prog = $('#progreso'), burger = $('#burger'), menu = $('#menu');
  let lastY = 0;
  const headerFrame = () => {
    const y = scrollY;
    hd.classList.toggle('sc', y > 40);
    if (!html.classList.contains('menu-open')) {
      if (y > lastY + 6 && y > 400) hd.classList.add('oculto');
      else if (y < lastY - 6 || y < 400) hd.classList.remove('oculto');
    }
    lastY = y;
    const max = document.documentElement.scrollHeight - vh;
    prog.style.transform = 'scaleX(' + (max > 0 ? clamp(y / max) : 0) + ')';
  };
  const toggleMenu = (open) => {
    html.classList.toggle('menu-open', open);
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.setAttribute('aria-hidden', String(!open));
    if (open) hd.classList.remove('oculto');
  };
  burger.addEventListener('click', () => toggleMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) toggleMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') toggleMenu(false); });
  matchMedia('(min-width:1100px)').addEventListener('change', (m) => { if (m.matches) toggleMenu(false); });

  /* ---------------- Reveals (observer + respaldo por geometría) ---------------- */
  const rvEls = [];
  safe(() => {
    $$('.stag').forEach((s) => Array.from(s.children).forEach((c, i) => c.style.setProperty('--i', i)));
    $$('.rv,.rv-l,.rv-r,.stag,.guia,.ucard').forEach((el) => rvEls.push(el));
    if (RM) { rvEls.forEach((el) => el.classList.add('in')); return; }
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      }), { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
      rvEls.forEach((el) => io.observe(el));
    }
  });
  const revealGeo = () => {
    for (let i = 0; i < rvEls.length; i++) {
      const el = rvEls[i];
      if (el.classList.contains('in')) continue;
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.94 && r.bottom > 0 && r.right > 0 && r.left < vw) el.classList.add('in');
    }
  };

  /* ---------------- Componente 3D .c3 ---------------- */
  const buildC3 = (el) => {
    const doors = el.hasAttribute('data-doors');
    let pals = '';
    if (doors) {
      for (let k = 0; k < 3; k++) for (let c = 0; c < 2; c++) {
        pals += '<i class="pal" style="--d:calc(var(--ft)*' + (3 + k * 6) + ');--z:calc(var(--ft)*' + (c ? 1.9 : -1.9) + ')"></i>';
      }
    }
    el.innerHTML = '<div class="c3-box">' +
      '<div class="f f-fr"><span class="lbl">BLAGOLOGISTIC</span></div>' +
      '<div class="f f-bk"><span class="lbl">BLAGOLOGISTIC</span></div>' +
      '<div class="f f-tp"></div><div class="f f-bt"></div><div class="f f-lf"></div>' +
      '<div class="f f-rt"><div class="dr dr-l"></div><div class="dr dr-r"></div></div>' +
      (doors ? '<div class="gl"></div>' + pals : '') + '</div>';
  };
  safe(() => $$('[data-c3]').forEach(buildC3));

  /* ---------------- Hero: canvas «red de rutas» ---------------- */
  safe(() => {
    const cv = $('#heroCv'), hero = $('#inicio');
    if (!cv || !cv.getContext) return;
    const ctx = cv.getContext('2d');
    const poly = [[0, 0], [.87, 0], [.85, .12], [.83, .30], [.81, .52], [.86, .67], [.99, .87], [1, .9], [1, 1], [.35, 1], [.17, .88], [.08, .71], [0, .62]];
    const inside = (x, y) => {
      let c = false;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const [xi, yi] = poly[i], [xj, yj] = poly[j];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
      }
      return c;
    };
    const N = { alt: [.806, .512], mty: [.569, .148], mex: [.687, .841], mzo: [.168, .883] };
    const R = [[N.alt, [.687, .2], N.mty], [N.alt, [.79, .547], N.mex], [N.mzo, [.38, .674], N.mex]];
    let W, H, dpr, xs, ys, M, mouse = { x: -999, y: -999 }, running = false, visible = true;
    const nodes = {}, routes = [];
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = hero.clientWidth; H = hero.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const mob = W < 768;
      let mw, mh, ox, oy;
      if (mob) { mw = W * 1.35; mh = mw * .95; ox = W - mw + W * .04; oy = H * .5 - mh * .32; }
      else { mh = H * .92; mw = Math.min(mh / .95, W * .7); mh = mw * .95; ox = W - mw - W * .02; oy = (H - mh) / 2 - 10; }
      M = { ox, oy, mw, mh };
      const step = mob ? 20 : 16, ax = [], ay = [];
      for (let gx = 0; gx <= mw; gx += step) for (let gy = 0; gy <= mh; gy += step) {
        if (inside(gx / mw, gy / mh)) { ax.push(ox + gx); ay.push(oy + gy); }
      }
      xs = Float32Array.from(ax); ys = Float32Array.from(ay);
      const P = (n) => ({ x: ox + n[0] * mw, y: oy + n[1] * mh });
      Object.keys(N).forEach((k) => { nodes[k] = P(N[k]); });
      routes.length = 0;
      R.forEach((r) => routes.push({ a: P(r[0]), c: P(r[1]), b: P(r[2]) }));
    };
    const bez = (r, t) => {
      const u = 1 - t;
      return { x: u * u * r.a.x + 2 * u * t * r.c.x + t * t * r.b.x, y: u * u * r.a.y + 2 * u * t * r.c.y + t * t * r.b.y };
    };
    const pp = (u) => { u = ((u % 2) + 2) % 2; return u > 1 ? 2 - u : u; };
    const draw = (now) => {
      const time = now / 1000;
      ctx.clearRect(0, 0, W, H);
      const trucks = [];
      routes.forEach((r, i) => [0, 1].forEach((k) => {
        const base = time * (.1 + i * .015) + i * .31 + k * .5;
        trucks.push({ r, base, p: bez(r, pp(base)) });
      }));
      // puntos de tierra
      const rad = 70, mrad = 90;
      for (let i = 0; i < xs.length; i++) {
        let x = xs[i], y = ys[i];
        const mdx = x - mouse.x, mdy = y - mouse.y;
        if (mdx * mdx + mdy * mdy < mrad * mrad) {
          const d = Math.sqrt(mdx * mdx + mdy * mdy) || 1, f = (1 - d / mrad) * 9;
          x += mdx / d * f; y += mdy / d * f;
        }
        let lit = 0;
        for (let t = 0; t < trucks.length; t++) {
          const dx = x - trucks[t].p.x, dy = y - trucks[t].p.y, d2 = dx * dx + dy * dy;
          if (d2 < rad * rad) { const v = 1 - Math.sqrt(d2) / rad; if (v > lit) lit = v; }
        }
        if (lit > 0) { ctx.fillStyle = 'rgba(60,198,212,' + (.25 + lit * .7).toFixed(2) + ')'; ctx.fillRect(x - 1.5, y - 1.5, 3, 3); }
        else { ctx.fillStyle = 'rgba(159,178,196,.22)'; ctx.fillRect(x - 1.2, y - 1.2, 2.4, 2.4); }
      }
      // rutas
      ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(60,198,212,.5)';
      ctx.setLineDash([6, 8]); ctx.lineDashOffset = -time * 22;
      routes.forEach((r) => { ctx.beginPath(); ctx.moveTo(r.a.x, r.a.y); ctx.quadraticCurveTo(r.c.x, r.c.y, r.b.x, r.b.y); ctx.stroke(); });
      ctx.setLineDash([]);
      // camiones con estela
      trucks.forEach((t) => {
        for (let k = 8; k >= 1; k--) {
          const q = bez(t.r, pp(t.base - k * .012));
          ctx.fillStyle = 'rgba(255,91,31,' + (0.5 * (1 - k / 9)).toFixed(2) + ')';
          ctx.beginPath(); ctx.arc(q.x, q.y, 3.4 - k * .22, 0, 6.283); ctx.fill();
        }
        ctx.shadowColor = '#FF5B1F'; ctx.shadowBlur = 14;
        ctx.fillStyle = '#FF5B1F'; ctx.beginPath(); ctx.arc(t.p.x, t.p.y, 4, 0, 6.283); ctx.fill();
        ctx.shadowBlur = 0;
      });
      // nodos
      const a = nodes.alt, ph = (time % 3) / 3;
      ctx.strokeStyle = 'rgba(255,91,31,' + (1 - ph).toFixed(2) + ')'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(a.x, a.y, 8 + ph * 44, 0, 6.283); ctx.stroke();
      ctx.fillStyle = '#FF5B1F'; ctx.beginPath(); ctx.arc(a.x, a.y, 8, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(a.x, a.y, 3, 0, 6.283); ctx.fill();
      ctx.font = '500 11px "JetBrains Mono",ui-monospace,monospace';
      ctx.fillStyle = '#EAF1F7';
      ctx.fillText('ALTAMIRA', a.x + 14, a.y - 10);
      [['mty', 'MONTERREY'], ['mex', 'MÉXICO'], ['mzo', 'MANZANILLO']].forEach(([k, l]) => {
        const n = nodes[k];
        ctx.fillStyle = '#3CC6D4'; ctx.beginPath(); ctx.arc(n.x, n.y, 5, 0, 6.283); ctx.fill();
        ctx.fillStyle = '#EAF1F7'; ctx.fillText(l, n.x + 11, n.y + 4);
      });
    };
    const loop = (now) => {
      if (!visible) { running = false; return; }
      draw(now);
      requestAnimationFrame(loop);
    };
    resize();
    if (RM) { draw(4000); }
    else {
      running = true; requestAnimationFrame(loop);
      if ('IntersectionObserver' in window) {
        new IntersectionObserver((es) => {
          visible = es[0].isIntersecting;
          if (visible && !running) { running = true; requestAnimationFrame(loop); }
        }).observe(hero);
      }
    }
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { resize(); if (RM) draw(4000); }, 150); });
    if (FINE && !RM) {
      hero.addEventListener('pointermove', (e) => {
        const b = hero.getBoundingClientRect();
        mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top;
        cv.style.transform = 'translate(' + ((mouse.x / W - .5) * -20).toFixed(1) + 'px,' + ((mouse.y / H - .5) * -20).toFixed(1) + 'px)';
        hero.style.setProperty('--mx', mouse.x + 'px'); hero.style.setProperty('--my', mouse.y + 'px');
      });
      hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
    }
  });

  /* ---------------- Manifiesto ---------------- */
  safe(() => {
    const mt = $('#maniTxt'), sec = $('#manifiesto'); if (!mt) return;
    const words = [];
    const split = (node, hl) => {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((t) => {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(' ')); return; }
            const s = document.createElement('span');
            s.className = 'w' + (hl ? ' hl' : ''); s.textContent = t;
            words.push(s); frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) split(n, true);
      });
    };
    split(mt, false);
    const N = words.length, last = [];
    scrubs.push(() => {
      const { p, vis } = secProg(sec); if (!vis) return;
      const lit = p * 1.18 * N;
      words.forEach((w, i) => {
        const v = clamp((lit - i) / 2.2);
        const key = Math.round(v * 20);
        if (last[i] !== key) {
          last[i] = key; w.style.setProperty('--v', v.toFixed(2));
          if (w.classList.contains('hl')) w.classList.toggle('on', v > .98);
        }
      });
    });
  });

  /* ---------------- Servicios: tarjetas apiladas + tilt ---------------- */
  safe(() => {
    const cards = $$('.guia'); if (!cards.length) return;
    scrubs.push(() => {
      if (RM) return;
      const wide = vw >= 768;
      cards.forEach((c, i) => {
        if (i >= cards.length - 1) return;
        const nextTop = cards[i + 1].getBoundingClientRect().top;
        const stickNext = 80 + 14 * (i + 1) + 0;
        const p = clamp((vh * .85 - nextTop) / (vh * .85 - stickNext));
        c.style.setProperty('--s', (1 - .06 * p).toFixed(3));
        c.style.setProperty('--b', (1 - .15 * p).toFixed(3));
      });
    });
    if (FINE && !RM) $$('[data-tilt]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const b = el.getBoundingClientRect(), px = (e.clientX - b.left) / b.width, py = (e.clientY - b.top) / b.height;
        el.style.setProperty('--ry', ((px - .5) * 10).toFixed(2) + 'deg');
        el.style.setProperty('--rx', (-(py - .5) * 10).toFixed(2) + 'deg');
        el.style.setProperty('--gx', (px * 100).toFixed(0) + '%'); el.style.setProperty('--gy', (py * 100).toFixed(0) + '%');
        el.style.setProperty('--go', '1');
      });
      el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); el.style.setProperty('--go', '0'); });
    });
  });

  /* ---------------- Puertos: la imagen se abre ---------------- */
  safe(() => {
    const sec = $('#puertos'), media = $('#abreMedia'), txt = $('#abreTxt'); if (!sec) return;
    scrubs.push(() => {
      const { p, vis } = secProg(sec); if (!vis) return;
      const q = ease(clamp(p / .6));
      media.style.setProperty('--iy', ((1 - q) * 24).toFixed(2) + 'svh');
      media.style.setProperty('--ix', ((1 - q) * 15).toFixed(2) + 'vw');
      media.style.setProperty('--r', ((1 - q) * 24).toFixed(1) + 'px');
      media.style.setProperty('--z', (1.25 - .25 * q).toFixed(3));
      media.style.setProperty('--dk', (.2 + .55 * q).toFixed(2));
      txt.style.setProperty('--t', clamp((p - .5) / .22).toFixed(3));
      txt.style.setProperty('--c', clamp((p - .8) / .12).toFixed(2));
    });
  });

  /* ---------------- Flota: planos SVG + scroll horizontal fijado ---------------- */
  safe(() => {
    const rc = (x, y, w, h) => 'M' + x + ' ' + y + 'h' + w + 'v' + h + 'h' + (-w) + 'z';
    const wheel = (cx) => '<g class="wh"><circle class="st" cx="' + cx + '" cy="91" r="9"/><path class="st" d="M' + (cx - 9) + ' 91H' + (cx + 9) + 'M' + cx + ' 82V100"/></g>';
    const specs = {
      t35: { cab: [20, 34], box: [58, 90, 34], w: [38, 128] },
      t5: { cab: [20, 34], box: [58, 120, 38], w: [38, 150] },
      rabon: { cab: [20, 36], box: [60, 150, 42], w: [40, 176] },
      torton: { cab: [20, 36], box: [60, 180, 46], w: [40, 176, 198] },
      c48: { cab: [14, 44], box: [66, 200, 54], w: [34, 76, 230, 250], trailer: 1 },
      c53: { cab: [14, 44], box: [66, 220, 54], w: [34, 76, 250, 270], trailer: 1 },
      plat: { cab: [14, 44], box: [66, 220, 6], w: [34, 76, 250, 270], trailer: 1, flat: 1 }
    };
    const build = (t) => {
      const s = specs[t], x0 = s.cab[0], cw = s.cab[1], [bx, bw, bh] = s.box;
      const d = [];
      d.push('M' + x0 + ' 88V58L' + (x0 + 8) + ' 42H' + (x0 + cw - 6) + 'L' + (x0 + cw) + ' 60V88');
      d.push('M' + (x0 + 12) + ' 50H' + (x0 + cw - 12) + 'L' + (x0 + cw - 8) + ' 60H' + (x0 + 12) + 'z');
      d.push('M' + x0 + ' 88H' + (bx + bw));
      if (s.flat) {
        d.push(rc(bx, 82, bw, 6));
        d.push(rc(bx + 24, 56, 60, 26)); d.push(rc(bx + 100, 66, 56, 16)); d.push('M' + (bx + 24) + ' 69H' + (bx + 84) + 'M' + (bx + 54) + ' 56V82');
      } else {
        d.push(rc(bx, 88 - bh, bw, bh));
        for (let x = bx + 14; x < bx + bw - 6; x += 14) d.push('M' + x + ' ' + (88 - bh + 4) + 'V84');
      }
      const paths = d.map((p) => '<path class="st dw" pathLength="1" d="' + p + '"/>').join('');
      return '<svg viewBox="0 0 300 120" role="img" aria-label="Plano lateral de la unidad">' + paths +
        '<path class="road" d="M0 104H300"/>' + s.w.map(wheel).join('') + '</svg>';
    };
    $$('.bp[data-u]').forEach((el) => { el.innerHTML = build(el.dataset.u); });

    const fl = $('#flota'), track = $('#flotaTrack'), fill = $('#flotaFill'), count = $('#flotaCount');
    if (!fl) return;
    let dist = 0, pinned = false;
    const setup = () => {
      pinned = matchMedia('(min-width:1100px)').matches && !RM;
      fl.classList.toggle('pinned', pinned);
      if (pinned) {
        track.style.transform = '';
        dist = Math.max(0, track.scrollWidth - innerWidth);
        fl.style.setProperty('--fh', (dist + innerHeight) + 'px');
        fl.style.height = (dist + innerHeight) + 'px';
      } else { fl.style.height = ''; track.style.transform = ''; }
    };
    setup();
    addEventListener('resize', setup);
    addEventListener('load', setup);
    scrubs.push(() => {
      if (!pinned) return;
      const { p, vis } = secProg(fl); if (!vis) return;
      track.style.transform = 'translate3d(' + (-p * dist).toFixed(1) + 'px,0,0)';
      fill.style.transform = 'scaleX(' + p.toFixed(3) + ')';
      count.textContent = String(Math.min(8, Math.floor(p * 8) + 1)).padStart(2, '0') + ' / 08';
    });
  });

  /* ---------------- Caja 3D ---------------- */
  safe(() => {
    const sec = $('#cajas'), rot = $('#cajasRot'), big = $('#cajaBig'); if (!sec) return;
    const steps = $$('.cstep');
    let cur = -1;
    scrubs.push(() => {
      const { p, vis } = secProg(sec); if (!vis) return;
      const ry = -30 - 52 * ease(clamp(p / .4));
      rot.style.transform = 'rotateX(-12deg) rotateY(' + ry.toFixed(1) + 'deg)';
      big.style.setProperty('--open', ease(clamp((p - .4) / .45)).toFixed(3));
      const idx = RM ? 2 : (p < .33 ? 0 : p < .66 ? 1 : 2);
      if (idx !== cur) { cur = idx; steps.forEach((s, i) => s.classList.toggle('on', i === idx)); }
    });
    const bars = $$('.bar');
    $$('.tg').forEach((b) => b.addEventListener('click', () => {
      $$('.tg').forEach((x) => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); });
      big.style.setProperty('--n', b.dataset.len);
      bars.forEach((br, i) => br.classList.toggle('dim', (i === 0) !== (b.dataset.len === '48')));
    }));
  });

  /* ---------------- Mapa de rutas ---------------- */
  safe(() => {
    const sec = $('#rutas'), svg = $('#mapaSvg'); if (!sec || !svg) return;
    // puntos del mapa
    const poly = [[0, 0], [.87, 0], [.85, .12], [.83, .30], [.81, .52], [.86, .67], [.99, .87], [1, .9], [1, 1], [.35, 1], [.17, .88], [.08, .71], [0, .62]];
    const inside = (x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
    let d = '';
    for (let x = 6; x < 1000; x += 24) for (let y = 6; y < 950; y += 24) if (inside(x / 1000, y / 950)) d += 'M' + x + ' ' + y + 'h.1';
    const ns = 'http://www.w3.org/2000/svg', path = document.createElementNS(ns, 'path');
    path.setAttribute('d', d); path.setAttribute('stroke', 'rgba(159,178,196,.3)'); path.setAttribute('stroke-width', '3.4'); path.setAttribute('stroke-linecap', 'round'); path.setAttribute('fill', 'none');
    $('#mapDots').appendChild(path);

    const routes = [$('#rt0'), $('#rt1'), $('#rt2')], lens = routes.map((r) => r.getTotalLength());
    const truck = $('#mTruck'), items = $$('.rl__i');
    let cur = -1;
    scrubs.push(() => {
      const { p, vis } = secProg(sec); if (!vis) return;
      const seg = p * 3, act = Math.min(2, Math.floor(seg));
      routes.forEach((r, i) => r.style.strokeDashoffset = String(1 - clamp(seg - i)));
      const at = clamp(seg - act), pt = routes[act].getPointAtLength(lens[act] * at);
      truck.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ')');
      if (act !== cur) { cur = act; items.forEach((it, i) => it.classList.toggle('on', i === act)); }
    });
  });

  /* ---------------- Proceso ---------------- */
  safe(() => {
    const line = $('#procLine'); if (!line) return;
    scrubs.push(() => {
      const r = line.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const p = RM ? 1 : clamp((vh * .62 - r.top) / r.height);
      line.style.setProperty('--p', p.toFixed(3));
    });
  });

  /* ---------------- Bento: parallax interno + chat ---------------- */
  safe(() => {
    const img = $('.bx--a img'), box = $('.bx--a');
    if (img && !RM) scrubs.push(() => {
      const r = box.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      img.style.setProperty('--py', (((r.top + r.height / 2) - vh / 2) * -.08).toFixed(1) + 'px');
    });
    const chat = $('#chat'); if (!chat || RM) return;
    const [m1, m2, typ] = $$('.msg', chat);
    chat.classList.add('run');
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    (async () => {
      for (;;) {
        [m1, m2, typ].forEach((m) => m.classList.remove('show'));
        await wait(900); m1.classList.add('show');
        await wait(1100); typ.classList.add('show');
        await wait(1500); typ.classList.remove('show'); m2.classList.add('show');
        await wait(3200);
      }
    })();
  });

  /* ---------------- Galería: marquee ---------------- */
  safe(() => {
    $$('.mq__t').forEach((t) => {
      Array.from(t.children).forEach((c) => { const k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); const im = k.querySelector('img'); if (im) im.alt = ''; t.appendChild(k); });
    });
  });

  /* ---------------- FAQ animado ---------------- */
  safe(() => {
    $$('details').forEach((d) => {
      const sum = d.querySelector('summary'), a = d.querySelector('.faq__a');
      sum.addEventListener('click', (e) => {
        e.preventDefault();
        const dur = RM ? 0 : 320, opts = { duration: dur, easing: 'cubic-bezier(.2,.7,.2,1)' };
        if (d.open) {
          const h = a.offsetHeight;
          a.animate([{ height: h + 'px' }, { height: '0px' }], opts).onfinish = () => { d.open = false; };
        } else {
          d.open = true;
          a.animate([{ height: '0px' }, { height: a.scrollHeight + 'px' }], opts);
        }
      });
    });
  });

  /* ---------------- Formulario → WhatsApp ---------------- */
  safe(() => {
    const form = $('#form'); if (!form) return;
    const val = (n) => (form.elements[n].value || '').trim();
    const clear = (f) => { f.classList.remove('err'); const m = f.querySelector('.msg-e'); if (m) m.remove(); };
    $$('.fld', form).forEach((f) => f.addEventListener('input', () => clear(f)));
    $$('.fld select', form).forEach((s) => s.addEventListener('change', () => clear(s.parentNode)));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!waOn) return;
      let first = null;
      ['nombre', 'origen', 'destino', 'unidad'].forEach((n) => {
        const el = form.elements[n], f = el.closest('.fld'); clear(f);
        if (!val(n)) {
          f.classList.add('err');
          const m = document.createElement('span'); m.className = 'msg-e'; m.setAttribute('role', 'alert');
          m.textContent = el.tagName === 'SELECT' ? 'Elige una opción para continuar.' : 'Este campo es obligatorio.';
          f.appendChild(m); if (!first) first = el;
        }
      });
      if (first) { first.focus(); return; }
      const msg = 'Hola, soy ' + val('nombre') + (val('empresa') ? ' de ' + val('empresa') : '') +
        '. Quiero cotizar: origen ' + val('origen') + ', destino ' + val('destino') + ', unidad ' + val('unidad') + '.' +
        (val('detalles') ? ' ' + val('detalles') : '');
      window.open(waUrl(msg), '_blank', 'noopener');
    });
  });

  /* ---------------- Botones magnéticos, FAB, volver arriba ---------------- */
  safe(() => {
    if (FINE && !RM) $$('.mag').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const b = el.getBoundingClientRect();
        el.style.transform = 'translate(' + ((e.clientX - b.left - b.width / 2) * .22).toFixed(1) + 'px,' + ((e.clientY - b.top - b.height / 2) * .3).toFixed(1) + 'px)';
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
    const bub = $('#fabB');
    if (bub && waOn) {
      setTimeout(() => bub.classList.add('show'), 6000);
      setTimeout(() => bub.classList.remove('show'), 12000);
    }
    const up = $('#totop');
    if (up) up.addEventListener('click', () => scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }));
  });

  /* ---------------- Bucle único de scroll ---------------- */
  const heroEl = $('#inicio');
  let ticking = false;
  const frame = () => {
    ticking = false;
    safe(headerFrame);
    safe(revealGeo);
    if (!RM && heroEl && scrollY < vh * 1.3) heroEl.style.setProperty('--py', (scrollY * .16).toFixed(1) + 'px');
    scrubs.forEach((fn) => safe(fn));
  };
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', () => { vh = innerHeight; vw = innerWidth; req(); });
  addEventListener('load', () => { setTimeout(() => { revealGeo(); req(); }, 2000); req(); });
  setTimeout(() => { revealGeo(); req(); }, 2000);
  frame();

  window.__blagoOK = true;
})();
