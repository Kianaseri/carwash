<?php

declare(strict_types=1);

class HealthController
{
    public function index(): void
    {
        global $pdo;

        // اجرای یک کوئری سبک برای اطمینان از اتصال دیتابیس
        $pdo->query('SELECT 1');

        jsonResponse([
            'success' => true,
            'message' => 'اتصال API و پایگاه داده برقرار است.',
        ]);
    }
}
