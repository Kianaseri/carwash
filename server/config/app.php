<?php

declare(strict_types=1);

define('APP_TIMEZONE', 'Asia/Tehran');
define('APP_ENV', getenv('CARWASH_ENV') ?: 'local');
define('FRONTEND_ORIGIN', getenv('CARWASH_FRONTEND_ORIGIN') ?: 'http://localhost:5173');

date_default_timezone_set(APP_TIMEZONE);
