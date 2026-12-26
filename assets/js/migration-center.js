(() => {
  const root = document.querySelector('#moodle-migration');
  // Release minimums: confirm against each release's notes before a real project.
  const V = [['4.2','Current site','PHP 8.0 to 8.2; move to 8.1 or 8.2 before the next step'],['4.5','From 4.1.2+','PHP 8.1 to 8.3, MySQL 8.0 / MariaDB 10.6.7 / PostgreSQL 13'],['5.3','From 4.4+','PHP 8.3 or 8.4, MySQL 8.4 / MariaDB 11.4 / PostgreSQL 17']];
  // [stage, tasks, risk, validation, expected outcome]
  const S = [
    ['Legacy Assessment','Record version, plugins, themes and integrations.','Unknown core changes.','Compare code with a clean 4.2 copy.','Complete inventory.'],
    ['Backup and Audit','Back up database, moodledata, code and config.','Backup cannot be restored.','Checksums and a full restore test.','Proven recovery point.'],
    ['PHP and Database Compatibility','Plan server versions for each stage.','Current and next release need different PHP.','Moodle environment check.','Server plan per stage.'],
    ['Plugin and Theme Audit','Keep, replace or remove each one. Replace Classic-based themes.','Abandoned plugins, deprecated APIs.','Check a supported release exists per stage.','Compatibility list.'],
    ['Intermediate Version Planning','Fix the path 4.2, 4.5, 5.3.','Skipping a required step.','Check release notes.','Approved sequence.'],
    ['Staged Upgrades','On staging, upgrade one stage, run cron, fix issues. Use the public/ document root from 5.1.','Failed or slow upgrade step.','CLI logs, scheduled tasks and cron.','Each stage runs cleanly.'],
    ['Schema Validation','Check the database after each stage.','Schema drift.','admin/cli/check_database_schema.php','No unexplained differences.'],
    ['Data Reconciliation','Compare records and files with the source.','Silent data loss.','Counts, samples and file checks.','Differences explained or fixed.'],
    ['Functional Testing','Test roles, courses, quizzes, grades, authentication and payments.','Behaviour changes.','Integration and user acceptance tests.','Sign-off.'],
    ['Moodle 5.3','Final review on staging.','Open defects.','Go or no-go checklist.','Release candidate.'],
    ['Production Deployment','Maintenance mode, final backup, deploy, verify.','Downtime overrun.','Smoke tests and monitoring.','Live site, rollback ready.']
  ];
  const checks = ['Database backup taken','Moodledata backup taken','Code and config backup taken','Restore tested','Plugins audited','Themes audited','Deprecated APIs reviewed','Authentication and payments retested','Staging rehearsal passed','User acceptance signed off'];
  const data = [['Users',1200],['Courses',85],['Course categories',12],['Enrollments',5400],['Grades',18250],['Completion records',7300],['Assignments',240],['Submissions',3900],['Question bank items',2100],['Quiz attempts',8600],['Files',15400],['Moodledata references',15400]];
  const table = (head, rows) => `<div class="table-responsive"><table class="table table-sm"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  root.innerHTML = `<h2>Modernizing Moodle: Version 4.2 to 5.3.</h2><p class="lead">Legacy LMS to Modern Learning Platform. I have worked on Moodle upgrade implementation. The walkthrough below is an illustrative plan with sample data, not a record of a specific project. Zero data loss is the goal, and it has to be verified.</p>
    <h3 class="h5">Upgrade path</h3>${table(['Release','Upgrade from','Server notes'], V)}
    <h3 class="h5">Stage tracker</h3><div class="chips">${S.map((s, i) => `<button data-s="${i}">${i + 1}. ${s[0]}</button>`).join('')}</div><div class="panel my-3" aria-live="polite" id="stage"></div>
    <div class="row g-3"><div class="col-lg-6"><h3 class="h5">Checklist and compatibility</h3>${checks.map((c, i) => `<label class="d-block"><input type="checkbox" data-c="${i}"> ${c}</label>`).join('')}<progress class="w-100 mt-2" max="${checks.length}" value="0" aria-label="Checklist progress"></progress><p id="ready" role="status"></p></div>
    <div class="col-lg-6"><div class="panel"><h3 class="h5">Rollback plan</h3><p><b>Trigger:</b> failed smoke test, data mismatch or overrun of the time window.</p><ol><li>Keep maintenance mode on.</li><li>Restore code, database and moodledata from the same point in time.</li><li>Restore the previous PHP and database versions.</li><li>Verify logins and counts, then reopen.</li></ol></div></div></div>
    <h3 class="h5 mt-4">Before and after</h3>${table(['Area','Before (4.2)','After (5.3)'], [['PHP','8.0 to 8.2','8.3 or 8.4'],['Web root','Moodle folder','public/ folder'],['Themes','Boost or Classic','Boost-based (Classic removed)'],['Custom plugins','Built for 4.2','Updated and retested']])}
    <h3 class="h5">Data reconciliation</h3><button class="btn btn-outline-info" id="recon">Run simulated check</button><div id="result" aria-live="polite"></div>`;
  const $ = s => root.querySelector(s);
  const stage = i => {
    const [n, t, r, v, o] = S[i];
    $('#stage').innerHTML = `<h4 class="h5">${n}</h4><p><b>Tasks:</b> ${t}</p><p><b>Risk:</b> ${r}</p><p><b>Validation:</b> ${v}</p><p class="mb-0"><b>Expected outcome:</b> ${o}</p>`;
    root.querySelectorAll('[data-s]').forEach(b => b.setAttribute('aria-pressed', b.dataset.s == i));
  };
  const boxes = [...root.querySelectorAll('[data-c]')];
  const update = () => {
    const done = boxes.filter(b => b.checked).length;
    $('progress').value = done;
    $('#ready').textContent = done === boxes.length ? 'Ready for go/no-go review.' : `${done} of ${boxes.length} done. Not ready to deploy.`;
    try { localStorage.setItem('migration', JSON.stringify(boxes.map(b => b.checked))); } catch (e) {}
  };
  try { JSON.parse(localStorage.getItem('migration') || '[]').forEach((v, i) => { if (boxes[i]) boxes[i].checked = v; }); } catch (e) {}
  root.onchange = update;
  let fixed = false;
  root.onclick = e => {
    if (e.target.dataset.s) stage(+e.target.dataset.s);
    if (e.target.id !== 'recon') return;
    $('#result').innerHTML = '<p class="mt-2">Made-up sample figures.</p>' + table(['Record','Source','Target','Status'],
      data.map(([n, c]) => { const bad = !fixed && n === 'Submissions'; return [n, c, bad ? c - 3 : c, bad ? '✗ Investigate' : '✓ Match']; })) +
      `<p>${fixed ? 'Counts match. Still check samples and file contents.' : 'Mismatch found: deployment blocked. Investigate, then run again.'}</p>`;
    e.target.textContent = fixed ? 'Run simulated check' : 'Run again after fix';
    fixed = !fixed;
  };
  stage(0); update();
})();
