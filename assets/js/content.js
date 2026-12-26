(() => {
  const P = window.PORTFOLIO, $ = s => document.querySelector(s);
  const list = a => `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>`;

  $('#about').innerHTML = `<h2>Beyond Just Writing Code.</h2><div class="row g-4">
  <div class="col-lg-7"><p class="lead">${P.summary}</p>
  <h3>Focus</h3><p>Moodle customization, custom plugins, PHP applications, LMS integrations, database-driven features and external API communication.</p>
  <h3>How I approach problems</h3><p>Reproduce the issue, find the layer it lives in, prefer a plugin over a core change, and test before release.</p>
  <h3>Career objective</h3><p>To build scalable LMS solutions, contribute to impactful projects and keep growing as a PHP and Moodle developer.</p></div>
  <div class="col-lg-5"><div class="id-card"><div class="logo" aria-hidden="true">R</div><h3>${P.name}</h3><p>${P.title}</p><p>${P.company}<br>${P.period}</p><p>${P.location}</p></div></div></div>`;
  const card = $('.id-card');
  card.onpointermove = e => { const b = card.getBoundingClientRect(); card.style.transform = `perspective(700px) rotateY(${(e.clientX - b.left) / b.width * 14 - 7}deg) rotateX(${7 - (e.clientY - b.top) / b.height * 14}deg)`; };
  card.onpointerleave = () => card.style.transform = '';

  // Builds a canvas, an accessible button list (2D view) and an info panel.
  const explorer = (id, heading, groups, nodes, edges) => {
    const root = $('#' + id);
    root.innerHTML = `<h2>${heading}</h2><p class="lead">Drag to rotate. Select a node or a button to see details and connections.</p>
    <div class="row g-3"><div class="col-lg-8"><canvas class="graph" aria-hidden="true"></canvas>
    <button class="btn btn-sm btn-outline-light" data-z="-2">Zoom in</button> <button class="btn btn-sm btn-outline-light" data-z="2">Zoom out</button> <button class="btn btn-sm btn-outline-light" data-reset>Reset</button></div>
    <div class="col-lg-4"><div class="panel" aria-live="polite">Select a node to begin.</div></div></div>
    ${groups.map(([title, ids]) => `<h3 class="h6 mt-3">${title}</h3><div class="chips">${ids.map(i => `<button data-i="${i}" aria-pressed="false">${nodes[i].name}</button>`).join('')}</div>`).join('')}`;
    const panel = root.querySelector('.panel');
    const pick = i => {
      graph.select(i);
      root.querySelectorAll('[data-i]').forEach(b => b.setAttribute('aria-pressed', i === +b.dataset.i));
      if (i < 0) { panel.textContent = 'Select a node to begin.'; return; }
      const near = edges.filter(e => e.includes(i)).map(([a, b]) => nodes[a === i ? b : a].name);
      panel.innerHTML = `<h3 class="h5">${nodes[i].name}</h3><p>${nodes[i].text}</p><p><strong>Connected to:</strong> ${near.join(', ')}</p>` +
        (nodes[i].project != null ? `<p><strong>Showcase project:</strong> <a href="#projects">${P.projects[nodes[i].project]}</a></p>` : '');
    };
    const graph = createGraph(root.querySelector('canvas'), nodes, edges, pick);
    root.onclick = e => {
      const d = e.target.dataset;
      if (d.i) pick(+d.i);
      if (d.z && graph.zoom) graph.zoom(+d.z);
      if ('reset' in d) pick(-1);
    };
  };

  // Skills: [name, explanation, showcase project index]
  const S = {
    'Moodle': [['Plugin Development','Features packaged as plugins so core stays upgradeable.',0],['Local Plugins','local_ plugins hold site-specific logic that fits no other type.',2],['Report Plugins','report_ plugins present course or site data behind capabilities.'],['Events & Observers','Observers in db/events.php react to actions such as user_created.',2],['Moodle APIs','Data, access, form, output and external APIs.',2],['Theme Customization','Child themes of Boost using SCSS and renderer overrides.'],['Core Architecture','Core, subsystems and plugin types, and how they interact.'],['Iomad','Multi-tenant Moodle distribution for companies and departments.',0],['Authentication','auth_ plugins control how users sign in.'],['LMS Customization','Adapting workflows and screens to an organization.',0],['Database Development','XMLDB schemas, upgrade steps and the $DB API.'],['Upgrades & Migration','Planning and carrying out Moodle upgrades: compatibility checks, plugin audit, backups and data validation.']],
    'Backend': [['PHP','Server-side language behind Moodle and custom applications.',1],['PHP OOP','Namespaced classes, interfaces and traits.'],['MySQL','Relational storage, indexing and queries.',1],['REST APIs','Exchanging JSON with external systems.',2],['Webhooks','Receiving and verifying callbacks from other services.'],['Payment Gateways','Checkout, server-side verification, webhooks and enrollment after payment.'],['Database Design','Normalized tables, keys and constraints.',1],['Server Validation','Never trusting input from the browser.'],['MCP Integration','Connecting AI tools to systems through the Model Context Protocol.']],
    'Frontend': [['HTML5','Semantic, accessible markup.'],['CSS3','Layout and responsive styling.'],['JavaScript','Client-side behaviour.'],['Bootstrap 5','Component and grid framework used by Moodle themes.'],['AJAX','Updating a page without reloading it.'],['Responsive Design','Interfaces that work from phone to desktop.',1]],
    'Tools': [['Git & GitHub','Version control and collaboration.'],['VS Code','Editor and debugging.'],['Composer','PHP dependency management.'],['WAMP','Local Apache, MySQL and PHP stack.'],['Postman','Testing API requests.'],['Linux (basics)','Basic server and command line work.']]
  };
  const nodes = [], edges = [], groups = [], colors = [0x8B5CF6, 0x00D4FF, 0xF472B6, 0x34D399], centre = [[-4, 2, 0], [4, 2, 0], [-3.5, -2.5, 1], [3.5, -2.5, 1]];
  Object.entries(S).forEach(([g, items], k) => {
    const hub = nodes.push({ name: g, text: `${g} skills.`, color: colors[k], pos: centre[k], size: .5 }) - 1, ids = [hub];
    if (k) edges.push([0, hub]);
    items.forEach(([name, text, project], j) => {
      const a = j / items.length * Math.PI * 2;
      const i = nodes.push({ name, text, project, color: colors[k], pos: [centre[k][0] + Math.cos(a) * 2.2, centre[k][1] + Math.sin(a) * 1.8, centre[k][2] + Math.sin(a * 2) * 1.5] }) - 1;
      edges.push([hub, i]); ids.push(i);
    });
    groups.push([g, ids]);
  });
  explorer('skills', 'My Technical Universe.', groups, nodes, edges);

  const M = [
    ['Courses','Courses sit in categories and contain sections and activity modules (mod_ plugins). Users join through enrolment methods.'],
    ['Users','Accounts live in the user table. Roles assigned in a context grant capabilities.'],
    ['Enrollments','enrol_ plugins (manual, self, cohort, fee) create user_enrolments records linking users to courses.'],
    ['Plugins','Each plugin type has its own folder and a version.php. Files in db/ declare tables, capabilities and event observers.'],
    ['Reports','Report plugins and Report builder present data. Queries use $DB with placeholders, after a capability check.',],
    ['Analytics','The Analytics API runs models over course activity, for example to flag students at risk.'],
    ['Authentication','auth_ plugins handle sign-in, such as manual accounts, LDAP or OAuth 2.'],
    ['Payment Gateways','paygw_ plugins work with the payment subsystem. After the payment is verified server-side, the order is delivered, for example an enrol_fee enrollment.'],
    ['External APIs','db/services.php exposes web service functions protected by tokens. Outbound calls can use the Moodle curl class.'],
    ['Database','Schemas are defined in db/install.xml and changed in db/upgrade.php. Code uses the $DB API.'],
    ['Themes','Themes, usually based on Boost, control layout, SCSS and renderers.'],
    ['Notifications','The Message API sends notifications declared in db/messages.php by email, web or mobile.']
  ].map(([name, text], i) => {
    const y = 1 - (i + .5) / 6, rad = Math.sqrt(1 - y * y), a = i * 2.4;
    return { name, text, color: i % 2 ? 0x00D4FF : 0x8B5CF6, size: .4, pos: [Math.cos(a) * rad * 5, y * 4, Math.sin(a) * rad * 5] };
  });
  explorer('moodle-universe', 'Inside My Moodle Universe.', [['Modules (2D view)', M.map((m, i) => i)]], M,
    [[0,2],[1,2],[1,6],[7,2],[7,9],[3,0],[3,7],[3,6],[3,10],[4,9],[4,0],[5,0],[5,9],[8,3],[8,1],[9,1],[9,0],[10,0],[11,1],[11,2]]);

  const edu = `<h3>Education</h3>${list(P.education)}<h3>Certifications</h3>${list(P.certifications)}<h3>Training</h3>${list(P.training)}`;
  $('#contact').insertAdjacentHTML('beforebegin', `
  <section id="journey" class="container"><h2>My Development Journey.</h2><div class="timeline">
    <h3>${P.role}</h3><p>${P.company}<br>${P.period}</p>${list(P.duties)}</div>${edu}</section>
  <section id="resume" class="container"><h2>Resume Center</h2><p class="lead">${P.summary}</p>
    <a class="btn btn-accent" href="${P.resume}" download>Download PDF Resume</a>
    <p class="mt-3"><a href="#skills">Technical skills</a> | <a href="#journey">Employment and education</a></p>
    <h3>Featured projects</h3>${list(P.projects)}<h3>Contact</h3><p><a href="mailto:${P.email}">${P.email}</a><br>${P.phones.map(n => `<a href="tel:+91${n}">+91 ${n}</a>`).join('<br>')}<br>${P.location}</p></section>`);
})();
