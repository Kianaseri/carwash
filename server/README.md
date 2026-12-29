# بک‌اند کارواش

## راه‌اندازی اولیه

1. در phpMyAdmin دیتابیس `carwash_db` را با Collation برابر `utf8mb4_unicode_ci` بسازید.
2. فایل `database/schema.sql` را در همان دیتابیس Import کنید.
3. تنظیم اتصال را در `config/database.php` با متغیرهای محیطی یا مقادیر پیش‌فرض WAMP تنظیم کنید.
4. برای ساخت مدیر اصلی، CMD را در پوشه اصلی پروژه باز کنید و اجرا کنید:

```cmd
C:\wamp64\bin\php\php8.x.x\php.exe server\scripts\create_admin.php superadmin "مدیر اصلی" super_admin
```

مسیر PHP را مطابق نسخه نصب‌شده WAMP خودتان جایگزین کنید. رمز عبور هنگام اجرای دستور از شما پرسیده می‌شود و حداقل باید ۱۰ کاراکتر باشد. فایل اسکریپت فقط از CLI اجرا می‌شود.

## آدرس‌ها

- API: `http://localhost:7070/carwash/server/`
- سلامت API و دیتابیس: `http://localhost:7070/carwash/server/api/health`
- فرانت‌اند: `http://localhost:5173`

در `client/.env` مقدار `VITE_API_URL=http://localhost:7070/carwash/server` قرار داشته باشد. پس از تغییر آن Vite را مجدداً اجرا کنید.

## APIهای آماده

- `POST /api/auth/login`، `GET /api/auth/me`، `POST /api/auth/logout`
- `GET /api/services`، `POST /api/services`، `PUT /api/services/{id}`، `DELETE /api/services/{id}`
- `POST /api/reservations`، `GET /api/reservations`، `PATCH /api/reservations/{id}`
- `POST /api/contact`
- `GET /api/gallery`، `POST /api/gallery`، `DELETE /api/gallery/{id}`
- `GET /api/dashboard`
- `GET /api/finance?from=YYYY-MM-DD&to=YYYY-MM-DD`
- `POST /api/revenue`، `POST /api/expenses`، `POST /api/expense-categories`
- `GET /api/reports?from=YYYY-MM-DD&to=YYYY-MM-DD`
- `GET /api/admin-users`، `POST /api/admin-users` (فقط مدیر اصلی)
- `GET /api/settings`، `PUT /api/settings`

به‌جز مسیرهای عمومی، مسیرهای مدیریتی به توکن Bearer نیاز دارند. ورود، توکن تصادفی ایجاد می‌کند و مقدار هش‌شده آن در دیتابیس ذخیره می‌شود. تاریخ‌های API میلادی و با فرمت `YYYY-MM-DD` هستند؛ تبدیل تاریخ شمسی باید در رابط کاربری انجام شود.

## تنظیمات دیتابیس از طریق متغیر محیطی

`CARWASH_DB_HOST`، `CARWASH_DB_NAME`، `CARWASH_DB_USER` و `CARWASH_DB_PASS`.
`CARWASH_FRONTEND_ORIGIN` برای تعیین Origin فرانت‌اند و `CARWASH_ENV` برای محیط اجرا قابل تنظیم است.

## نکته نسخه فعلی

ورود مدیر، کنترل دسترسی، داشبورد آماری و APIهای اصلی آماده‌اند. برخی صفحات مدیریتی فرانت‌اند هنوز نیاز به اتصال فرم‌ها و جدول‌هایشان به API دارند؛ ظاهر placeholder آن‌ها به‌تنهایی به معنی تکمیل عملیات CRUD نیست.
