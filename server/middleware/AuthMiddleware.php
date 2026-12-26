<?php

declare(strict_types=1);

/**
 * محل بررسی نشست یا توکن مدیران.
 * منطق احراز هویت را هنگام پیاده‌سازی ورود پنل مدیریت تکمیل می‌کنیم.
 */
class AuthMiddleware
{
    public static function requireAdmin(): void
    {
        jsonResponse([
            'success' => false,
            'message' => 'احراز هویت هنوز پیکربندی نشده است.',
        ], 501);
    }
}
