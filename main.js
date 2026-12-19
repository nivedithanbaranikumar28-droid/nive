{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // running timecode in the header
  const tc = $('#tc'), t0 = performance.now();
  const two = (n) => String(n).padStart(2, '0');
  const tick = () => {
    const s = (performance.now() - t0) / 1000;
    tc.textContent = `00:${two(Math.floor(s / 60))}:${two(Math.floor(s % 60))}:${two(Math.floor((s * 24) % 24))}`;
    requestAnimationFrame(tick);
  };
  if (!reduce) tick();

  // carousel buttons + counter
  const car = $('#car'), slides = $$('img', car), carN = $('#carN');
  let cur = 0;
  const go = (i) => {
    cur = Math.max(0, Math.min(slides.length - 1, i));
    car.scrollTo({ left: slides[cur].offsetLeft - car.clientWidth / 2 + slides[cur].clientWidth / 2, behavior: reduce ? 'auto' : 'smooth' });
    carN.textContent = `${cur + 1} / ${slides.length}`;
  };
  $('#carPrev').addEventListener('click', () => go(cur - 1));
  $('#carNext').addEventListener('click', () => go(cur + 1));
  car.addEventListener('scroll', () => {
    const mid = car.scrollLeft + car.clientWidth / 2;
    let best = 0;
    slides.forEach((s, i) => { if (Math.abs(s.offsetLeft + s.clientWidth / 2 - mid) < Math.abs(slides[best].offsetLeft + slides[best].clientWidth / 2 - mid)) best = i; });
    cur = best; carN.textContent = `${cur + 1} / ${slides.length}`;
  }, { passive: true });

  // creative wall filters
  $$('.filters button').forEach((b) => b.addEventListener('click', () => {
    $$('.filters button').forEach((x) => x.classList.toggle('on', x === b));
    const f = b.dataset.f;
    $$('#masonry figure').forEach((fig) => fig.classList.toggle('off', f !== 'all' && fig.dataset.k !== f));
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }));

  // lightbox
  const box = $('#lightbox'), boxImg = $('img', box);
  const open = (img) => { boxImg.src = img.src; boxImg.alt = img.alt; box.hidden = false; $('button', box).focus(); };
  const close = () => { box.hidden = true; };
  $$('.zoomable').forEach((img) => img.addEventListener('click', () => open(img)));
  box.addEventListener('click', close);
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
    if (!box.hidden) return;
    const r = car.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) {
      if (e.key === 'ArrowRight') go(cur + 1);
      if (e.key === 'ArrowLeft') go(cur - 1);
    }
  });

  if (!window.gsap || reduce) {
    const bars = $('#bars'); if (bars) bars.remove();
  } else {
    gsap.registerPlugin(ScrollTrigger);

    // letterbox opens, name rises
    gsap.to('#bars i:first-child', { yPercent: -100, duration: 1.2, ease: 'power3.inOut', delay: .15 });
    gsap.to('#bars i:last-child', { yPercent: 100, duration: 1.2, ease: 'power3.inOut', delay: .15, onComplete: () => $('#bars').remove() });
    gsap.from('.hl', { y: 110, opacity: 0, duration: 1.1, ease: 'power4.out', stagger: .14, delay: .7 });
    gsap.from('.hero-sub, .hero-in > .tc', { opacity: 0, y: 20, duration: .8, delay: 1.2 });
    gsap.to('#bg', { scale: 1, duration: 2.6, ease: 'power2.out' });
    gsap.to('#bg', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    // two rows of work drifting in opposite directions, nudged by scroll
    $$('.reelstrip .row').forEach((row) => {
      const tr = $('.tr', row); tr.innerHTML += tr.innerHTML;
      const dir = +row.dataset.dir;
      gsap.fromTo(tr, { xPercent: dir < 0 ? 0 : -50 }, { xPercent: dir < 0 ? -50 : 0, duration: 40, ease: 'none', repeat: -1 });
    });

    // counters
    $$('[data-n]').forEach((b) => {
      const o = { v: 0 }, n = +b.dataset.n, d = +b.dataset.d, s = b.dataset.s || '';
      gsap.to(o, { v: n, duration: 1.6, ease: 'power2.out', scrollTrigger: { trigger: b, start: 'top 90%' }, onUpdate: () => { b.textContent = o.v.toFixed(d) + s; } });
    });

    // stacking scenes on desktop
    const mm = gsap.matchMedia();
    mm.add('(min-width: 961px)', () => {
      const scenes = $$('.scene');
      scenes.forEach((s, i) => {
        s.style.zIndex = i + 1;
        if (i === scenes.length - 1) return;
        gsap.fromTo(s, { scale: 1, filter: 'brightness(1)' }, { scale: .95, filter: 'brightness(.6)', ease: 'none',
          scrollTrigger: { trigger: scenes[i + 1], start: 'top bottom', end: 'top 76px', scrub: true } });
      });
      return () => scenes.forEach((s) => { s.style.zIndex = ''; });
    });
    // images inside each scene ease from a slight zoom as the scene arrives
    $$('.scene .pic').forEach((p) => gsap.fromTo(p.querySelectorAll('img'), { scale: 1.08 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: p.closest('.scene'), start: 'top bottom', end: 'top 76px', scrub: true } }));

    // wall, AI, credits, end
    ScrollTrigger.batch('#masonry figure', { start: 'top 92%', onEnter: (els) => gsap.from(els, { y: 50, opacity: 0, stagger: .06, duration: .8, ease: 'power3.out' }) });
    gsap.from('.reel div', { opacity: 0, y: 40, stagger: .1, duration: .8, scrollTrigger: { trigger: '.reel', start: 'top 85%' } });
    gsap.from('.portrait', { clipPath: 'inset(100% 0 0 0)', duration: 1.3, ease: 'power3.out', scrollTrigger: { trigger: '.credits', start: 'top 70%' } });
    gsap.from('#roll div', { opacity: 0, y: 24, stagger: .07, duration: .6, scrollTrigger: { trigger: '#roll', start: 'top 85%' } });
    gsap.from('.end h2', { scale: .7, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.end', start: 'top bottom', end: 'center center', scrub: true } });
  }
}
