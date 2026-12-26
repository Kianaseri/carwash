<?php

declare(strict_types=1);

require_once __DIR__ . '/../controllers/HealthController.php';

/**
 * مسیریاب ساده API.
 * مسیرهای جدید را در آرایه زیر اضافه می‌کنیم.
 */
function dispatchApiRoute(string $method, string $path): void
{
    $routes = [
        'GET /api/health' => [HealthController::class, 'index'],
    ];

    $routeKey = $method . ' ' . $path;

    if (!isset($routes[$routeKey])) {
        jsonResponse([
            'success' => false,
            'message' => 'مسیر مورد نظر پیدا نشد.',
        ], 404);
        return;
    }

    [$controller, $action] = $routes[$routeKey];
    (new $controller())->{$action}();
}
