(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(hover: none), (pointer: coarse)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const hasG = !!window.gsap;
  if (hasG) gsap.registerPlugin(ScrollTrigger, SplitText);
  const two = (n) => String(Math.floor(n)).padStart(2, '0');

  /* ---------- film grain texture ---------- */
  {
    const c = document.createElement('canvas'); c.width = c.height = 160;
    const x = c.getContext('2d'), d = x.createImageData(160, 160);
    for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    x.putImageData(d, 0, 0);
    const g = $('.grain'); if (g) g.style.backgroundImage = `url(${c.toDataURL()})`;
  }

  /* ---------- lightbox ---------- */
  const box = $('#lightbox'), boxImg = $('img', box);
  const openBox = (src, alt) => { boxImg.src = src; boxImg.alt = alt || ''; box.hidden = false; $('button', box).focus(); };
  box.addEventListener('click', () => { box.hidden = true; });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') box.hidden = true; });
  document.addEventListener('click', (e) => { const z = e.target.closest('.zoom'); if (z) openBox(z.dataset.full || z.src, z.alt); });

  /* ---------- hero: contact sheet of the work; tiles light up under the cursor ---------- */
  const work = [
    ['aaru-1', 'Aaru · Andaman'], ['caro-1', 'Vietnam · cover'], ['p-eesan', 'EESAN · website'], ['aaru-2', 'Aaru · Shimla'],
    ['caro-3', 'Vietnam · slide 3'], ['p-junk', 'Junk Shark'], ['aaru-3', 'Aaru · Malaysia'], ['caro-5', 'Vietnam · slide 5'],
    ['p-ess', 'Enterprise Self Storage'], ['aaru-4', 'Aaru · Mauritius'], ['caro-6', 'Vietnam · slide 6'], ['eesan-mobile', 'EESAN · mobile'],
    ['caro-2', 'Vietnam · slide 2'], ['caro-7', 'Vietnam · last slide'], ['caro-4', 'Vietnam · slide 4']
  ];
  const hero = $('.hero'), sheetIn = $('.sheet-in');
  let tiles = '';
  for (let i = 0; i < 48; i++) {
    const [f, l] = work[(i * 7) % work.length];
    tiles += '<figure data-l="' + l + '" data-n="' + two(i + 1) + 'A"><img src="assets/work/t/' + f + '.webp" data-full="assets/work/' + f + '.webp" alt="' + l + '" width="480" height="600"></figure>';
  }
  sheetIn.innerHTML = tiles;
  const figs = $$('figure', sheetIn);
  let litFig = null;
  const light = (f) => { if (f === litFig) return; if (litFig) litFig.classList.remove('lit'); litFig = f; if (f) f.classList.add('lit'); };
  hero.addEventListener('pointermove', (e) => {
    const f = document.elementsFromPoint(e.clientX, e.clientY).find((el) => el.tagName === 'FIGURE' && el.parentElement === sheetIn);
    light(f || null);
  });
  hero.addEventListener('pointerleave', () => light(null));
  hero.addEventListener('click', (e) => {
    if (e.target.closest('a,button')) return;
    const f = document.elementsFromPoint(e.clientX, e.clientY).find((el) => el.tagName === 'FIGURE' && el.parentElement === sheetIn);
    if (f) { const im = $('img', f); openBox(im.dataset.full || im.src, im.alt); }
  });
  // on touch screens, a few tiles light up in turn on their own
  if (touch && !reduce) setInterval(() => light(figs[Math.floor(Math.random() * figs.length)]), 1400);

  /* ---------- reels: play when on screen, sound toggle ---------- */
  $$('.rphone').forEach((ph) => {
    const v = $('video', ph), b = $('.snd', ph);
    new IntersectionObserver(([e]) => { if (e.isIntersecting && !reduce) v.play().catch(() => {}); else v.pause(); }, { threshold: .35 }).observe(v);
    b.addEventListener('click', () => {
      $$('.rphone video').forEach((o) => { if (o !== v) { o.muted = true; $('.snd', o.parentElement).textContent = '🔇'; } });
      v.muted = !v.muted; b.textContent = v.muted ? '🔇' : '🔊'; b.setAttribute('aria-label', v.muted ? 'Sound on' : 'Sound off');
      if (!v.muted) v.play().catch(() => {});
    });
  });

  if (!hasG) { $('#leader').remove(); return; }

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: .09 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href'); const el = id === '#top' ? 0 : $(id);
    if (el === null) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(el, { duration: 1.6 }); else (el === 0 ? scrollTo(0, 0) : el.scrollIntoView());
  }));

  /* ---------- cursor + magnetic buttons ---------- */
  if (!touch) {
    const cur = $('#cursor'), cl = $('span', cur);
    const qx = gsap.quickTo(cur, 'x', { duration: .25, ease: 'power3' }), qy = gsap.quickTo(cur, 'y', { duration: .25, ease: 'power3' });
    addEventListener('pointermove', (e) => {
      qx(e.clientX); qy(e.clientY);
      const t = e.target;
      const lab = t.closest && t.closest('[data-cursor]');
      const inH = false;
      cur.classList.toggle('big', !!lab && !inH);
      cl.textContent = lab ? lab.dataset.cursor : '';
      cur.classList.toggle('link', !lab && !!(t.closest && t.closest('a,button')));
      cur.classList.toggle('hide', !!inH);
    });
    $$('[data-mag]').forEach((el) => {
      const mx = gsap.quickTo(el, 'x', { duration: .5, ease: 'elastic.out(1,.4)' }), my = gsap.quickTo(el, 'y', { duration: .5, ease: 'elastic.out(1,.4)' });
      el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * .35); my((e.clientY - r.top - r.height / 2) * .35); });
      el.addEventListener('pointerleave', () => { mx(0); my(0); });
    });
    // 3D tilt
    $$('.tool, .ticket').forEach((el) => {
      const rx = gsap.quickTo(el, 'rotationX', { duration: .6 }), ry = gsap.quickTo(el, 'rotationY', { duration: .6 });
      gsap.set(el, { transformPerspective: 900 });
      el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - .5) * 6); rx(-((e.clientY - r.top) / r.height - .5) * 6); });
      el.addEventListener('pointerleave', () => { rx(0); ry(0); });
    });
  } else { $('#cursor').remove(); }

  /* ---------- runtime bar: progress, timecode, chapter ---------- */
  const prog = $('#prog'), tc = $('#tc'), chap = $('#chap');
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => {
    gsap.set(prog, { scaleX: s.progress });
    const sec = s.progress * 214; // a 3:34 "runtime"
    tc.textContent = `00:${two(sec / 60)}:${two(sec % 60)}:${two((sec * 24) % 24)}`;
  } });
  $$('[data-chap]').forEach((sec) => ScrollTrigger.create({ trigger: sec, start: 'top 55%', end: 'bottom 55%', onToggle: (s) => { if (s.isActive) chap.textContent = sec.dataset.chap; } }));

  /* ---------- intro: film leader 3-2-1, then the hero comes up ---------- */
  const leader = $('#leader');
  const heroIn = () => {
    const tl = gsap.timeline();
    tl.from('.h-name span', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .12 })
      .from('.sheet', { scale: 1.3, opacity: 0, duration: 1.6, ease: 'expo.out' }, 0)
      .from('.h-kicker span, .h-hint', { opacity: 0, y: 12, stagger: .06, duration: .6 }, .3)
      .from('.h-left > *, .h-quotes li', { opacity: 0, y: 26, stagger: .07, duration: .8, ease: 'power3.out' }, .4);
  };
  let seen = false; try { seen = !!sessionStorage.getItem('nb-seen'); sessionStorage.setItem('nb-seen', 1); } catch (e) {}
  if (reduce || seen) { leader.remove(); if (!reduce) heroIn(); }
  else {
    if (lenis) lenis.stop();
    const n = $('#leaderN'), tl = gsap.timeline({ onComplete: () => { leader.remove(); if (lenis) lenis.start(); } });
    [3, 2, 1].forEach((v, i) => {
      tl.call(() => { n.textContent = v; }, null, i * .5)
        .fromTo('#sweep', { strokeDashoffset: 251.3 }, { strokeDashoffset: 0, duration: .5, ease: 'none' }, i * .5);
    });
    tl.to(leader, { clipPath: 'inset(50% 0 50% 0)', duration: .7, ease: 'expo.inOut' }, 1.5)
      .call(heroIn, null, 1.75);
    leader.addEventListener('click', () => tl.progress(1));
  }

  // hero: the wall drifts slowly and leans away from the cursor; on scroll it pushes in and the name lifts away
  if (!reduce) {
    gsap.set(sheetIn, { xPercent: -50, yPercent: -50, rotation: -9 });
    gsap.to(sheetIn, { y: -320, x: -140, duration: 40, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    const px = gsap.quickTo('.sheet', 'x', { duration: 1.2, ease: 'power3' }), py = gsap.quickTo('.sheet', 'y', { duration: 1.2, ease: 'power3' });
    if (!touch) hero.addEventListener('pointermove', (e) => { px((e.clientX / innerWidth - .5) * -40); py((e.clientY / innerHeight - .5) * -30); });
    const st = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
    gsap.to('.sheet', { scale: 1.25, ease: 'none', scrollTrigger: st });
    gsap.to('.h-name', { yPercent: -40, opacity: 0, ease: 'none', scrollTrigger: st });
    gsap.to('.h-foot, .h-kicker, .h-hint', { opacity: 0, ease: 'none', scrollTrigger: { ...st, end: '40% top' } });
  }

  /* ---------- marquee driven by scroll speed ---------- */
  $$('.mq').forEach((mq) => {
    const inn = $('.mq-in', mq); mq.appendChild(inn.cloneNode(true));
    const rev = mq.classList.contains('rev');
    const tw = gsap.fromTo($$('.mq-in', mq), { xPercent: rev ? -100 : 0 }, { xPercent: rev ? 0 : -100, duration: 26, ease: 'none', repeat: -1 });
    if (reduce) tw.pause();
    mq._tw = tw;
  });
  if (!reduce) {
    const skew = gsap.quickTo('.mq-in', 'skewX', { duration: .4 });
    ScrollTrigger.create({ trigger: '.marquee', start: 'top bottom', end: 'bottom top', onUpdate: (s) => {
      const v = s.getVelocity() / 300;
      skew(gsap.utils.clamp(-14, 14, -v));
      $$('.mq').forEach((mq) => gsap.to(mq._tw, { timeScale: 1 + Math.min(Math.abs(v), 6), duration: .2, overwrite: true, onComplete: () => gsap.to(mq._tw, { timeScale: 1, duration: 1 }) }));
    } });
  }

  if (reduce) return;

  /* ---------- statement: words light up ---------- */
  const say = SplitText.create('#say', { type: 'words', wordsClass: 'word', aria: 'none' });
  gsap.to(say.words, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '#say', start: 'top 80%', end: 'bottom 50%', scrub: true } });

  /* ---------- headings: letters rise out of a mask ---------- */
  $$('.split-chars').forEach((h) => {
    const sp = SplitText.create(h, { type: 'chars,lines', mask: 'lines' });
    gsap.from(sp.chars, { yPercent: 110, rotation: 6, duration: 1, ease: 'expo.out', stagger: .025, scrollTrigger: { trigger: h, start: 'top 85%' } });
  });

  /* ---------- the work reel ---------- */
  const track = $('#track'), panels = $$('.panel');
  const counters = (root, opts) => $$('[data-n]', root).forEach((b) => {
    const o = { v: 0 }, n = +b.dataset.n, d = +b.dataset.d, s = b.dataset.s;
    gsap.to(o, { v: n, duration: 1.6, ease: 'power2.out', scrollTrigger: opts, onUpdate: () => { b.textContent = o.v.toFixed(d) + s; } });
  });
  const titles = panels.map((p) => SplitText.create($('.p-title', p), { type: 'words,lines', mask: 'lines', linesClass: 'line' }));

  const mm = gsap.matchMedia();
  mm.add('(min-width: 961px)', () => {
    const dist = () => track.scrollWidth - innerWidth;
    const reel = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.reel-pin', pin: true, scrub: 1, start: 'top top', end: () => '+=' + dist(), invalidateOnRefresh: true } });
    panels.forEach((p, i) => {
      const ca = i === 0 ? { trigger: '.reel-pin', start: 'top 70%' } : { trigger: p, containerAnimation: reel, start: 'left 85%' };
      gsap.from(titles[i].words, { yPercent: 110, duration: .9, ease: 'expo.out', stagger: .05, scrollTrigger: ca });
      gsap.from($$('.p-txt > p, .kpis, blockquote', p), { opacity: 0, y: 24, stagger: .06, duration: .7, scrollTrigger: ca });
      gsap.fromTo($('.p-num', p), { xPercent: 40 }, { xPercent: -30, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: reel, start: 'left right', end: 'right left', scrub: true } });
      if (i > 0) gsap.fromTo($('.p-media', p), { clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0%)', ease: 'none', scrollTrigger: { trigger: p, containerAnimation: reel, start: 'left 95%', end: 'left 35%', scrub: true } });
      const ss = $('.scrollshot', p);
      if (ss) gsap.to($$('img', ss), { yPercent: -66, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: reel, start: 'left 60%', end: 'right 40%', scrub: true } });
      if (i === 0) counters(p, { trigger: p, start: 'top 60%' });
    });
    gsap.from('.fan', { y: 160, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.reel-pin', start: 'top 70%' } });
    gsap.from('.devices .desk', { y: 80, opacity: 0, duration: 1, scrollTrigger: { trigger: '#s3', containerAnimation: reel, start: 'left 70%' } });
    gsap.from('.devices .phone', { y: 160, rotation: 8, opacity: 0, duration: 1.1, delay: .15, ease: 'expo.out', scrollTrigger: { trigger: '#s3', containerAnimation: reel, start: 'left 70%' } });
  });
  mm.add('(max-width: 960px)', () => {
    panels.forEach((p, i) => {
      gsap.from(titles[i].words, { yPercent: 110, duration: .9, ease: 'expo.out', stagger: .05, scrollTrigger: { trigger: p, start: 'top 75%' } });
      gsap.fromTo($('.p-media', p), { clipPath: 'inset(15% 15% 15% 15% round 18px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: p, start: 'top 95%', end: 'top 35%', scrub: true } });
      const ss = $('.scrollshot', p);
      if (ss) gsap.to($$('img', ss), { yPercent: -66, ease: 'none', scrollTrigger: { trigger: p, start: 'top 70%', end: 'bottom 30%', scrub: true } });
      if (i === 0) counters(p, { trigger: p, start: 'top 60%' });
    });
  });

  /* ---------- Vietnam fan: each slide takes a turn at the front ---------- */
  {
    $$('.fan5, .fan3').forEach((fan, n) => {
      const cards = $$('img', fan);
      let k = Math.floor(cards.length / 2), hov = false;
      const front = () => cards.forEach((c, i) => c.classList.toggle('front', i === k));
      front();
      fan.addEventListener('mouseenter', () => { hov = true; });
      fan.addEventListener('mouseleave', () => { hov = false; });
      setTimeout(() => setInterval(() => { if (!hov && !document.hidden) { k = (k + 1) % cards.length; front(); } }, 2200), n * 500);
    });
  }

  /* ---------- rolling credits ---------- */
  gsap.utils.toArray('.roll > *').forEach((el) => gsap.from(el, { opacity: 0, y: 40, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%' } }));

  /* ---------- creative wall: columns drift at different speeds ---------- */
  const cols = $$('.col');
  cols.forEach((c) => { $$('img', c).forEach((im) => c.appendChild(im.cloneNode())); });
  cols.forEach((c, i) => {
    const travel = () => c.scrollHeight - $('#cols').clientHeight;
    const up = i % 2 === 0;
    gsap.fromTo(c, { y: () => (up ? 0 : -travel()) }, { y: () => (up ? -travel() : 0), ease: 'none', scrollTrigger: { trigger: '#cols', start: 'top bottom', end: 'bottom top', scrub: .6, invalidateOnRefresh: true } });
  });
  gsap.from('#cols', { rotationX: 18, scale: .92, transformOrigin: '50% 0%', ease: 'none', scrollTrigger: { trigger: '#cols', start: 'top bottom', end: 'top 30%', scrub: true } });

  /* ---------- AI: a pipeline types itself out ---------- */
  {
    const term = $('#term');
    const lines = [
      ['$ ', 'k'], ['new video "why it worked"\n', ''],
      ['  script   ', ''], ['✓ drafted with Claude, rewritten by me\n', 'ok'],
      ['  voice    ', ''], ['✓ offline text-to-speech, no cloud credits\n', 'ok'],
      ['  visuals  ', ''], ['✓ Gemini stills + Higgsfield motion\n', 'ok'],
      ['  footage  ', ''], ['✓ my own a7 IV clips mixed in\n', 'ok'],
      ['  edit     ', ''], ['✓ timeline laid out, ready for my cut\n', 'ok'],
      ['\n$ ', 'k'], ['done in one evening ', '']
    ];
    let typed = false;
    ScrollTrigger.create({ trigger: term, start: 'top 75%', once: true, onEnter: () => {
      if (typed) return; typed = true;
      let html = '', li = 0, ci = 0;
      const step = () => {
        if (li >= lines.length) { term.innerHTML = html + '<span class="c"></span>'; return; }
        const [txt, cls] = lines[li];
        ci++;
        const part = txt.slice(0, ci);
        term.innerHTML = html + (cls ? `<span class="${cls}">${part}</span>` : part) + '<span class="c"></span>';
        if (ci >= txt.length) { html += cls ? `<span class="${cls}">${txt}</span>` : txt; li++; ci = 0; setTimeout(step, cls === 'ok' ? 260 : 30); }
        else setTimeout(step, cls === 'ok' ? 12 : 28);
      };
      step();
    } });
    gsap.from('.tool', { opacity: 0, y: 60, rotationX: -25, transformPerspective: 900, stagger: .12, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.tools', start: 'top 80%' } });
  }

  /* ---------- about ---------- */
  gsap.fromTo('.ab-pic img', { clipPath: 'inset(100% 0 0 0)', scale: 1.2 }, { clipPath: 'inset(0% 0 0 0)', scale: 1, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.about', start: 'top 70%' } });
  gsap.from('.facts div', { opacity: 0, x: -30, stagger: .06, duration: .7, scrollTrigger: { trigger: '.facts', start: 'top 85%' } });

  /* ---------- the end: letters react to the cursor ---------- */
  const endSplit = SplitText.create('#endH', { type: 'chars', charsClass: 'char' });
  gsap.from(endSplit.chars, { yPercent: 100, opacity: 0, rotation: () => gsap.utils.random(-30, 30), duration: 1.2, ease: 'expo.out', stagger: .04, scrollTrigger: { trigger: '#endH', start: 'top 85%' } });
  gsap.from('.ticket', { y: 80, rotationX: 12, opacity: 0, transformPerspective: 900, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.ticket', start: 'top 92%' } });
  if (!touch) {
    const chars = endSplit.chars.map((c) => ({ c, y: gsap.quickTo(c, 'y', { duration: .5, ease: 'power3' }), s: gsap.quickTo(c, 'scaleY', { duration: .5, ease: 'power3' }), col: c }));
    $('.end').addEventListener('pointermove', (e) => chars.forEach((o) => {
      const r = o.c.getBoundingClientRect(); const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const f = Math.max(0, 1 - Math.hypot(dx, dy) / 380);
      o.y(-f * 40); o.s(1 + f * .35); o.c.style.color = f > .55 ? 'var(--red)' : '';
    }));
    $('.end').addEventListener('pointerleave', () => chars.forEach((o) => { o.y(0); o.s(1); o.c.style.color = ''; }));
  }

  addEventListener('load', () => ScrollTrigger.refresh());
})();
