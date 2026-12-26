(() => {
  const F = {
'version.php':['Version and installation','Moodle reads this to install the plugin and to detect upgrades.',String.raw`<?php
defined('MOODLE_INTERNAL') || die();
$plugin->component = 'local_example';
$plugin->version   = 2026122500;
$plugin->requires  = 2024100700; // Moodle 4.5`],
'settings.php':['Admin configuration','Adds a settings page under local plugins.',String.raw`<?php
defined('MOODLE_INTERNAL') || die();
if ($hassiteconfig) {
    $settings = new admin_settingpage('local_example', get_string('pluginname', 'local_example'));
    $settings->add(new admin_setting_configtext('local_example/endpoint',
        get_string('endpoint', 'local_example'), '', '', PARAM_URL));
    $ADMIN->add('localplugins', $settings);
}`],
'lib.php':['Callbacks','Holds functions Moodle calls by name, here to extend course navigation.',String.raw`<?php
defined('MOODLE_INTERNAL') || die();
function local_example_extend_navigation_course($navigation, $course, $context) {
    if (has_capability('local/example:view', $context)) {
        $url = new moodle_url('/local/example/index.php', ['id' => $course->id]);
        $navigation->add(get_string('pluginname', 'local_example'), $url);
    }
}`],
'db/install.xml':['Database installation','XMLDB definition of the tables created on install.',String.raw`<XMLDB PATH="local/example/db" VERSION="2026122500">
  <TABLES>
    <TABLE NAME="local_example_queue">
      <FIELDS>
        <FIELD NAME="id" TYPE="int" LENGTH="10" NOTNULL="true" SEQUENCE="true"/>
        <FIELD NAME="userid" TYPE="int" LENGTH="10" NOTNULL="true" SEQUENCE="false"/>
        <FIELD NAME="status" TYPE="int" LENGTH="1" NOTNULL="true" DEFAULT="0" SEQUENCE="false"/>
      </FIELDS>
      <KEYS><KEY NAME="primary" TYPE="primary" FIELDS="id"/></KEYS>
    </TABLE>
  </TABLES>
</XMLDB>`],
'db/access.php':['Access capabilities','Declares who may do what, by role archetype.',String.raw`<?php
defined('MOODLE_INTERNAL') || die();
$capabilities = [
    'local/example:view' => [
        'captype' => 'read',
        'contextlevel' => CONTEXT_COURSE,
        'archetypes' => ['manager' => CAP_ALLOW, 'editingteacher' => CAP_ALLOW],
    ],
];`],
'db/events.php':['Event observers','Maps a Moodle event to a callback.',String.raw`<?php
defined('MOODLE_INTERNAL') || die();
$observers = [[
    'eventname' => '\core\event\user_created',
    'callback'  => '\local_example\observer::user_created',
]];`],
'classes/observer.php':['Moodle database API','Queues the new user with $DB; sending happens later.',String.raw`<?php
namespace local_example;
class observer {
    public static function user_created(\core\event\user_created $event): void {
        global $DB;
        $DB->insert_record('local_example_queue', (object) ['userid' => $event->objectid, 'status' => 0]);
    }
}`],
'db/tasks.php':['Task schedule','Registers the scheduled task to run every five minutes.',String.raw`<?php
defined('MOODLE_INTERNAL') || die();
$tasks = [[
    'classname' => 'local_example\task\sync',
    'minute' => '*/5', 'hour' => '*', 'day' => '*', 'month' => '*', 'dayofweek' => '*',
]];`],
'classes/task/sync.php':['Scheduled task and external API','Runs from cron and posts queued users to the configured endpoint.',String.raw`<?php
namespace local_example\task;
class sync extends \core\task\scheduled_task {
    public function get_name(): string {
        return get_string('tasksync', 'local_example');
    }
    public function execute(): void {
        global $CFG, $DB;
        require_once($CFG->libdir . '/filelib.php');
        $url = get_config('local_example', 'endpoint');
        if (!$url) {
            return;
        }
        foreach ($DB->get_records('local_example_queue', ['status' => 0], 'id', '*', 0, 50) as $row) {
            $curl = new \curl();
            $curl->setHeader('Content-Type: application/json');
            $curl->post($url, json_encode(['userid' => (int) $row->userid]));
            $code = $curl->get_info()['http_code'] ?? 0;
            if ($code >= 200 && $code < 300) {
                $DB->set_field('local_example_queue', 'status', 1, ['id' => $row->id]);
            }
        }
    }
}`],
'lang/en/local_example.php':['Language strings','All visible text, so it can be translated.',String.raw`<?php
$string['pluginname'] = 'Example integration';
$string['endpoint'] = 'API endpoint';
$string['tasksync'] = 'Send queued users';
$string['example:view'] = 'View the example plugin';`]
  };
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const paint = code => code.split(/(\/\/ .*|'(?:\\.|[^'\\\n])*'|"[^"\n]*"|\$\w+|\b(?:namespace|class|extends|public|static|function|global|interface|trait|implements|use|try|catch|throw|private|echo|exit|if|foreach|return|new|defined|die)\b)/)
    .map((t, i) => i % 2 ? `<span class="${t[0] === '/' ? 'c' : t[0] === "'" || t[0] === '"' ? 's' : t[0] === '$' ? 'v' : 'k'}">${esc(t)}</span>` : esc(t)).join('');
  window.paintPHP = paint;
  const root = document.querySelector('#plugin-lab');
  root.innerHTML = `<h2>Inside My Plugin Lab.</h2><p class="lead">Educational example code. This is not connected to a Moodle installation. index.php is omitted.</p>
    <div class="row g-3"><div class="col-lg-3"><p class="mb-2">local/example/</p><div class="files">${Object.keys(F).map(f => `<button data-f="${f}">${f}</button>`).join('')}</div></div>
    <div class="col-lg-9"><div class="panel" aria-live="polite"><h3 class="h5"></h3><p></p><pre tabindex="0"><code></code></pre></div></div></div>`;
  const open = f => {
    const [title, why, code] = F[f];
    root.querySelector('h3').textContent = title;
    root.querySelector('.panel p').textContent = why;
    root.querySelector('code').innerHTML = paint(code);
    root.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === f));
  };
  root.onclick = e => { if (e.target.dataset.f) open(e.target.dataset.f); };
  open('version.php');
})();
