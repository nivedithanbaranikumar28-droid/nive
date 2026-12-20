{
  document.documentElement.classList.add('js');
  const nav = document.querySelector('.nav');
  const menu = document.querySelector('.menu');

  // Mobile menu
  if (menu) menu.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', open);
    menu.textContent = open ? 'Close' : 'Menu';
  });

  // Nav gets a solid background once you scroll (Framer: Sticky + scroll variant)
  // ...and slides away while scrolling down, back on scroll up (Framer: Sticky + scroll direction variant)
  let lastY = scrollY;
  const bar = document.createElement('div'); bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true');
  document.body.prepend(bar);
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle('scrolled', y > 40);
    if (!nav.classList.contains('open')) nav.classList.toggle('away', y > lastY && y > 300);
    lastY = y;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Rentals filter
  const btns = document.querySelectorAll('.filters button');
  btns.forEach(b => b.addEventListener('click', () => {
    btns.forEach(x => x.setAttribute('aria-pressed', x === b));
    const f = b.dataset.f;
    let i = 0;
    document.querySelectorAll('[data-type]').forEach(c => {
      c.hidden = f !== 'all' && c.dataset.type !== f;
      c.classList.remove('pop');
      if (!c.hidden) { void c.offsetWidth; c.style.animationDelay = (i++ * 0.07) + 's'; c.classList.add('pop'); }
    });
  }));

  // Forms (demo only)
  document.querySelectorAll('form.f').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    f.classList.add('sent');
    f.reset();
  }));

  // Scroll reveal: one gentle fade-up, staggered inside grids
  const sel = '.lead,.head,.card,.steps>div,.plan,details,.split .txt>*,.facts,.gallery,.two>*,footer .big,.hero.short .inner';
  // split section headings into words for the rise effect
  document.querySelectorAll('.head h2, .split .txt>h2, .faq h2').forEach(h => {
    const out = [];
    h.childNodes.forEach(n => {
      if (n.nodeType === 3) n.textContent.split(/(\s+)/).forEach(s => out.push(/^\s+$/.test(s) || !s ? document.createTextNode(s) : s));
      else out.push(n);
    });
    h.textContent = '';
    let k = 0;
    out.forEach(x => {
      if (x.nodeType === 3) { h.appendChild(x); return; }
      const w = document.createElement('span'); w.className = 'w';
      const s = document.createElement('span'); s.style.transitionDelay = (k++ * 0.06) + 's';
      if (typeof x === 'string') s.textContent = x; else s.appendChild(x);
      w.appendChild(s); h.appendChild(w);
    });
  });
  const sel2 = sel + ',.split .pic,.faq h2';
  const els = [...document.querySelectorAll(sel2)];
  els.forEach(el => {
    el.classList.add('rv');
    const sibs = [...el.parentElement.children].filter(s => s.matches(sel2));
    el.style.transitionDelay = (sibs.indexOf(el) % 4) * 0.08 + 's';
  });
  // Fully clipped photos never count as "visible", so watch their parent instead
  const proxy = new Map();
  const seen = new IntersectionObserver(list => list.forEach(x => {
    if (!x.isIntersecting) return;
    (proxy.get(x.target) || [x.target]).forEach(t => t.classList.add('in'));
    seen.unobserve(x.target);
  }), { threshold: 0.12 });
  els.forEach(el => {
    if (el.matches('.gallery,.split .pic')) {
      const host = el.parentElement;
      proxy.set(host, [...(proxy.get(host) || (els.includes(host) ? [host] : [])), el]);
      seen.observe(host);
    } else seen.observe(el);
  });
}
{
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  // Hero photo follows the mouse a little + scroll parallax on big photos
  const hero = document.querySelector('.hero');
  const heroImg = hero && hero.querySelector(':scope>img, .shot img');
  let mx = 0, my = 0;
  if (hero) hero.addEventListener('pointermove', e => {
    mx = (e.clientX / innerWidth - .5); my = (e.clientY / innerHeight - .5);
    tick();
  });
  const pics = [...document.querySelectorAll('.split .pic img, .hero.short>img')];
  pics.forEach(p => { p.classList.add('px'); p.style.height = '116%'; p.style.top = '-8%'; });
  function tick() {
    if (still.matches) return;
    if (heroImg) {
      heroImg.style.translate = `${mx * -18}px ${my * -12 + scrollY * .18}px`;
      heroImg.style.scale = 1 + Math.min(scrollY, 900) / 9000;
    }
    pics.forEach(p => {
      const r = p.parentElement.getBoundingClientRect();
      const t = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      p.style.translate = `0 ${t * -8}%`;
    });
  }
  addEventListener('scroll', tick, { passive: true });
  tick();
}
{
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  // Stats count up once when they scroll into view
  const nums = document.querySelectorAll('[data-count]');
  const io = new IntersectionObserver(list => list.forEach(x => {
    if (!x.isIntersecting) return;
    io.unobserve(x.target);
    const el = x.target, end = +el.dataset.count, suf = el.dataset.suffix || '';
    if (still.matches) return;
    const t0 = performance.now(), dur = 1400;
    const step = t => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * e) + suf;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  nums.forEach(n => io.observe(n));

  // FAQ opens and closes smoothly
  document.querySelectorAll('details').forEach(d => {
    const s = d.querySelector('summary'), p = d.querySelector('p');
    if (!s || !p) return;
    s.addEventListener('click', e => {
      if (still.matches) return;
      e.preventDefault();
      if (d.open) {
        const a = p.animate([{ height: p.offsetHeight + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 350, easing: 'cubic-bezier(.2,.7,.2,1)' });
        a.onfinish = () => { d.open = false; };
      } else {
        d.open = true;
        const h = p.offsetHeight;
        p.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 450, easing: 'cubic-bezier(.2,.7,.2,1)' });
      }
    });
  });
}
{
  // Primary buttons lean toward the cursor a little (Framer: magnetic hover)
  if (matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches)
    document.querySelectorAll('.btn.gold').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.translate = `${(e.clientX - r.left - r.width / 2) * .18}px ${(e.clientY - r.top - r.height / 2) * .3}px`;
      });
      b.addEventListener('pointerleave', () => { b.style.translate = ''; });
      b.style.transition = 'translate .5s cubic-bezier(.2,.7,.2,1), box-shadow .5s, transform .3s';
    });
}
