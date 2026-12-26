<?php

declare(strict_types=1);

require_once __DIR__ . '/config/app.php';

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: ' . FRONTEND_ORIGIN);
header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Max-Age: 86400');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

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
