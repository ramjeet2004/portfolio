(() => {
  const P = window.PORTFOLIO, $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
  const slug = s => s.toLowerCase().replace(/ /g, '-');
  $$('[data-bind]').forEach(el => el.textContent = P[el.dataset.bind]);
  $('#year').textContent = new Date().getFullYear();
  $('#nav').innerHTML = P.nav.map(n => `<a href="#${slug(n)}">${n}</a>`).join('');
  $('#sections').innerHTML = P.nav.slice(1).map(n =>
    `<section id="${slug(n)}" class="container"><h2>${n}</h2><p class="lead">This section is still being built.</p></section>`).join('');
  $('#skilllist').innerHTML = P.skills.map(s => `<li>${s}</li>`).join('');

  $$('.resume').forEach(a => {
    if (P.resume) { a.href = P.resume; a.download = ''; }
    else { a.textContent = 'Resume coming soon'; a.classList.add('disabled'); a.setAttribute('aria-disabled', 'true'); }
  });
  const links = [['Email', P.email && 'mailto:' + P.email], ['LinkedIn', P.linkedin], ['GitHub', P.github]]
    .concat((P.phones || []).map(n => ['+91 ' + n, 'tel:+91' + n])).filter(l => l[1]).map(([t, u]) => `<a class="me-3" href="${u}">${t}</a>`).join('');
  $$('.links').forEach(el => el.innerHTML = links);

  const nav = $('#nav'), menu = $('#menu');
  const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); menu.textContent = open ? 'Close' : 'Menu'; };
  menu.onclick = () => setMenu(!nav.classList.contains('open'));
  nav.onclick = e => { if (e.target.matches('a')) setMenu(false); };
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  $('#recruiter').onclick = e => {
    const on = document.body.classList.toggle('recruiter');
    $('#profile').hidden = !on;
    e.target.setAttribute('aria-pressed', on);
    e.target.textContent = on ? 'Back to 3D view' : 'Recruiter Mode';
    scrollTo(0, 0);
  };

  const spy = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) $$('#nav a').forEach(a => a.classList.toggle('active', a.hash === '#' + en.target.id));
  }), { rootMargin: '-40% 0px -55% 0px' });
  $$('#home, #sections section').forEach(s => spy.observe(s));
})();
