<?php

declare(strict_types=1);

define('APP_TIMEZONE', 'Asia/Tehran');
define('APP_ENV', 'local');

// آدرس فرانت‌اند در حالت توسعه؛ در صورت تغییر پورت Vite، این مقدار را عوض کنید.
define('FRONTEND_ORIGIN', 'http://localhost:5173');

date_default_timezone_set(APP_TIMEZONE);
