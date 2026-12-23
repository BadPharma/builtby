<?php
// Quote request handler: validates the form on the home page and emails it to the site owner.
// Nothing is stored except short-lived spam counters (IP addresses kept only as salted hashes).
// Settings: copy nothing; edit TO / FROM below. For local tests set the env var QUOTE_MAIL_FILE
// and the email is appended to that file instead of being sent.

declare(strict_types=1);

const TO = 'info@amalsolomons.com';
const FROM = 'quote@builtby.amalsolomons.com';   // must be an address on the site's own domain (SPF)
const LIMITS = [[5, 3600], [20, 86400]];          // per visitor: 5 an hour, 20 a day
const GLOBAL_LIMIT = [60, 3600];                  // everyone together: 60 an hour
const NEEDS = ['Fix a problem on my site', 'One-page site', 'Refresh my existing site',
    'Business website', 'Business website (up to five pages)', 'Online shop', 'Hosting for my site', 'Not sure yet'];
const CONTENT = ['Not sure', 'Yes, both', 'Some', 'No, I would like help'];

header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');

$wantsJson = stripos($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json') !== false;

function reply(bool $wantsJson, int $status, bool $ok, string $message): void
{
    http_response_code($status);
    if ($wantsJson) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => $ok, 'message' => $message]);
    } else {
        header('Content-Type: text/html; charset=utf-8');
        $m = htmlspecialchars($message, ENT_QUOTES, 'UTF-8');
        echo '<!DOCTYPE html><html lang="en-GB"><meta charset="utf-8"><link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" href="/favicon-white.ico" sizes="any" media="(prefers-color-scheme: dark)"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><meta name="viewport" content="width=device-width,initial-scale=1">'
           . '<title>Quote request</title><body style="font:1.1rem/1.6 Georgia,serif;max-width:36rem;margin:3rem auto;padding:0 1rem">'
           . '<p>' . $m . '</p><p><a href="index.html">Back to the site</a></p></body></html>';
    }
    exit;
}

function clean(string $v, int $max): string
{
    $v = trim(preg_replace('/[^\P{C}\n\t]/u', '', $v) ?? '');   // drop control characters except newline and tab
    return mb_substr($v, 0, $max);
}

function oneLine(string $v): string
{
    return trim(preg_replace('/\s+/', ' ', $v) ?? '');
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    reply($wantsJson, 405, false, 'Please use the form on the home page.');
}

// Spam traps: a hidden field real people never fill in, and a form submitted impossibly fast.
// Both get a normal-looking "thanks" so bots learn nothing.
if (($_POST['company_site'] ?? '') !== '') {
    reply($wantsJson, 200, true, 'Thanks. I have your request and aim to reply within two working days.');
}
$t = $_POST['t'] ?? '';
if ($t !== '' && ctype_digit($t) && (time() * 1000 - (int)$t) < 3000) {
    reply($wantsJson, 200, true, 'Thanks. I have your request and aim to reply within two working days.');
}

$name = oneLine(clean((string)($_POST['name'] ?? ''), 100));
$email = oneLine(clean((string)($_POST['email'] ?? ''), 200));
$biz = oneLine(clean((string)($_POST['biz'] ?? ''), 100));
$need = (string)($_POST['need'] ?? '');
$about = clean((string)($_POST['about'] ?? ''), 2000);
$url = oneLine(clean((string)($_POST['url'] ?? ''), 200));
$content = (string)($_POST['content'] ?? 'Not sure');
$when = oneLine(clean((string)($_POST['when'] ?? ''), 100));
$more = clean((string)($_POST['more'] ?? ''), 1500);

if ($name === '' || $about === '' || !in_array($need, NEEDS, true)) {
    reply($wantsJson, 400, false, 'Please fill in your name, what you need and what your business does.');
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    reply($wantsJson, 400, false, 'Please check your email address.');
}
if ($url !== '' && !preg_match('#^https?://[^\s]+$#i', $url)) {
    reply($wantsJson, 400, false, 'Please start the website address with https://');
}
if (!in_array($content, CONTENT, true)) {
    $content = 'Not sure';
}

