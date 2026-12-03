<?php
declare(strict_types=1);
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, private');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');

function reply(int $code, array $body): void {
    http_response_code($code);
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
function fail(int $code, string $message): void { reply($code, ['ok'=>false, 'message'=>$message]); }
function store_open() {
    $directory = __DIR__ . '/private';
    if (!is_dir($directory) && !@mkdir($directory, 0700, true)) {
        throw new RuntimeException('storage_unavailable');
    }
    $path = $directory . '/leads.php';
    $stream = @fopen($path, 'c+b');
    if (!$stream || !flock($stream, LOCK_EX)) throw new RuntimeException('storage_unavailable');
    if (fstat($stream)['size'] === 0) {
        $guard = "<?php http_response_code(404); exit; __halt_compiler();\n";
        if (fwrite($stream, $guard) !== strlen($guard) || !fflush($stream)) throw new RuntimeException('storage_unavailable');
        @chmod($path, 0600);
    }
    rewind($stream);
    $guard = fgets($stream);
    if ($guard !== "<?php http_response_code(404); exit; __halt_compiler();\n") {
        throw new RuntimeException('storage_guard_invalid');
    }
    return $stream;
}
// Gửi thêm 1 bản sang Google Sheet (Apps Script). Lỗi ở đây không ảnh hưởng đơn đã lưu.
function forward_to_sheet(array $record): void {
    try {
        $config = @include __DIR__ . '/private/sheet-config.php';
        if (!is_array($config) || empty($config['url']) || empty($config['token'])) return;
        $data = ['token'=>$config['token'], 'source'=>'chinh-sach-ban-hang'];
        foreach (['id','created_at','agency','name','phone','email','utm_source','utm_medium','utm_campaign','utm_term','utm_content','gclid','fbclid','landing_page','referrer'] as $key) $data[$key] = $record[$key] ?? '';
        $payload = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        $response = false;
        if (function_exists('curl_init')) {
            $ch = curl_init($config['url']);
            curl_setopt_array($ch, [
                CURLOPT_POST => true,
                CURLOPT_POSTFIELDS => $payload,
                CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_FOLLOWLOCATION => true,
                CURLOPT_MAXREDIRS => 3,
                CURLOPT_CONNECTTIMEOUT => 5,
                CURLOPT_TIMEOUT => 15,
            ]);
            $response = curl_exec($ch);
            curl_close($ch);
        } else {
            $context = stream_context_create(['http'=>['method'=>'POST', 'header'=>"Content-Type: application/json\r\n", 'content'=>$payload, 'timeout'=>15]]);
            $response = @file_get_contents($config['url'], false, $context);
        }
        if ($response === false || strpos((string)$response, '"ok":true') === false) {
            throw new RuntimeException('sheet_forward_failed');
        }
    } catch (Throwable $error) {
        @file_put_contents(__DIR__ . '/private/sheet-errors.log', date('c') . ' ' . ($record['id'] ?? '?') . ' ' . $error->getMessage() . "\n", FILE_APPEND | LOCK_EX);
    }
}

$method = $_SERVER['REQUEST_METHOD'] ?? '';
if (!in_array($method, ['GET','POST'], true)) {
    header('Allow: GET, POST');
    fail(405, 'Phương thức không được hỗ trợ.');
}
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && !in_array($origin, ['https://lahome.com.vn', 'https://www.lahome.com.vn'], true)) {
    fail(403, 'Vui lòng gửi thông tin từ trang chính thức LA Home.');
}
session_name('LAHOMECSBH');
session_set_cookie_params(['lifetime'=>0, 'path'=>'/chinh-sach-ban-hang/', 'secure'=>true, 'httponly'=>true, 'samesite'=>'Lax']);
ini_set('session.use_strict_mode', '1');
if (!@session_start()) fail(503, 'Chưa kết nối được. Vui lòng thử lại hoặc gọi 0825 128 128.');
if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32));
if ($method === 'GET') {
    try {
        $stream = store_open();
        flock($stream, LOCK_UN);
        fclose($stream);
    } catch (Throwable $error) {
        fail(503, 'Hệ thống đang bận. Vui lòng thử lại hoặc gọi 0825 128 128.');
    }
    reply(200, ['ok'=>true, 'csrf'=>$_SESSION['csrf']]);
}
if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 16384) fail(413, 'Thông tin gửi quá dài.');
if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) fail(415, 'Định dạng thông tin không hợp lệ.');
$raw = file_get_contents('php://input', false, null, 0, 16385);
if ($raw === false || strlen($raw) > 16384) fail(413, 'Thông tin gửi quá dài.');
$input = json_decode($raw, true);
if (!is_array($input)) fail(400, 'Thông tin gửi không hợp lệ.');
foreach (['csrf','request_id','agency','name','phone','email','website'] as $field) {
    if (isset($input[$field]) && !is_string($input[$field])) fail(422, 'Vui lòng kiểm tra lại các trường thông tin.');
}
if (!hash_equals($_SESSION['csrf'], $input['csrf'] ?? '')) fail(403, 'Phiên gửi đã hết hạn. Vui lòng bấm gửi lại.');
if (trim($input['website'] ?? '') !== '') fail(422, 'Thông tin gửi không hợp lệ.');
$requestId = $input['request_id'] ?? '';
if (!preg_match('/^[a-f0-9-]{20,64}$/i', $requestId)) fail(422, 'Mã yêu cầu không hợp lệ. Vui lòng tải lại trang.');
$fields = [];
foreach (['agency'=>480, 'name'=>320, 'phone'=>32, 'email'=>160] as $field=>$limit) {
    $value = trim($input[$field] ?? '');
    if ($value === '' || strlen($value) > $limit || preg_match('/[\x00-\x1f\x7f]/', $value)) {
        fail(422, 'Vui lòng nhập đầy đủ và kiểm tra lại thông tin.');
    }
    $fields[$field] = $value;
}
if (strlen($fields['name']) < 2) fail(422, 'Vui lòng nhập họ và tên.');
$digits = preg_replace('/\D/', '', $fields['phone']);
if (!preg_match('/^\+?[0-9][0-9 ().-]*$/', $fields['phone']) || strlen($digits) < 9 || strlen($digits) > 15) {
    fail(422, 'Vui lòng kiểm tra số điện thoại.');
}
if (!filter_var($fields['email'], FILTER_VALIDATE_EMAIL)) fail(422, 'Vui lòng kiểm tra địa chỉ email.');
// Nguồn truy cập (không bắt buộc): giá trị sai định dạng thì bỏ qua, không chặn đơn
foreach (['utm_source'=>200, 'utm_medium'=>200, 'utm_campaign'=>200, 'utm_term'=>200, 'utm_content'=>200, 'gclid'=>200, 'fbclid'=>300, 'landing_page'=>500, 'referrer'=>500] as $field=>$limit) {
    $value = $input[$field] ?? '';
    $value = is_string($value) ? trim(preg_replace('/[\x00-\x1f\x7f]/', '', $value)) : '';
    $fields[$field] = function_exists('mb_substr') ? mb_substr($value, 0, $limit, 'UTF-8') : substr($value, 0, $limit);
}
$now = time();
$_SESSION['sent'] = array_values(array_filter($_SESSION['sent'] ?? [], function($sent) use ($now) { return $sent > $now - 600; }));
try {
    $stream = store_open();
    // Lock covers duplicate detection and append; retries with the same request ID
    // return the original reference, including when the prior response was lost.
    while (($line = fgets($stream)) !== false) {
        $record = json_decode($line, true);
        if (is_array($record) && ($record['request_id'] ?? '') === $requestId) {
            flock($stream, LOCK_UN);
            fclose($stream);
            reply(200, ['ok'=>true, 'id'=>$record['id']]);
        }
    }
    if (count($_SESSION['sent']) >= 5) {
        flock($stream, LOCK_UN);
        fclose($stream);
        fail(429, 'Bạn đã gửi nhiều lần. Vui lòng thử lại sau ít phút hoặc gọi 0825 128 128.');
    }
    $record = array_merge(['id'=>strtoupper(bin2hex(random_bytes(6))), 'request_id'=>$requestId, 'created_at'=>(new DateTimeImmutable('now', new DateTimeZone('Asia/Ho_Chi_Minh')))->format(DATE_ATOM)], $fields);
    $encoded = json_encode($record, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_THROW_ON_ERROR) . "\n";
    $position = ftell($stream);
    if (fwrite($stream, $encoded) !== strlen($encoded) || !fflush($stream)) {
        ftruncate($stream, $position);
        fflush($stream);
        throw new RuntimeException('storage_write_failed');
    }
    if (function_exists('fsync')) fsync($stream);
    flock($stream, LOCK_UN);
    fclose($stream);
    $_SESSION['sent'][] = $now;
    session_write_close();
    ignore_user_abort(true);
    // Trả kết quả cho khách trước, rồi mới gửi sang Google Sheet để không phải chờ.
    http_response_code(201);
    echo json_encode(['ok'=>true, 'id'=>$record['id']], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if (function_exists('fastcgi_finish_request')) fastcgi_finish_request();
    forward_to_sheet($record);
    exit;
} catch (Throwable $error) {
    if (isset($stream) && is_resource($stream)) { flock($stream, LOCK_UN); fclose($stream); }
    fail(503, 'Chưa lưu được thông tin. Vui lòng thử lại hoặc gọi 0825 128 128.');
}
