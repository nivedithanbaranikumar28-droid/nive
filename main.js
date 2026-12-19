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

  // carousel slides on its own every 3s; pauses on hover, touch or focus
  const autoplay = (el, step, ms) => {
    let t = null, held = false;
    const run = () => { if (!held && !document.hidden) step(); };
    const start = () => { if (!reduce && !t) t = setInterval(run, ms); };
    ['mouseenter', 'touchstart', 'focusin'].forEach((e) => el.addEventListener(e, () => { held = true; }, { passive: true }));
    ['mouseleave', 'touchend', 'focusout'].forEach((e) => el.addEventListener(e, () => { held = false; }, { passive: true }));
    new IntersectionObserver(([e]) => { if (e.isIntersecting) start(); else { clearInterval(t); t = null; } }, { threshold: .4 }).observe(el);
  };
  autoplay(car.closest('.scene') || car, () => go(cur + 1 >= slides.length ? 0 : cur + 1), 3000);

  // "My list" row: arrows + a gentle auto-slide
  const ml = $('#ml');
  const mlStep = (d) => {
    const w = ml.querySelector('.card').getBoundingClientRect().width + 14;
    const end = ml.scrollLeft + ml.clientWidth >= ml.scrollWidth - 4;
    ml.scrollTo({ left: d > 0 && end ? 0 : ml.scrollLeft + d * w, behavior: reduce ? 'auto' : 'smooth' });
  };
  $('#mlPrev').addEventListener('click', () => mlStep(-1));
  $('#mlNext').addEventListener('click', () => mlStep(1));
  if (ml.scrollWidth > ml.clientWidth + 4) autoplay(ml.parentElement, () => mlStep(1), 3500);

  // film strips: tracking numbers
  ['#st1', '#st2'].forEach((id, k) => {
    const el = $(id); if (!el) return;
    let h = '';
    for (let i = 0; i < 40; i++) h += '<span>' + (k ? 'NB ' : 'REEL ') + String(i * 7 + 12).padStart(3, '0') + ' · ' + two(i % 24) + ':' + two((i * 13) % 60) + '</span>';
    el.innerHTML = h + h;
  });

  // side dots follow the section in view
  const dots = $$('.dots a');
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) dots.forEach((d) => d.classList.toggle('on', d.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  dots.forEach((d) => { const t = document.getElementById(d.getAttribute('href').slice(1)); if (t) io.observe(t); });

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
    gsap.from('.bill > :not(h1), .reviews > *', { opacity: 0, y: 20, duration: .8, stagger: .06, delay: 1.1 });
    gsap.from('.mylist .card', { opacity: 0, x: 60, duration: .9, stagger: .06, ease: 'power3.out', delay: 1.3 });
    gsap.to('#bg', { scale: 1, duration: 2.6, ease: 'power2.out' });
    gsap.to('#bg', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    // film strips move opposite ways with scroll
    $$('.st').forEach((el) => {
      const rev = el.classList.contains('rev');
      gsap.fromTo(el, { xPercent: rev ? -30 : 0 }, { xPercent: rev ? 0 : -30, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    // statement lights up word by word
    const say = $('#say');
    if (say) {
      say.innerHTML = say.textContent.split(' ').map((w) => '<span class="w">' + w + '</span>').join(' ');
      gsap.to('#say .w', { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: say, start: 'top 80%', end: 'bottom 45%', scrub: true } });
    }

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
