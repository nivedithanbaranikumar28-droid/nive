// reveal on scroll
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  });
}, { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// click a work image to see it bigger
const box = document.getElementById('lightbox');
const boxImg = box.querySelector('img');
document.querySelectorAll('.grid img, .strip img, .eesan .shot, .eesan .phone').forEach((img) => {
  img.addEventListener('click', () => {
    boxImg.src = img.src;
    boxImg.alt = img.alt;
    box.hidden = false;
  });
});
box.addEventListener('click', () => { box.hidden = true; });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') box.hidden = true; });
