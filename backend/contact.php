<?php
declare(strict_types=1);
session_start(['cookie_httponly' => true, 'cookie_samesite' => 'Strict']);
header('Content-Type: application/json');

function reply(int $code, array $data): never {
    http_response_code($code);
    echo json_encode($data);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $_SESSION['token'] ??= bin2hex(random_bytes(32));
    reply(200, ['token' => $_SESSION['token']]);
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    reply(405, ['message' => 'Method not allowed.']);
}
$post = fn(string $k): string => is_string($_POST[$k] ?? null) ? trim($_POST[$k]) : '';
if (empty($_SESSION['token']) || !hash_equals($_SESSION['token'], $post('token'))) {
    reply(403, ['message' => 'Session expired. Reload the page and try again.']);
}
if ($post('website') !== '') { // honeypot
    reply(200, ['message' => 'Thank you.']);
}
$line = fn(string $k): string => str_replace(["\r", "\n"], ' ', $post($k));
[$name, $email, $subject, $category, $message] = [$line('name'), $line('email'), $line('subject'), $line('category'), $post('message')];
$categories = ['Moodle Development', 'Custom Plugin Development', 'Moodle Migration', 'PHP Development',
    'Payment Gateway Integration', 'Freelance Projects', 'Job Opportunities'];
if ($name === '' || strlen($name) > 320 || !filter_var($email, FILTER_VALIDATE_EMAIL) || $subject === '' || strlen($subject) > 480
    || !in_array($category, $categories, true) || strlen($message) < 10 || strlen($message) > 12000) {
    reply(422, ['message' => 'Please check the form fields.']);
}
// One message per minute per IP address.
$stamp = sys_get_temp_dir() . '/contact_' . hash('sha256', $_SERVER['REMOTE_ADDR'] ?? '');
if (is_file($stamp) && time() - filemtime($stamp) < 60) {
    reply(429, ['message' => 'Please wait a minute before sending again.']);
}
touch($stamp);

$config = require __DIR__ . '/config.php';
require __DIR__ . '/PHPMailer/Exception.php';
require __DIR__ . '/PHPMailer/PHPMailer.php';
require __DIR__ . '/PHPMailer/SMTP.php';

try {
    if ($config['password'] === '') {
        throw new RuntimeException('SMTP password is not set in config.php');
    }
    $mail = new PHPMailer\PHPMailer\PHPMailer(true);
    $mail->isSMTP();
    $mail->Host = $config['host'];
    $mail->Port = $config['port'];
    $mail->SMTPSecure = $config['secure'];
    $mail->SMTPAuth = true;
    $mail->Username = $config['username'];
    $mail->Password = $config['password'];
    $mail->Timeout = 15;
    $mail->CharSet = 'UTF-8';
    $mail->setFrom($config['username'], 'Portfolio contact form'); // SMTP accounts must send as themselves
    $mail->addAddress($config['to']);
    $mail->addReplyTo($email, $name);
    $mail->Subject = '[Portfolio] ' . $category . ': ' . $subject;
    $mail->Body = "From: $name <$email>\n\n$message";
    $mail->send();
} catch (Throwable $e) {
    error_log('Contact form: ' . $e->getMessage()); // details stay on the server
    reply(500, ['message' => 'Could not send. Please email directly.']);
}
reply(200, ['message' => 'Message sent. Thank you.']);