// Rate limit: one small file per period, one timestamp a line, opened locked so simultaneous
// requests are counted one after another. IPs are salted hashes, never stored plainly.
$docRoot = rtrim($_SERVER['DOCUMENT_ROOT'] ?? '', '/\\');
// Keep the data folder above the web root. A subdomain folder lives inside public_html, so go up one more level there.
$above = $docRoot === '' ? '' : (basename(dirname($docRoot)) === 'public_html' ? dirname(dirname($docRoot)) : dirname($docRoot));
$dir = rtrim(getenv('QUOTE_DATA_DIR') ?: ($above !== '' ? $above . '/builtby-data' : sys_get_temp_dir() . '/builtby-data'), '/\\');
if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) {
    $dir = sys_get_temp_dir();
}
$saltFile = $dir . '/salt.txt';
if (!is_file($saltFile)) {
    @file_put_contents($saltFile, bin2hex(random_bytes(16)));
}
$salt = (string)@file_get_contents($saltFile);
$who = hash('sha256', $salt . ($_SERVER['REMOTE_ADDR'] ?? ''));
$logFile = $dir . '/rate.log';
$now = time();
$fh = @fopen($logFile, 'c+');
if ($fh && flock($fh, LOCK_EX)) {
    $rows = [];
    foreach (explode("\n", (string)stream_get_contents($fh)) as $line) {
        [$ts, $h] = array_pad(explode(' ', $line, 2), 2, '');
        if (ctype_digit($ts) && $now - (int)$ts < 86400) {
            $rows[] = [(int)$ts, $h];
        }
    }
    $limited = false;
    foreach (LIMITS as [$n, $secs]) {
        $c = count(array_filter($rows, fn($r) => $r[1] === $who && $now - $r[0] < $secs));
        $limited = $limited || $c >= $n;
    }
    $g = count(array_filter($rows, fn($r) => $now - $r[0] < GLOBAL_LIMIT[1]));
    $limited = $limited || $g >= GLOBAL_LIMIT[0];
    if (!$limited) {
        $rows[] = [$now, $who];
    }
    ftruncate($fh, 0);
    rewind($fh);
    fwrite($fh, implode("\n", array_map(fn($r) => $r[0] . ' ' . $r[1], $rows)));
    flock($fh, LOCK_UN);
    fclose($fh);
    if ($limited) {
        reply($wantsJson, 429, false, 'Too many requests just now. Please try again later, or email ' . TO . '.');
    }
}

$lines = [
    'Quote request from the website',
    '',
    'Name: ' . $name,
    'Email: ' . $email,
    'Business: ' . ($biz !== '' ? $biz : '(not given)'),
    'Needs: ' . $need,
    'Current site: ' . ($url !== '' ? $url : '(none)'),
    'Text and photos: ' . $content,
    'Wanted live: ' . ($when !== '' ? $when : '(not said)'),
    '',
    'What the business does:',
    $about,
];
if ($more !== '') {
    array_push($lines, '', 'Anything else:', $more);
}
$body = implode("\r\n", array_map(fn($l) => str_replace(["\r\n", "\n"], "\r\n", $l), $lines));
$subject = 'Quote request: ' . ($biz !== '' ? $biz : $name);

$headers = [
    'From: Website quote form <' . FROM . '>',
    'Reply-To: ' . $email,        // already validated, single line, no CR/LF possible
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'X-Mailer: builtby-quote',
];

$sink = getenv('QUOTE_MAIL_FILE');
if ($sink) {
    $sent = @file_put_contents($sink, "To: " . TO . "\r\nSubject: $subject\r\n" . implode("\r\n", $headers) . "\r\n\r\n$body\r\n----\r\n", FILE_APPEND) !== false;
} else {
    $sent = @mail(TO, mb_encode_mimeheader($subject, 'UTF-8'), $body, implode("\r\n", $headers), '-f' . FROM);
}
if (!$sent) {
    reply($wantsJson, 500, false, 'Sorry, that did not send. Please email ' . TO . ' instead.');
}
reply($wantsJson, 200, true, 'Thanks. I have your request and aim to reply within two working days.');
