<?php

declare(strict_types=1);

require_once __DIR__ . '/config/app.php';

header('Content-Type: application/json; charset=utf-8');
// در محیط توسعه، localhost و آدرس‌های شبکه داخلی (تست با موبایل) هم مجازند.
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$isLocalOrigin = APP_ENV === 'local' && preg_match('#^https?://(localhost|127\.0\.0\.1|192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})(:\d+)?$#', $origin);
header('Access-Control-Allow-Origin: ' . ($isLocalOrigin ? $origin : FRONTEND_ORIGIN));
header('Vary: Origin');
header('Cache-Control: no-store');
header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Auth-Token');
header('Access-Control-Max-Age: 86400');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// هر خطای پیش‌بینی‌نشده هم به‌صورت JSON برگردانده شود تا پنل پیام درست نشان دهد.
ini_set('display_errors', '0');
set_exception_handler(function (Throwable $e): void {
    error_log('[Carwash API] ' . $e->getMessage());
    http_response_code(500);
    $body = ['success' => false, 'message' => 'خطای سرور هنگام پردازش درخواست.'];
    // جزئیات خطا فقط به درخواست‌های همین کامپیوتر نشان داده می‌شود، نه به بازدیدکنندگان.
    if (APP_ENV === 'local' && in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true)) {
        $body['detail'] = $e->getMessage();
    }
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
});

require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/utils/response.php';

$method = $_SERVER['REQUEST_METHOD'];
$uriPath = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?: '/';

// مسیر پایه پروژه را حذف می‌کنیم تا API روی localhost/carwash/server هم کار کند.
$scriptDir = str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? ''));
$basePath = rtrim($scriptDir, '/');

if ($basePath !== '' && $basePath !== '/' && strpos($uriPath, $basePath) === 0) {
    $uriPath = substr($uriPath, strlen($basePath));
}

$path = '/' . trim($uriPath, '/');

if ($path === '//') {
    $path = '/';
}

if ($method === 'GET' && ($path === '/' || $path === '/index.php')) {
    jsonResponse([
        'success' => true,
        'message' => 'Carwash API is running!',
    ]);
}

require_once __DIR__ . '/routes/api.php';

dispatchApiRoute($method, $path);
