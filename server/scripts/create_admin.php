<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') { http_response_code(403); exit("CLI only\n"); }
if ($argc < 3) {
    fwrite(STDERR, "Usage: php create_admin.php <username> <name> [admin|super_admin]\n");
    exit(1);
}
$adminUsername = trim($argv[1]);
$name = trim($argv[2]);
$role = $argv[3] ?? 'super_admin';
if (!in_array($role, ['admin','super_admin'], true)) $role = 'admin';
if ($adminUsername === '' || $name === '') exit("Username and name are required.\n");
fwrite(STDOUT, "Enter a strong password (minimum 10 characters): ");
$adminPassword = trim((string) fgets(STDIN));
if (strlen($adminPassword) < 10) exit("Password must contain at least 10 characters.\n");
// database.php متغیرهای $username و $password مربوط به دیتابیس را تعریف می‌کند؛ نام متغیرهای مدیر باید متفاوت بماند.
require __DIR__ . '/../config/database.php';
$check = $pdo->prepare('SELECT id FROM admin_users WHERE username=?');
$check->execute([$adminUsername]);
if ($check->fetch()) exit("This username already exists.\n");
$stmt = $pdo->prepare('INSERT INTO admin_users (name,username,password_hash,role) VALUES (?,?,?,?)');
$stmt->execute([$name,$adminUsername,password_hash($adminPassword,PASSWORD_DEFAULT),$role]);
fwrite(STDOUT, "Admin account created successfully.\n");
