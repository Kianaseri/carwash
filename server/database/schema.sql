CREATE DATABASE IF NOT EXISTS carwash_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE carwash_db;

CREATE TABLE IF NOT EXISTS admin_users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  username VARCHAR(80) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('super_admin','admin') NOT NULL DEFAULT 'admin',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS admin_tokens (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  admin_id BIGINT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (admin_id) REFERENCES admin_users(id) ON DELETE CASCADE,
  INDEX (expires_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS services (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(160) NOT NULL,
  category VARCHAR(120) DEFAULT '',
  description TEXT,
  duration VARCHAR(80) DEFAULT '',
  image VARCHAR(500) DEFAULT '',
  icon VARCHAR(80) DEFAULT 'sparkles',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS gallery (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(160) DEFAULT '',
  image VARCHAR(500) NOT NULL,
  description TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS reservations (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  customer_name VARCHAR(160) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  reservation_date DATE NOT NULL,
  reservation_time TIME NOT NULL,
  service_id BIGINT UNSIGNED NULL,
  description TEXT,
  status ENUM('pending','confirmed','completed','cancelled') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE SET NULL,
  INDEX (reservation_date), INDEX (status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS contact_messages (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  subject VARCHAR(200) DEFAULT '',
  message TEXT NOT NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS revenue_entries (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  entry_date DATE NOT NULL,
  amount BIGINT UNSIGNED NOT NULL,
  wash_count INT UNSIGNED NOT NULL DEFAULT 1,
  description VARCHAR(500) DEFAULT '',
  created_by BIGINT UNSIGNED NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES admin_users(id) ON DELETE SET NULL,
  INDEX (entry_date)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS expense_categories (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS expenses (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  expense_date DATE NOT NULL,
  amount BIGINT UNSIGNED NOT NULL,
  category_id BIGINT UNSIGNED NULL,
  description VARCHAR(500) DEFAULT '',
  created_by BIGINT UNSIGNED NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES expense_categories(id) ON DELETE SET NULL,
  FOREIGN KEY (created_by) REFERENCES admin_users(id) ON DELETE SET NULL,
  INDEX (expense_date)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS testimonials (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  role VARCHAR(120) DEFAULT 'مشتری',
  text TEXT NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS site_settings (
  setting_key VARCHAR(120) PRIMARY KEY,
  setting_value TEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT IGNORE INTO expense_categories (name) VALUES
('خرید مواد اولیه'), ('قبض آب/برق/گاز'), ('حقوق'), ('اجاره'), ('سایر');

INSERT IGNORE INTO site_settings (setting_key, setting_value) VALUES
('phone', '09183252045'),
('address', 'آدرس کارواش شما، شهر شما'),
('working_hours', 'هر روز ۸ صبح تا ۱۰ شب');

INSERT INTO services (title,category,description,duration,image,icon,sort_order)
SELECT * FROM (
  SELECT 'کارواش VIP','شستشوی تخصصی','شستشوی کامل بدنه و کابین با مواد استاندارد و توجه به جزئیات.','۳۰ تا ۴۵ دقیقه','https://images.unsplash.com/photo-1605164599901-4c4f8b5c8d1b?auto=format&fit=crop&w=1000&q=85','sparkles',1
  UNION ALL SELECT 'صفرشویی داخل کابین','نظافت داخلی','پاک‌سازی عمیق صندلی‌ها، داشبورد، کف‌پوش و تمام نقاط کابین.','۲ تا ۳ ساعت','https://images.unsplash.com/photo-1601362840469-51e4d8d58785?auto=format&fit=crop&w=1000&q=85','armchair',2
  UNION ALL SELECT 'پولیش و احیای رنگ','دیتیلینگ','کاهش خط‌وخش‌های سطحی و بازگرداندن درخشش رنگ بدنه.','۲ تا ۴ ساعت','https://images.unsplash.com/photo-1632823471565-1ecdf5c7c3a8?auto=format&fit=crop&w=1000&q=85','wand-sparkles',3
  UNION ALL SELECT 'موتورشویی','نظافت تخصصی','تمیزکاری اصولی محفظه موتور با رعایت نکات ایمنی قطعات.','۴۵ تا ۶۰ دقیقه','https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=1000&q=85','gauge',4
  UNION ALL SELECT 'واکس و پوشش محافظ','محافظت بدنه','ایجاد لایه محافظ و جلوه براق‌تر برای رنگ خودرو.','۶۰ تا ۹۰ دقیقه','https://images.unsplash.com/photo-1507136566006-cfc505b114fc?auto=format&fit=crop&w=1000&q=85','shield-check',5
  UNION ALL SELECT 'شستشوی سریع','شستشوی روزمره','انتخابی سریع و باکیفیت برای تمیزی روزانه خودرو.','۱۵ تا ۲۰ دقیقه','https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?auto=format&fit=crop&w=1000&q=85','droplets',6
) AS seed_services
WHERE NOT EXISTS (SELECT 1 FROM services LIMIT 1);

INSERT INTO testimonials (name,role,text)
SELECT * FROM (
  SELECT 'آرمان رضایی','مشتری','کیفیت کار و دقتی که روی جزئیات داشتند واقعاً عالی بود. ماشین مثل روز اولش شد.'
  UNION ALL SELECT 'مهدی احمدی','مشتری','رزرو خیلی راحت انجام شد و سر زمان مشخص خودرو رو تحویل گرفتم.'
  UNION ALL SELECT 'سینا محمدی','مشتری','برای صفرشویی مراجعه کردم؛ نتیجه خیلی بهتر از چیزی بود که انتظار داشتم.'
) AS seed_testimonials
WHERE NOT EXISTS (SELECT 1 FROM testimonials LIMIT 1);
