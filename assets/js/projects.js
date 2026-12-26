(() => {
  const C = window.CASES, $ = s => document.querySelector(s), ul = a => `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
  const ext = p => ['github', 'demo'].filter(k => p[k]).map(k => `<a class="ms-3" href="${p[k]}">${k === 'demo' ? 'Live Demo' : 'GitHub'}</a>`).join('');
  const root = $('#projects');
  root.innerHTML = `<h2>Things I've Built.</h2><p class="lead">Each project shows its status. Tick two or three to compare.</p><div class="row g-3">${C.map((p, i) => `
    <div class="col-md-6 col-xl-4"><article class="project"><div class="preview" aria-hidden="true">${p.title.split(' ').map(w => w[0]).join('')}</div>
    <p class="status">${p.status}</p><h3 class="h5">${p.title}</h3><p>${p.desc}</p><p class="small">${p.tech}</p>${ul(p.features)}
    <a class="btn btn-sm btn-accent" href="case.html?p=${i}">View Details</a>${ext(p)}
    <label class="d-block mt-2"><input type="checkbox" value="${i}"> Compare</label></article></div>`).join('')}</div>
    <div id="compare" class="table-responsive mt-4" aria-live="polite"></div>`;
  root.onchange = () => {
    const boxes = [...root.querySelectorAll('input')], on = boxes.filter(b => b.checked);
    boxes.forEach(b => b.disabled = !b.checked && on.length === 3);
    const pick = on.map(b => C[b.value]);
    const rows = [['Objective','objective'],['Technologies','tech'],['Architecture','architecture'],['Features','features'],['Integrations','integrations'],['Status','status']];
    $('#compare').innerHTML = pick.length < 2 ? '' : `<table class="table table-bordered"><thead><tr><th></th>${pick.map(p => `<th>${p.title}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(([n, k]) => `<tr><th>${n}</th>${pick.map(p => `<td>${[].concat(p[k]).join(', ')}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  };
})();
