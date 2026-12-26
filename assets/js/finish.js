(() => {
  const P = window.PORTFOLIO, C = window.CASES, $ = s => document.querySelector(s);
  const social = [['Download Resume', P.resume], ['View GitHub', P.github], ['Connect on LinkedIn', P.linkedin], ['Contact Developer', 'mailto:' + P.email]]
    .filter(l => l[1]).map(([t, u], i) => `<a class="btn ${i ? 'btn-outline-light' : 'btn-accent'} me-2 mb-2" href="${u}"${i ? '' : ' download'}>${t}</a>`).join('');
  const li = a => `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>`;

  // Recruiter Mode: key facts first
  $('#profile').innerHTML = `<h2>${P.name}</h2><p class="h5">${P.title}, ${P.location}</p><p class="lead">${P.summary}</p><p>${social}</p>
    <p><a href="mailto:${P.email}">${P.email}</a> | ${P.phones.map(n => `<a href="tel:+91${n}">+91 ${n}</a>`).join(' | ')}</p>
    <h3>Experience</h3><p><b>${P.role}</b>, ${P.company}<br>${P.period}</p>${li(P.duties)}
    <h3>Technical skills</h3><ul class="roles">${P.skills.map(s => `<li>${s}</li>`).join('')}</ul>
    <h3>Featured projects</h3>${li(C.map((p, i) => `<a href="case.html?p=${i}">${p.title}</a> (${p.status})`))}
    <h3>Education and certifications</h3>${li([...P.education, ...P.certifications, ...P.training])}`;
  const toggle = $('#recruiter');
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (a && a.hash !== '#main' && document.body.classList.contains('recruiter')) toggle.click();
  }, true);
  if (location.hash === '#recruiter') toggle.click();

  // Workflow
  const W = [['Requirement Analysis','Users, goals, constraints and acceptance criteria.'],['Architecture Planning','Choose plugin types, APIs and integration points.'],['Database Design','XMLDB tables, keys, indexes and upgrade steps.'],['PHP Development','Namespaced classes following Moodle coding style.'],['Moodle Integration','Capabilities, events, tasks and language strings.'],['Testing and Debugging','PHPUnit, Behat, developer debugging and role tests.'],['Deployment','Backup, staging check, upgrade and verification.'],['Maintenance','Logs, updates and compatibility with new releases.']];
  $('#journey').insertAdjacentHTML('beforebegin', `<section id="workflow" class="container"><h2>How I Engineer Moodle Solutions.</h2><div class="chips">${W.map((w, i) => `<button data-wf="${i}">${i + 1}. ${w[0]}</button>`).join('')}</div><p class="panel mt-3" aria-live="polite"></p></section>
    <section id="terminal" class="container"><h2>Explore My Developer Terminal.</h2><div class="term"><pre aria-live="polite">Type "help" and press Enter.\n</pre><label>ramjeet@portfolio:~$ <input autocomplete="off" spellcheck="false" aria-label="Terminal command"></label></div></section>`);
  const wf = $('#workflow');
  const stage = i => {
    wf.querySelector('.panel').textContent = W[i][1];
    wf.querySelectorAll('[data-wf]').forEach(b => b.setAttribute('aria-pressed', b.dataset.wf == i));
  };
  wf.onclick = e => { if (e.target.dataset.wf) stage(+e.target.dataset.wf); };
  stage(0);

  // Terminal
  const out = $('.term pre'), input = $('.term input'), history = [];
  const cmd = {
    help: () => 'help, about, skills, projects, experience, contact, clear',
    about: () => P.summary,
    skills: () => P.skills.join(', '),
    projects: () => C.map(p => `${p.title} [${p.status}]`).join('\n'),
    experience: () => `${P.role}, ${P.company} (${P.period})`,
    contact: () => [P.email, ...P.phones.map(n => '+91 ' + n), P.linkedin, P.github].filter(Boolean).join('\n')
  };
  let at = 0, queue = '', timer;
  const type = () => { out.textContent += queue.slice(0, 3); queue = queue.slice(3); out.scrollTop = out.scrollHeight; timer = queue ? setTimeout(type, 10) : null; };
  input.onkeydown = e => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      at = Math.max(0, Math.min(history.length, at + (e.key === 'ArrowUp' ? -1 : 1)));
      input.value = history[at] || '';
    }
    if (e.key !== 'Enter') return;
    const c = input.value.trim().toLowerCase(); input.value = '';
    if (!c) return;
    history.push(c); at = history.length;
    clearTimeout(timer); out.textContent += queue; queue = '';
    if (c === 'clear') { out.textContent = ''; return; }
    out.textContent += `$ ${c}\n`;
    queue = (Object.hasOwn(cmd, c) ? cmd[c]() : `Unknown command: ${c}. Type "help".`) + '\n';
    type();
  };

  // Contact
  const cats = ['Moodle Development','Custom Plugin Development','Moodle Migration','PHP Development','Payment Gateway Integration','Freelance Projects','Job Opportunities'];
  const field = (n, label, type, max) => `<label class="d-block mb-2">${label}<input class="form-control" name="${n}" type="${type}" maxlength="${max}" required></label>`;
  $('#contact').innerHTML = `<h2>Let's Build Something Great.</h2><p class="lead">Have an interesting Moodle project or PHP development opportunity? Let's connect and turn your ideas into reality.</p>
    <div class="row g-4"><form class="col-lg-7">${field('name','Name','text',80)}${field('email','Email','email',120)}${field('subject','Subject','text',120)}
    <label class="d-block mb-2">Inquiry category<select class="form-select" name="category">${cats.map(c => `<option>${c}</option>`).join('')}</select></label>
    <label class="d-block mb-2">Message<textarea class="form-control" name="message" rows="5" minlength="10" maxlength="3000" required></textarea></label>
    <input name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
    <button class="btn btn-accent">Send message</button><p class="mt-2" role="status"></p></form>
    <div class="col-lg-5"><p>${social}</p><p>${P.email}<br>${P.location}</p></div></div>`;
  const form = $('#contact form'), status = form.querySelector('[role=status]');
  form.onsubmit = async e => {
    e.preventDefault();
    const button = form.querySelector('button'); button.disabled = true; status.textContent = 'Sending...';
    try {
      const { token } = await (await fetch('backend/contact.php')).json();
      const body = new FormData(form); body.append('token', token);
      const res = await fetch('backend/contact.php', { method: 'POST', body }), data = await res.json();
      status.textContent = data.message;
      if (res.ok) form.reset();
    } catch (err) { status.textContent = `The form is unavailable. Please email ${P.email}.`; }
    button.disabled = false;
  };

  $('footer').insertAdjacentHTML('afterbegin', `<nav aria-label="Footer" class="chips mb-3">${P.nav.map(n => `<a class="me-3" href="#${n.toLowerCase().replace(/ /g, '-')}">${n}</a>`).join('')}<a href="${P.resume}" download>Resume</a></nav><p>${P.name}, ${P.title}</p>`);
})();
