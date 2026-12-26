(() => {
  const $ = s => document.querySelector(s);
  const press = (root, attr, val) => root.querySelectorAll(`[data-${attr}]`).forEach(b => b.setAttribute('aria-pressed', b.dataset[attr] == val));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const chips = (attr, names) => `<div class="chips mb-3">${names.map((n, i) => `<button data-${attr}="${i}" aria-pressed="false">${n}</button>`).join('')}</div>`;
  const chain = n => Array.from({ length: n - 1 }, (_, i) => [i, i + 1]);
  const snake = i => [(Math.floor(i / 3) % 2 ? 1 - i % 3 : i % 3 - 1) * 4.5, 3 - Math.floor(i / 3) * 3, i % 2];

  // Architecture explorer: [name, responsibility, data flow, security boundary, technologies, consideration]
  const L = [
    ['Frontend','Renders pages and collects input.','Sends HTTP requests to PHP.','Untrusted: the browser can be altered.','HTML, CSS, JavaScript, Bootstrap','Escape output and keep it accessible.'],
    ['PHP Application','Handles requests and routing.','Passes requests into Moodle.','Sessions and input cleaning start here.','PHP, web server','Use required_param with a PARAM type.'],
    ['Moodle Core','Users, courses, roles, events.','Calls plugins through APIs and events.','require_login and capabilities.','Moodle APIs','Avoid core edits.'],
    ['Custom Plugin','Site-specific features.','Reacts to events and calls services.','Own capabilities and sesskey checks.','Plugin APIs, scheduled tasks','Version every upgrade step.'],
    ['MySQL Database','Structured records.','Read and written through $DB.','Reachable only from the server.','MySQL, XMLDB','Use placeholders and indexes.'],
    ['Moodledata','Uploaded files, cache and sessions.','Accessed through the File API.','Must sit outside the web root.','File system','Back it up with the database.'],
    ['External REST APIs','Exchange data with other systems.','JSON over HTTPS.','Tokens and TLS.','REST, webhooks','Set timeouts and retries.'],
    ['Third-Party Services','Payments, email and similar.','Callbacks return to the plugin.','Verify signatures.','Gateways, SMTP','Plan for outages.']
  ];
  const a = $('#architecture'); let adv = true, layer = 0;
  a.innerHTML = `<h2>Understanding the Complete Architecture.</h2><button class="btn btn-sm btn-outline-info mb-3" id="adv" aria-pressed="true">Advanced view</button>
    <div class="row g-3"><div class="col-md-5 files">${L.map((l, i) => `<button data-l="${i}">${i ? '↓ ' : ''}${l[0]}</button>`).join('')}</div><div class="col-md-7"><div class="panel" aria-live="polite"></div></div></div>`;
  const show = () => {
    const [n, r, f, s, t, c] = L[layer]; press(a, 'l', layer);
    a.querySelector('.panel').innerHTML = `<h3 class="h5">${n}</h3><p>${r}</p>` + (adv ? `<p><b>Data flow:</b> ${f}</p><p><b>Security boundary:</b> ${s}</p><p><b>Technologies:</b> ${t}</p><p><b>Consideration:</b> ${c}</p>` : '');
  };
  a.onclick = e => {
    if (e.target.dataset.l) layer = +e.target.dataset.l;
    if (e.target.id === 'adv') { adv = !adv; e.target.setAttribute('aria-pressed', adv); }
    show();
  };
  show();

  // Event-to-API simulator
  const W = [['User Action','A person does something in Moodle.'],['Event Trigger','Moodle fires an event object.'],['Event Observer','The callback in db/events.php runs.'],['Plugin Processing','The plugin queues the record.'],['Data Mapping','Moodle fields are renamed for the target system.'],['Validation','Required values are checked.'],['API Request','A scheduled task sends JSON over HTTPS.'],['Response Handling','2xx marks success; errors are retried.'],['Logging','Each attempt is recorded.']];
  const E = [['user_created', { userid: 1024, username: 'demo_user' }], ['user_enrolment_created', { userid: 1024, courseid: 12 }], ['course_completed', { userid: 1024, courseid: 12 }]];
  const api = $('#api-integration'); let ev = 0, run = 0;
  api.innerHTML = `<h2>From Moodle Event to External API.</h2><p class="lead">Simulation only. No request leaves your browser.</p><canvas class="graph" aria-hidden="true"></canvas>
    <p class="step panel my-2">Pick a workflow step, or run a simulation.</p>${chips('w', W.map(w => w[0]))}
    <h3 class="h6">Example event</h3>${chips('e', E.map(e => e[0]))}<div class="row g-3"><div class="col-md-6">Event payload<pre class="panel in"></pre></div><div class="col-md-6">Mapped JSON<pre class="panel out"></pre></div></div>
    <button class="btn btn-accent" data-go="ok">Simulate success</button> <button class="btn btn-outline-light" data-go="fail">Simulate failure</button><pre class="panel mt-3 log" aria-live="polite">Log is empty.</pre>`;
  const step = i => { graph.select(i); press(api, 'w', i); api.querySelector('.step').textContent = `${W[i][0]}: ${W[i][1]}`; };
  const graph = createGraph(api.querySelector('canvas'), W.map((w, i) => ({ name: w[0], color: 0x8B5CF6, pos: snake(i) })), chain(9), step);
  const pick = i => {
    ev = i; run++; press(api, 'e', i);
    const [name, d] = E[i];
    api.querySelector('.in').textContent = JSON.stringify({ event: name, ...d, action: 'sync' }, null, 2);
    api.querySelector('.out').textContent = JSON.stringify({ type: name, externalId: 'moodle-' + d.userid, data: d }, null, 2);
    api.querySelector('.log').textContent = 'Log is empty.';
  };
  api.onclick = async e => {
    const d = e.target.dataset;
    if (d.w) step(+d.w);
    if (d.e) pick(+d.e);
    if (!d.go) return;
    const id = ++run, log = api.querySelector('.log'); log.textContent = '';
    const add = t => log.textContent += t + '\n';
    for (let i = 0; i < 9; i++) {
      step(i); add(`[step ${i + 1}] ${W[i][0]}`); await wait(350); if (id !== run) return;
      if (i !== 7) continue;
      if (d.go === 'ok') { add('201 Created {"status":"success"}'); continue; }
      for (const delay of [1, 5, 15]) { add(`503 {"status":"error"}; retry after ${delay} min (time compressed)`); await wait(600); if (id !== run) return; }
      add('Final attempt failed. Record stays queued for review.');
    }
  };
  pick(0);

  // Payment simulator
  const S = ['Student','Course Selection','Checkout','Payment Gateway','Server Verification','Webhook Processing','Moodle Enrollment','Confirmation'];
  const pay = $('#payment-integration'); let job = 0, count = 0;
  pay.innerHTML = `<h2>Connecting Learning with Payments.</h2><p class="lead">I have worked on payment gateway integration. This demo uses made-up data: no money moves and no keys are used.</p>
    <p>Concepts: Razorpay, Stripe, PayPal and REST providers; checkout, server verification, webhooks, idempotent transaction handling, refunds (reverse the payment, then review access) and audit logs.</p>
    <ol class="pipe">${S.map(s => `<li>${s}</li>`).join('')}</ol>
    <label class="me-2">Provider (simulated) <select class="form-select"><option>Razorpay</option><option>Stripe</option><option>PayPal</option></select></label><br>
    <button class="btn btn-accent mt-2" data-p="success">Successful payment</button> <button class="btn btn-outline-light mt-2" data-p="failed">Failed payment</button> <button class="btn btn-outline-light mt-2" data-p="pending">Pending payment</button>
    <div class="table-responsive mt-3"><table class="table"><thead><tr><th>Transaction ID</th><th>Provider</th><th>Amount</th><th>Status</th><th>Timestamp</th><th>Enrollment</th></tr></thead><tbody></tbody></table></div><pre class="panel plog" aria-live="polite">Choose a scenario.</pre>`;
  pay.onclick = async e => {
    const kind = e.target.dataset.p; if (!kind) return;
    const id = ++job, log = pay.querySelector('.plog'), li = [...pay.querySelectorAll('.pipe li')];
    pay.querySelectorAll('tbody tr').forEach(r => { if (r.cells[3].textContent === 'Processing') r.cells[3].textContent = 'Cancelled'; });
    const row = pay.querySelector('tbody').insertRow(0);
    [`SIM-${String(++count).padStart(4, '0')}`, pay.querySelector('select').value, '₹499 (demo)', 'Processing', new Date().toLocaleTimeString(), 'Not enrolled'].forEach(v => row.insertCell().textContent = v);
    log.textContent = ''; li.forEach(x => x.className = '');
    const go = async (i, text, bad) => { await wait(450); if (id !== job) return false; li[i].className = bad ? 'bad' : 'done'; log.textContent += text + '\n'; return true; };
    const set = (status, enrol) => { row.cells[3].textContent = status; if (enrol) row.cells[5].textContent = enrol; };
    for (let i = 0; i < 3; i++) if (!await go(i, S[i] + ' complete')) return;
    if (kind === 'failed') { if (await go(3, 'Gateway rejected the payment. Error recorded, enrollment blocked. You can retry.', true)) set('Failed'); return; }
    if (!await go(3, kind === 'pending' ? 'Gateway reports pending' : 'Gateway confirms payment')) return;
    if (kind === 'pending') { set('Pending'); if (!await go(5, 'Webhook received later: captured') || !await go(4, 'Signature and amount verified on server')) return; }
    else if (!await go(4, 'Signature and amount verified on server') || !await go(5, 'Webhook matches; already processed once only')) return;
    set('Verified');
    if (!await go(6, 'Enrollment activated')) return;
    set('Success', 'Enrolled'); await go(7, 'Confirmation shown');
  };
})();
