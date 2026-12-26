(() => {
  const $ = s => document.querySelector(s);
  const buttons = (attr, names) => `<div class="chips mb-3">${names.map((n, i) => `<button data-${attr}="${i}">${n}</button>`).join('')}</div>`;
  const mark = (root, attr, i) => root.querySelectorAll(`[data-${attr}]`).forEach(b => b.setAttribute('aria-pressed', b.dataset[attr] == i));
  const tabs = (root, attr, show) => {
    const go = i => { mark(root, attr, i); show(i); };
    root.addEventListener('click', e => { if (e.target.dataset[attr]) go(+e.target.dataset[attr]); });
    go(0);
  };

  // [title, explanation, code, expected output]
  const X = [
    ['Classes and objects','A class bundles data with behaviour.',String.raw`class Course {
    public function __construct(private string $name) {}
    public function title(): string { return $this->name; }
}
echo (new Course('PHP Basics'))->title();`,'PHP Basics'],
    ['Inheritance','A child class reuses and overrides its parent.',String.raw`class User { public function role(): string { return 'user'; } }
class Teacher extends User { public function role(): string { return 'teacher'; } }
echo (new Teacher())->role();`,'teacher'],
    ['Interfaces','A contract that different classes can fulfil.',String.raw`interface Gateway { public function name(): string; }
class DemoGateway implements Gateway { public function name(): string { return 'demo'; } }
echo (new DemoGateway())->name();`,'demo'],
    ['Traits','Shares methods between unrelated classes.',String.raw`trait Logs { public function log(string $m): string { return "[log] $m"; } }
class Sync { use Logs; }
echo (new Sync())->log('started');`,'[log] started'],
    ['Exception handling','Handle failures explicitly.',String.raw`try {
    throw new InvalidArgumentException('Missing user id');
} catch (InvalidArgumentException $e) {
    echo $e->getMessage();
}`,'Missing user id'],
    ['PDO and MySQL','Prepared statements keep data apart from SQL.',String.raw`$pdo = new PDO($dsn, $dbuser, $dbpass, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
$stmt = $pdo->prepare('SELECT name FROM users WHERE id = ?');
$stmt->execute([7]);
echo $stmt->fetchColumn();`,'The name of user 7, for example: demo_user'],
    ['REST API call','Set a timeout and check the status code.',String.raw`$ch = curl_init('https://api.example.com/users');
curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 10]);
$body = curl_exec($ch);
echo curl_getinfo($ch, CURLINFO_HTTP_CODE);`,'200 on success (illustrative URL)'],
    ['Input validation','Reject bad input before using it.',String.raw`$email = filter_var('not-an-email', FILTER_VALIDATE_EMAIL);
echo $email === false ? 'Invalid email' : $email;`,'Invalid email']
  ];
  const php = $('#php-playground');
  php.innerHTML = `<h2>PHP Engineering Playground.</h2><p class="lead">A code viewer: nothing is executed. Output is what the example is expected to print.</p>${buttons('x', X.map(x => x[0]))}<div class="panel"><p class="why"></p><pre tabindex="0"><code></code></pre><p class="mb-0">Expected output: <code class="out"></code></p></div>`;
  tabs(php, 'x', i => {
    const [, why, code, out] = X[i];
    php.querySelector('.why').textContent = why;
    php.querySelector('pre code').innerHTML = paintPHP(code);
    php.querySelector('.out').textContent = out;
  });

  // [title, why, insecure, secure]
  const C = [
    ['SQL injection','Input must never become part of the SQL text.',String.raw`$DB->get_records_sql("SELECT * FROM {user} WHERE username = '$name'");`,String.raw`$DB->get_records_sql('SELECT * FROM {user} WHERE username = ?', [$name]);`],
    ['Output escaping','Unescaped text can run script in another browser.',String.raw`echo $_GET['q'];`,String.raw`echo s(optional_param('q', '', PARAM_TEXT));`],
    ['CSRF','Another site must not trigger actions for a logged-in user.',String.raw`$DB->delete_records('local_example_queue', ['id' => $_GET['id']]);`,String.raw`require_login();
require_sesskey();
require_capability('local/example:manage', context_system::instance());
$DB->delete_records('local_example_queue', ['id' => required_param('id', PARAM_INT)]);`],
    ['Webhook signature','Anyone can post to a webhook URL.',String.raw`$event = json_decode(file_get_contents('php://input'));`,String.raw`$body = file_get_contents('php://input');
$expected = hash_hmac('sha256', $body, $secret);
if (!hash_equals($expected, $_SERVER['HTTP_X_RAZORPAY_SIGNATURE'] ?? '')) {
    http_response_code(400);
    exit;
}`],
    ['Secret management','Secrets in code end up in Git history.',String.raw`$apikey = 'hard-coded-key';`,String.raw`$apikey = get_config('local_example', 'apikey');`]
  ];
  $('#journey').insertAdjacentHTML('beforebegin', `<section id="security" class="container"></section><section id="troubleshooting" class="container"></section>`);
  const sec = $('#security');
  sec.innerHTML = `<h2>Security Is Part of Development.</h2>${buttons('k', C.map(c => c[0]))}<p class="why"></p><div class="row g-3"><div class="col-lg-6"><h3 class="h6">✗ Insecure</h3><pre class="panel" tabindex="0"><code></code></pre></div><div class="col-lg-6"><h3 class="h6">✓ Secure</h3><pre class="panel" tabindex="0"><code></code></pre></div></div>
    <p>Also: grant the least privilege needed, authenticate APIs with revocable tokens over HTTPS, and keep audit logs free of passwords and tokens.</p>`;
  tabs(sec, 'k', i => {
    sec.querySelector('.why').textContent = C[i][1];
    sec.querySelectorAll('code').forEach((el, j) => el.innerHTML = paintPHP(C[i][2 + j]));
  });

  // [issue, symptoms, causes, debugging, APIs, solution, prevention]
  const T = [
    ['Plugin installation','Upgrade page rejects the plugin.','Wrong folder or component name, unmet requires.','Read the error with developer debugging on.','version.php, $plugin->component','Match folder, component and version.','Test on a clean site.'],
    ['Missing capability','"You do not have permission" error.','Capability not defined or not assigned.','Check permissions in that context.','db/access.php, require_capability()','Define it and bump the version.','Test each role.'],
    ['Database error','Error writing to or reading from database.','Schema mismatch or bad query.','Read debug info; run the schema check.','$DB, db/upgrade.php','Add an upgrade step or fix the query.','Never edit tables by hand.'],
    ['Event observer','Observer never runs.','Typo in event name, caches not purged, no version bump.','Purge caches and log inside the callback.','db/events.php','Fix the mapping and upgrade.','Add a PHPUnit test.'],
    ['Cron failure','Tasks are overdue.','Cron not scheduled, disabled task, fatal error.','Run admin/cli/scheduled_task.php for the task.','\\core\\task\\scheduled_task','Fix the error and the server cron entry.','Monitor task logs.'],
    ['Theme compatibility','Broken layout after upgrade.','Old overrides or SCSS.','Switch to Boost and compare.','Renderers, Mustache templates','Update or remove overrides.','Override as little as possible.'],
    ['Upgrade error','Upgrade stops midway.','Unsupported path, old plugin, low server versions.','Run the CLI upgrade and read the output.','admin/cli/upgrade.php','Restore, fix the cause, rerun.','Rehearse on staging.'],
    ['API authentication','Invalid token or access denied.','Expired token, service disabled, missing capability.','Test in Postman and check service settings.','db/services.php, tokens','Enable the service and renew the token.','Rotate tokens on a schedule.'],
    ['Payment webhook','Paid but not enrolled.','Wrong URL or secret, timeout.','Check gateway delivery logs and server logs.','hash_hmac(), hash_equals()','Fix verification and replay the event once.','Make handling idempotent and reconcile daily.']
  ];
  const lab = $('#troubleshooting');
  lab.innerHTML = `<h2>Solving Real Development Challenges.</h2><p class="lead">Typical scenarios for practice, not client cases.</p>${buttons('t', T.map(t => t[0]))}<div class="panel" aria-live="polite"></div>`;
  tabs(lab, 't', i => {
    lab.querySelector('.panel').innerHTML = ['Symptoms','Possible causes','Debugging approach','Relevant APIs','Suggested solution','Prevention'].map((h, j) => `<p><b>${h}:</b> ${T[i][j + 1]}</p>`).join('');
  });
})();
