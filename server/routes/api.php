<?php
declare(strict_types=1);

require_once __DIR__ . '/../utils/response.php';

function inputData(): array { return getJsonInput(); }
// توکن را از هر جایی که هاست ممکن است قرار دهد می‌خواند (بعضی هاست‌ها هدر Authorization را حذف می‌کنند).
function bearerToken(): string {
    $headers = function_exists('getallheaders') ? array_change_key_case(getallheaders(), CASE_LOWER) : [];
    foreach ([$_SERVER['HTTP_AUTHORIZATION'] ?? '', $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '', $headers['authorization'] ?? ''] as $value) {
        if (preg_match('/^\s*Bearer\s+(\S+)/i', (string)$value, $m)) return $m[1];
    }
    return trim((string)($_SERVER['HTTP_X_AUTH_TOKEN'] ?? ''));
}
function requireAuth(bool $super = false): array {
    global $pdo;
    $token = bearerToken();
    if ($token === '') jsonResponse(['success'=>false,'message'=>'برای ادامه وارد حساب مدیریت شوید.'],401);
    $hash = hash('sha256', $token);
    $q = $pdo->prepare("SELECT u.id,u.name,u.username,u.role FROM admin_tokens t JOIN admin_users u ON u.id=t.admin_id WHERE t.token_hash=? AND t.expires_at>NOW() AND u.is_active=1 LIMIT 1");
    $q->execute([$hash]); $user=$q->fetch();
    if (!$user) jsonResponse(['success'=>false,'message'=>'نشست شما معتبر نیست؛ دوباره وارد شوید.'],401);
    if ($super && $user['role'] !== 'super_admin') jsonResponse(['success'=>false,'message'=>'دسترسی کافی ندارید.'],403);
    return $user;
}
function bodyString(array $d,string $key,int $max=5000,bool $required=false): string {
    $v=trim((string)($d[$key]??''));
    if ($required && $v==='') jsonResponse(['success'=>false,'message'=>"فیلد {$key} الزامی است."],422);
    if ((function_exists('mb_strlen') ? mb_strlen($v, 'UTF-8') : strlen($v))>$max) jsonResponse(['success'=>false,'message'=>"طول فیلد {$key} بیش از حد مجاز است."],422);
    return $v;
}
function positiveInt($v,string $label='مقدار'): int {
    if (filter_var($v,FILTER_VALIDATE_INT)===false || (int)$v<0) jsonResponse(['success'=>false,'message'=>"{$label} نامعتبر است."],422);
    return (int)$v;
}
function rows(string $sql,array $params=[]): array { global $pdo; $s=$pdo->prepare($sql);$s->execute($params);return $s->fetchAll(); }
function one(string $sql,array $params=[]): ?array { global $pdo; $s=$pdo->prepare($sql);$s->execute($params);$r=$s->fetch();return $r?:null; }
function executeSql(string $sql,array $params=[]): int { global $pdo; $s=$pdo->prepare($sql);$s->execute($params);return (int)$pdo->lastInsertId(); }
function dateValue($v): string {
    $v=trim((string)$v);
    $d=DateTime::createFromFormat('!Y-m-d',$v);
    if (!$d || $d->format('Y-m-d')!==$v) jsonResponse(['success'=>false,'message'=>'تاریخ باید با فرمت میلادی YYYY-MM-DD ارسال شود.'],422);
    return $v;
}
function dateRange(): array {
    $from=dateValue($_GET['from']??date('Y-m-01')); $to=dateValue($_GET['to']??date('Y-m-d'));
    if ($from>$to) jsonResponse(['success'=>false,'message'=>'«از تاریخ» نباید بعد از «تا تاریخ» باشد.'],422);
    return [$from,$to];
}
function atLeastOne($v,string $label): int {
    $n=positiveInt($v,$label);
    if ($n<1) jsonResponse(['success'=>false,'message'=>"{$label} باید بیشتر از صفر باشد."],422);
    return $n;
}
function revenueValues(array $d): array {
    return [dateValue($d['entry_date']??''),atLeastOne($d['amount']??null,'مبلغ'),atLeastOne($d['wash_count']??1,'تعداد شستشو'),bodyString($d,'description',500)];
}
function expenseValues(array $d): array {
    $cat=($d['category_id']??'')===''?null:positiveInt($d['category_id'],'دسته‌بندی');
    if ($cat!==null && !one('SELECT id FROM expense_categories WHERE id=?',[$cat])) jsonResponse(['success'=>false,'message'=>'دسته‌بندی انتخاب‌شده وجود ندارد.'],422);
    return [dateValue($d['expense_date']??''),atLeastOne($d['amount']??null,'مبلغ'),$cat,bodyString($d,'description',500)];
}
// ذخیره عکسی که مدیر از گوشی یا سیستم انتخاب کرده است.
function saveUploadedImage(): string {
    $fail=function(string $message): void { jsonResponse(['success'=>false,'message'=>$message],422); };
    $file=$_FILES['image']??null;
    if (!$file || $file['error']!==UPLOAD_ERR_OK) $fail('عکس دریافت نشد؛ شاید حجم آن بیش از حد مجاز سرور است.');
    if ($file['size']>8*1024*1024) $fail('حجم عکس نباید بیشتر از ۸ مگابایت باشد.');
    $types=[IMAGETYPE_JPEG=>'jpg',IMAGETYPE_PNG=>'png',IMAGETYPE_WEBP=>'webp',IMAGETYPE_GIF=>'gif'];
    $info=@getimagesize($file['tmp_name']);
    if (!$info || !isset($types[$info[2]])) $fail('فقط فایل تصویر (JPG، PNG، WEBP یا GIF) پذیرفته می‌شود.');
    $dir=__DIR__.'/../uploads/site';
    if (!is_dir($dir) && !mkdir($dir,0755,true)) throw new RuntimeException('Cannot create uploads folder');
    $name=bin2hex(random_bytes(12)).'.'.$types[$info[2]];
    if (!move_uploaded_file($file['tmp_name'],$dir.'/'.$name)) throw new RuntimeException('Cannot save uploaded file');
    return 'uploads/site/'.$name;
}
function dispatchApiRoute(string $method,string $path): void {
    global $pdo;
    $d=inputData();
    if ($method==='GET' && $path==='/api/health') { $pdo->query('SELECT 1'); jsonResponse(['success'=>true,'message'=>'اتصال API و پایگاه داده برقرار است.']); }

    if ($method==='POST' && $path==='/api/auth/login') {
        $username=bodyString($d,'username',80,true); $password=(string)($d['password']??'');
        if ($password==='') jsonResponse(['success'=>false,'message'=>'رمز عبور الزامی است.'],422);
        $u=one('SELECT id,name,username,password_hash,role FROM admin_users WHERE username=? AND is_active=1 LIMIT 1',[$username]);
        if (!$u || !password_verify($password,$u['password_hash'])) jsonResponse(['success'=>false,'message'=>'نام کاربری یا رمز عبور اشتباه است.'],401);
        $pdo->exec('DELETE FROM admin_tokens WHERE expires_at<=NOW()');
        $token=bin2hex(random_bytes(32)); $pdo->prepare('INSERT INTO admin_tokens (admin_id,token_hash,expires_at) VALUES (?,?,DATE_ADD(NOW(), INTERVAL 12 HOUR))')->execute([$u['id'],hash('sha256',$token)]);
        unset($u['password_hash']); jsonResponse(['success'=>true,'token'=>$token,'user'=>$u]);
    }
    if ($method==='GET' && $path==='/api/auth/me') { $u=requireAuth(); jsonResponse(['success'=>true,'user'=>$u]); }
    if ($method==='POST' && $path==='/api/auth/logout') {
        $token=bearerToken();
        if ($token!=='') $pdo->prepare('DELETE FROM admin_tokens WHERE token_hash=?')->execute([hash('sha256',$token)]);
        jsonResponse(['success'=>true,'message'=>'خروج انجام شد.']);
    }

    if ($method==='GET' && $path==='/api/services') { jsonResponse(['success'=>true,'data'=>rows('SELECT id,title,category,description,duration,image,icon FROM services WHERE is_active=1 ORDER BY sort_order,id')]); }
    if ($method==='POST' && $path==='/api/reservations') {
        $name=bodyString($d,'customer_name',160,true); $phone=bodyString($d,'phone',30,true);
        $date=dateValue($d['reservation_date']??''); $time=trim((string)($d['reservation_time']??''));
        if (!preg_match('/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/',$time)) jsonResponse(['success'=>false,'message'=>'ساعت نوبت معتبر نیست.'],422);
        $sid=($d['service_id']??'')===''?null:positiveInt($d['service_id'],'خدمت');
        if ($sid && !one('SELECT id FROM services WHERE id=? AND is_active=1',[$sid])) jsonResponse(['success'=>false,'message'=>'خدمت انتخاب‌شده وجود ندارد.'],422);
        $id=executeSql('INSERT INTO reservations (customer_name,phone,reservation_date,reservation_time,service_id,description) VALUES (?,?,?,?,?,?)',[$name,$phone,$date,$time,$sid,bodyString($d,'description',2000)]);
        jsonResponse(['success'=>true,'message'=>'درخواست رزرو ثبت شد.','id'=>$id],201);
    }
    if ($method==='POST' && $path==='/api/contact') {
        $id=executeSql('INSERT INTO contact_messages (name,phone,subject,message) VALUES (?,?,?,?)',[bodyString($d,'name',160,true),bodyString($d,'phone',30,true),bodyString($d,'subject',200),bodyString($d,'message',5000,true)]);
        jsonResponse(['success'=>true,'message'=>'پیام ثبت شد.','id'=>$id],201);
    }
    if ($method==='GET' && $path==='/api/gallery') jsonResponse(['success'=>true,'data'=>rows('SELECT id,title,image FROM gallery ORDER BY sort_order,id')]);

    // اطلاعات عمومی تماس که مدیر از «تنظیمات سایت» ویرایش می‌کند.
    if ($method==='GET' && $path==='/api/site-info') jsonResponse(['success'=>true,'data'=>rows("SELECT setting_key,setting_value FROM site_settings WHERE setting_key IN ('phone','address','working_hours') OR setting_key LIKE 'image%'")]);

    // All routes below require an authenticated administrator.
    $user=requireAuth();
    if ($method==='POST' && $path==='/api/upload') jsonResponse(['success'=>true,'path'=>saveUploadedImage()],201);
    if ($method==='GET' && $path==='/api/dashboard') {
        $today=dateValue($_GET['today']??date('Y-m-d')); $month=dateValue($_GET['month_start']??date('Y-m-01'));
        $rev=(int)(one('SELECT COALESCE(SUM(amount),0) total FROM revenue_entries WHERE entry_date=?',[$today])['total']??0);
        $exp=(int)(one('SELECT COALESCE(SUM(amount),0) total FROM expenses WHERE expense_date=?',[$today])['total']??0);
        $monthRev=(int)(one('SELECT COALESCE(SUM(amount),0) total FROM revenue_entries WHERE entry_date BETWEEN ? AND ?',[$month,$today])['total']??0);
        $monthExp=(int)(one('SELECT COALESCE(SUM(amount),0) total FROM expenses WHERE expense_date BETWEEN ? AND ?',[$month,$today])['total']??0);
        jsonResponse(['success'=>true,'data'=>['today_revenue'=>$rev,'today_expenses'=>$exp,'today_profit'=>$rev-$exp,'pending_reservations'=>(int)(one("SELECT COUNT(*) c FROM reservations WHERE status='pending'")['c']??0),'month_washes'=>(int)(one('SELECT COALESCE(SUM(wash_count),0) c FROM revenue_entries WHERE entry_date BETWEEN ? AND ?',[$month,$today])['c']??0),'month_revenue'=>$monthRev,'month_expenses'=>$monthExp,'month_profit'=>$monthRev-$monthExp,'recent_reservations'=>rows('SELECT r.*,s.title service_title FROM reservations r LEFT JOIN services s ON s.id=r.service_id ORDER BY r.created_at DESC LIMIT 8')]]);
    }
    if ($method==='GET' && $path==='/api/reservations') jsonResponse(['success'=>true,'data'=>rows('SELECT r.*,s.title service_title FROM reservations r LEFT JOIN services s ON s.id=r.service_id ORDER BY r.reservation_date DESC,r.reservation_time DESC')]);
    if ($method==='PATCH' && preg_match('#^/api/reservations/(\d+)$#',$path,$m)) {
        $status=bodyString($d,'status',20,true);
        if (!in_array($status,['pending','confirmed','completed','cancelled'],true)) jsonResponse(['success'=>false,'message'=>'وضعیت نامعتبر است.'],422);
        $pdo->prepare('UPDATE reservations SET status=? WHERE id=?')->execute([$status,(int)$m[1]]);
        jsonResponse(['success'=>true,'message'=>'وضعیت رزرو به‌روزرسانی شد.']);
    }
    if ($method==='POST' && $path==='/api/services') {
        $fields=['title'=>bodyString($d,'title',160,true),'category'=>bodyString($d,'category',120),'description'=>bodyString($d,'description',5000),'duration'=>bodyString($d,'duration',80),'image'=>bodyString($d,'image',500),'icon'=>bodyString($d,'icon',80)?:'sparkles'];
        // بعضی دیتابیس‌ها ستون اجباری و یکتای slug دارند.
        if ($pdo->query("SHOW COLUMNS FROM services LIKE 'slug'")->fetch()) $fields['slug']='service-'.bin2hex(random_bytes(8));
        $id=executeSql('INSERT INTO services ('.implode(',',array_keys($fields)).') VALUES ('.implode(',',array_fill(0,count($fields),'?')).')',array_values($fields));
        jsonResponse(['success'=>true,'id'=>$id],201);
    }
    if ($method==='PUT' && preg_match('#^/api/services/(\d+)$#',$path,$m)) {
        $pdo->prepare('UPDATE services SET title=?,category=?,description=?,duration=?,image=?,icon=?,is_active=? WHERE id=?')->execute([bodyString($d,'title',160,true),bodyString($d,'category',120),bodyString($d,'description',5000),bodyString($d,'duration',80),bodyString($d,'image',500),bodyString($d,'icon',80)?:'sparkles',!empty($d['is_active'])?1:0,(int)$m[1]]);
        jsonResponse(['success'=>true]);
    }
    if ($method==='DELETE' && preg_match('#^/api/services/(\d+)$#',$path,$m)) { $pdo->prepare('UPDATE services SET is_active=0 WHERE id=?')->execute([(int)$m[1]]); jsonResponse(['success'=>true]); }
    if ($method==='POST' && $path==='/api/gallery') {
        $id=executeSql('INSERT INTO gallery (title,image) VALUES (?,?)',[bodyString($d,'title',160),bodyString($d,'image',255,true)]);
        jsonResponse(['success'=>true,'id'=>$id],201);
    }
    if ($method==='DELETE' && preg_match('#^/api/gallery/(\d+)$#',$path,$m)) { $pdo->prepare('DELETE FROM gallery WHERE id=?')->execute([(int)$m[1]]); jsonResponse(['success'=>true]); }

    if ($method==='GET' && $path==='/api/finance') {
        [$from,$to]=dateRange();
        jsonResponse(['success'=>true,'data'=>['revenue'=>rows('SELECT * FROM revenue_entries WHERE entry_date BETWEEN ? AND ? ORDER BY entry_date DESC,id DESC',[$from,$to]),'expenses'=>rows('SELECT e.*,c.name category FROM expenses e LEFT JOIN expense_categories c ON c.id=e.category_id WHERE e.expense_date BETWEEN ? AND ? ORDER BY e.expense_date DESC,e.id DESC',[$from,$to]),'categories'=>rows('SELECT * FROM expense_categories ORDER BY name')]]);
    }
    if ($method==='POST' && $path==='/api/revenue') {
        $id=executeSql('INSERT INTO revenue_entries (entry_date,amount,wash_count,description,created_by) VALUES (?,?,?,?,?)',[...revenueValues($d),$user['id']]);
        jsonResponse(['success'=>true,'id'=>$id],201);
    }
    if ($method==='POST' && $path==='/api/expenses') {
        $id=executeSql('INSERT INTO expenses (expense_date,amount,category_id,description,created_by) VALUES (?,?,?,?,?)',[...expenseValues($d),$user['id']]);
        jsonResponse(['success'=>true,'id'=>$id],201);
    }
    if (in_array($method,['PUT','DELETE'],true) && preg_match('#^/api/(revenue|expenses)/(\d+)$#',$path,$m)) {
        $isRevenue=$m[1]==='revenue'; $table=$isRevenue?'revenue_entries':'expenses'; $id=(int)$m[2];
        if (!one("SELECT id FROM {$table} WHERE id=?",[$id])) jsonResponse(['success'=>false,'message'=>'این تراکنش پیدا نشد.'],404);
        if ($method==='DELETE') executeSql("DELETE FROM {$table} WHERE id=?",[$id]);
        elseif ($isRevenue) executeSql('UPDATE revenue_entries SET entry_date=?,amount=?,wash_count=?,description=? WHERE id=?',[...revenueValues($d),$id]);
        else executeSql('UPDATE expenses SET expense_date=?,amount=?,category_id=?,description=? WHERE id=?',[...expenseValues($d),$id]);
        jsonResponse(['success'=>true]);
    }
    if ($method==='POST' && $path==='/api/expense-categories') {
        $name=bodyString($d,'name',120,true);
        try {$id=executeSql('INSERT INTO expense_categories (name) VALUES (?)',[$name]);} catch(Throwable $e){jsonResponse(['success'=>false,'message'=>'این دسته‌بندی از قبل وجود دارد.'],409);}
        jsonResponse(['success'=>true,'id'=>$id],201);
    }
    if ($method==='GET' && $path==='/api/reports') {
        [$from,$to]=dateRange();
        $revenue=(int)(one('SELECT COALESCE(SUM(amount),0) total FROM revenue_entries WHERE entry_date BETWEEN ? AND ?',[$from,$to])['total']??0);
        $expenses=(int)(one('SELECT COALESCE(SUM(amount),0) total FROM expenses WHERE expense_date BETWEEN ? AND ?',[$from,$to])['total']??0);
        $washes=(int)(one('SELECT COALESCE(SUM(wash_count),0) total FROM revenue_entries WHERE entry_date BETWEEN ? AND ?',[$from,$to])['total']??0);
        jsonResponse(['success'=>true,'data'=>['from'=>$from,'to'=>$to,'revenue'=>$revenue,'expenses'=>$expenses,'profit'=>$revenue-$expenses,'washes'=>$washes]]);
    }
    if ($method==='GET' && $path==='/api/admin-users') { requireAuth(true); jsonResponse(['success'=>true,'data'=>rows('SELECT id,name,username,role,is_active,created_at FROM admin_users ORDER BY id')]); }
    if ($method==='POST' && $path==='/api/admin-users') {
        requireAuth(true); $password=(string)($d['password']??'');
        if (strlen($password)<10) jsonResponse(['success'=>false,'message'=>'رمز عبور باید حداقل ۱۰ کاراکتر باشد.'],422);
        $role=($d['role']??'admin')==='super_admin'?'super_admin':'admin';
        try {$id=executeSql('INSERT INTO admin_users (name,username,password_hash,role) VALUES (?,?,?,?)',[bodyString($d,'name',120,true),bodyString($d,'username',80,true),password_hash($password,PASSWORD_DEFAULT),$role]);}
        catch(Throwable $e){jsonResponse(['success'=>false,'message'=>'نام کاربری تکراری است.'],409);}
        jsonResponse(['success'=>true,'id'=>$id],201);
    }
    if ($method==='GET' && $path==='/api/settings') jsonResponse(['success'=>true,'data'=>rows('SELECT setting_key,setting_value FROM site_settings')]);
    if ($method==='PUT' && $path==='/api/settings') {
        foreach (($d['settings']??[]) as $key=>$value) { if (!preg_match('/^[a-z0-9_]{1,120}$/',$key)) continue; $pdo->prepare('INSERT INTO site_settings (setting_key,setting_value) VALUES (?,?) ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value)')->execute([$key,(string)$value]); }
        jsonResponse(['success'=>true,'message'=>'تنظیمات ذخیره شد.']);
    }
    jsonResponse(['success'=>false,'message'=>'مسیر مورد نظر پیدا نشد.'],404);
}
