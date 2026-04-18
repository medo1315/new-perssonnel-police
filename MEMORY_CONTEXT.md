# Memory Context

آخر تحديث: 2026-04-18

## ملخص سريع

هذا المشروع هو **نظام شئون الأفراد** بواجهة عربية لإدارة بيانات الأفراد، الإدارات، السجلات/الدفاتر، الفرق، التنبيهات، المرفقات، وبعض وحدات المتابعة اليومية مثل الغياب والراحة والمستشفيات.  
المشروع ليس Laravel starter عاديًا بعد الآن؛ هو تطبيق أعمال كبير ومخصص، مع تشغيل ويب + Electron + تكامل محلي مع ماسح ضوئي على ويندوز.

## الستاك التقني

- Backend: Laravel 12 + PHP 8.2
- Frontend: React 19 + TypeScript + Inertia.js 2 + Vite 7
- UI: Tailwind CSS 4 + Radix UI + Sonner + DataTables
- Auth/Security: Laravel Fortify
- Permissions/Roles: `spatie/laravel-permission`
- Activity Log: `spatie/laravel-activitylog`
- Desktop wrapper: Electron
- Scanner integration: Node/Express bridge داخل `scanner-bridge/`
- PDF/print/export: `fpdf`, `fpdi`, `html2pdf.js`, `jspdf`, `react-to-print`, `pdf-lib`

## التشغيل المحلي الفعلي

- ملف `.env.example` ما زال يشير إلى `sqlite` كقيمة افتراضية.
- لكن ملف `.env` الحالي مضبوط على:
  - `APP_URL=http://localhost:8000`
  - `DB_CONNECTION=mysql`
  - `DB_HOST=127.0.0.1`
  - `DB_PORT=3306`
  - `DB_DATABASE=police-personal-sys-new`
  - `SESSION_DRIVER=database`
  - `QUEUE_CONNECTION=database`
  - `CACHE_STORE=database`
- لذلك بيئة التطوير الفعلية هنا تعتمد على **MySQL/WAMP** أكثر من إعداد Laravel الافتراضي.

## نقاط الدخول الرئيسية

- Routes الويب الأساسية: `routes/web.php`
- Routes الإعدادات: `routes/settings.php`
- Bootstrap الواجهة: `resources/js/app.tsx`
- Dashboard layout الفعلي: `resources/js/layouts/dashboard-layout.tsx`
- مكون السايدبار الفعلي: `resources/js/components/AppSidebar.tsx`
- صفحات الواجهة: `resources/js/pages/**`
- تشغيل Electron: `electron/main.cjs`
- جسر الماسح الضوئي: `scanner-bridge/server.js`
- مشغل ويندوز الكامل: `Run_Full_App.bat`

## السايدبار الحالي

السايدبار المستخدم فعليًا داخل الداشبورد هو:

- `resources/js/components/AppSidebar.tsx`

وليس ملف الـ starter kit الأبسط:

- `resources/js/components/app-sidebar.tsx`

ملاحظات مهمة:

- السايدبار يظهر داخل `DashboardLayout`
- العناصر تُفلتر حسب الصلاحيات عبر `usePermissions().can(...)`
- يعتمد على `route().current(...)` لتحديد العنصر النشط
- يعرض في الهيدر: اسم الجهة الافتراضية، السطر الأول من `header_center_text` إن وجد، شعار الجهة أو شعار النظام، واسم المستخدم الحالي ودوره
- يحتوي في الفوتر على زر `تسجيل الخروج`

تجميعات السايدبار الحالية:

- `القائمة الرئيسية`
- `الاستعلامات`
- `٤٣`
- `الدفاتر والسجلات`
- `البيانات`
- `الإدارة والصيانة`

محتويات كل تجميع كما هي معرفة حاليًا:

- `القائمة الرئيسية`: الرئيسية، الدرجات، الجهات، الأقسام الفرعية، إضافة فرد، إدارة الأفراد
- `الاستعلامات`: الإستعلامات
- `٤٣`: دفتر ٤٣، الغياب، المستشفى، الراحات
- `الدفاتر والسجلات`: الدفاتر، السجلات
- `البيانات`: الأجازات، المأموريات، الإنتداب، الملاحظة السرية، الفرق، تقرير الفرق، الطابور الثقافي، الترقيات
- `الإدارة والصيانة`: إدارة المستخدمين، التنبيهات والمتابعة، إدارة الإشعارات، إعدادات الطباعة والنظام، النسخ الاحتياطي، سجل النشاط

الربط الحالي بين عناصر السايدبار والمسارات:

- `الرئيسية` -> `dashboard`
- `الدرجات` -> `rank-overview`
- `الجهات` -> `departments.index`
- `الأقسام الفرعية` -> `departments.default-sub-departments`
- `إضافة فرد` -> `persons.add`
- `إدارة الأفراد` -> `persons.index`
- `الإستعلامات` -> `personnel.inquiry`
- `دفتر ٤٣` -> `reports.ledger43`
- `الغياب` -> `absences.index`
- `المستشفى` -> `hospitals.index`
- `الراحات` -> `rests.index`
- `الدفاتر` -> `ledgers.index`
- `السجلات` -> `person-records`
- `الأجازات` -> `vacations.index`
- `المأموريات` -> `missions.index`
- `الإنتداب` -> `secondments.index`
- `الملاحظة السرية` -> `secret-monitoring.index`
- `الفرق` -> `teams.index`
- `تقرير الفرق` -> `teams.report`
- `الطابور الثقافي` -> `cultural-parade.index`
- `الترقيات` -> `promotions.index`
- `إدارة المستخدمين` -> `users.index`
- `التنبيهات والمتابعة` -> `reminders.index`
- `إدارة الإشعارات` -> `notifications.settings`
- `إعدادات الطباعة والنظام` -> `settings.print`
- `النسخ الاحتياطي` -> `backup.index`
- `سجل النشاط` -> `activity-log.index`

## كيف يعمل التطبيق

### 1. النطاق الوظيفي الأساسي

- إدارة الأفراد `Personnel`
- إدارة الجهات والإدارات الفرعية `Department` / `SubDepartment`
- إدارة الرتب والفئات
- نظام دفاتر/سجلات ديناميكي قائم على التعريفات `Ledgers`
- سجلات ومرفقات الأفراد
- فرق التدريب/المأموريات `Teams`
- تنبيهات وإشعارات وتذكيرات
- تقارير متخصصة
- وحدات تشغيلية حديثة: `Rests`, `Absences`, `Hospitals`

### 2. قاعدة معمارية مهمة جدًا: الجهة الافتراضية

فكرة **الجهة الافتراضية** محورية في النظام. كثير من الشاشات والاستعلامات لا تعرض كل البيانات، بل تقيّد النتائج على `Department::where('default', true)`.

هذا ظاهر بوضوح في:

- `HomeController`
- `LedgersController`
- `DepartmentController`
- `TeamController`
- `HospitalController`
- أجزاء من الإشعارات والتقارير

أي تعديل في التقارير أو العدادات أو البحث يجب أن يراجع دائمًا:  
هل النتيجة مطلوبة على مستوى النظام كله أم على مستوى الجهة الافتراضية فقط؟

### 3. نظام الدفاتر هو قلب المشروع

الدفاتر ليست جداول ثابتة لكل نوع. هناك طبقة تعريف ديناميكية:

- `ledger_definitions`: تعريف الدفتر
- `ledger_fields`: الحقول ووصفها ونوعها وترتيبها
- `ledger_entries`: السجلات
- `ledger_entry_values`: القيم الفعلية لكل حقل

ملفات مهمة هنا:

- `app/Models/LedgerDefinition.php`
- `app/Models/LedgerField.php`
- `app/Models/LedgerEntry.php`
- `app/Http/Controllers/LedgersController.php`
- `database/seeders/php_ledgers/*`

ملاحظات عملية:

- كثير من التقارير المتخصصة ليست نظامًا منفصلًا، بل واجهات خاصة فوق دفاتر بعينها.
- `LedgerEntry` يحذف القيم التابعة له يدويًا عند الحذف.
- بعض الأحداث تسجل يدويًا في الـ activity log بدل الاعتماد فقط على الـ trait.
- تغييرات الحقول أو المفاتيح `key` قد تكسر الفلاتر، التقارير، التنبيهات، والتصدير.

### 4. الإدارات الفرعية أصبحت هرمية

اعتبارًا من migration بتاريخ **2026-04-11** تمت إضافة `parent_id` إلى `sub_departments`.

الملفات الأساسية:

- `database/migrations/2026_04_11_231710_add_parent_id_to_sub_departments_table.php`
- `app/Models/SubDepartment.php`
- `app/Http/Controllers/DepartmentController.php`

سلوك مهم:

- `SubDepartment::parent()` و `children()`
- `getAllDescendantIds()` و `getRecursiveIds()` مستخدمتان فعليًا في:
  - عدّ الأفراد تحت الإدارة الفرعية
  - عرض breakdown للإدارات
  - البحث في وحدات مثل `Hospitals`

أي استعلام جديد يعتمد على `sub_department_id` يجب أن يحدد صراحة:  
هل المطلوب العقدة فقط أم العقدة وكل ذريتها؟

### 5. الفرق ليست معزولة عن الدفاتر

`TeamController` لا يدير فرقًا فقط، بل يربط أعضاء الفرق تلقائيًا بالدفاتر المناسبة حسب نوع الفرقة والرتبة.

أمثلة من السلوك الحالي:

- عند إنشاء فريق مع أعضاء: يتم `sync` ثم `registerTeamMembersInLedger()`
- عند تعديل الفريق: يتم مزامنة التغييرات إلى الدفاتر
- عند حفظ النتائج: يتم تحديث حقول داخل سجلات الدفاتر المناسبة

هذا يعني أن أي تغيير في منطق الفرق قد يسبب أثرًا جانبيًا داخل الدفاتر.

### 6. الإشعارات والتذكيرات مجدولة

يوجد نظامان:

- `Notification`
- `Reminder`

مصادر مهمة:

- `app/Services/NotificationService.php`
- `app/Console/Commands/CheckNotifications.php`
- `routes/console.php`
- `app/Traits/HasReminders.php`

الجدولة الحالية:

- نسخ احتياطي تلقائي يوميًا الساعة `02:00`
- فحوصات تنبيهات كل 4 ساعات
- فحص التذكيرات كل دقيقة

أمثلة على التنبيهات:

- قرب انتهاء الرخص
- التقييمات المستحقة
- انتهاء المأموريات
- انتهاء الإجازات
- رفع حظر السلاح الطبي
- التذكيرات اليدوية

### 7. تشغيل Electron والماسح الضوئي يعتمد على ويندوز

`electron/main.cjs` يقوم فعليًا بـ:

- محاولة اكتشاف PHP من WAMP
- تشغيل `php artisan serve`
- تشغيل `php artisan schedule:work`
- فتح التطبيق على `http://127.0.0.1:8000`

أما `scanner-bridge/server.js` فهو Express bridge محلي:

- يعمل على المنفذ `3500`
- يشغّل PowerShell/WIA
- يفتح واجهة الماسح
- يحول الصورة إلى JPEG
- يعيدها Base64

`ScannerController` يبدأ الجسر عبر `start-hidden.vbs`.

هذه الأجزاء **Windows-specific** بشكل واضح، وأي تعديل فيها يجب اختباره على ويندوز فعلًا.

## الوحدات/الكنترولرز الأهم

- `HomeController`: لوحة المعلومات والإحصاءات الأساسية
- `PersonController`: CRUD الأفراد، الاستعلام، الطباعة، التقارير
- `DepartmentController`: الجهات، الجهة الافتراضية، البنية الهرمية للإدارات الفرعية
- `LedgersController`: عرض الدفاتر، الإدخالات، الفلاتر، التصدير، التقارير المتخصصة
- `PersonRecordController`: سجلات الأفراد ومرفقاتهم
- `TeamController`: الفرق + التكامل مع الدفاتر + النتائج
- `NotificationController` و `NotificationSettingsController`
- `ReminderController`
- `VacationController`, `RestController`, `AbsenceController`, `HospitalController`
- `BackupController`: إنشاء واسترجاع النسخ الاحتياطية

## النماذج/الجداول المركزية

- `Personnel`
- `Department`
- `SubDepartment`
- `Rank`, `RankCategory`
- `LedgerDefinition`, `LedgerField`, `LedgerEntry`, `LedgerEntryValue`
- `PersonnelRecord`, `PersonnelRecordAttachment`
- `Team` + pivot table `team_personnel`
- `Notification`, `NotificationSetting`
- `Reminder`
- `DailyStatistic`
- `Absence`
- `Rest`
- `Hospital`

## ملاحظات عن البيانات والبذور

- `DatabaseSeeder` الحالي يشغّل فقط:
  - `PermissionsSeeder`
  - `RolesSeeder`
  - `AddRestPermissionsSeeder`
  - `AddAbsencePermissionsSeeder`
  - `NotificationSettingsSeeder`
- تعريفات كثير من الدفاتر موجودة داخل `database/seeders/php_ledgers/`
- توجد أعداد كبيرة من seeders و scripts الجذرية لإصلاح بيانات قديمة أو استيراد أو تنظيف

استنتاج عملي:  
إعادة بناء قاعدة البيانات من الصفر قد تحتاج أكثر من `DatabaseSeeder` وحده، لأن المشروع يحمل تاريخًا من seeders وعمليات تصحيح يدوية.

## التغييرات الحديثة في قاعدة البيانات

أحدث migrations الملحوظة حتى الآن:

- `2026-04-11`: إنشاء `prisons`
- `2026-04-11`: إضافة `parent_id` إلى `sub_departments`
- `2026-04-14`: إنشاء `hospitals`
- `2026-04-14`: تحويل `hospitals.date` إلى `start_date` وإضافة `end_date`

قبلها مباشرة أيضًا:

- `2026-03-26`: إنشاء `rests`
- `2026-03-28`: إنشاء `absences`
- `2026-03-16`: إعدادات الطباعة + إعدادات النظام + شعار الإدارة
- `2026-03-12`: `is_driver` للأفراد وأرشفة إدخالات الدفاتر

## ملفات يجب فحصها أولًا قبل أي تعديل كبير

- `routes/web.php`
- `app/Http/Controllers/LedgersController.php`
- `app/Http/Controllers/PersonController.php`
- `app/Http/Controllers/DepartmentController.php`
- `app/Http/Controllers/TeamController.php`
- `app/Services/NotificationService.php`
- `app/Models/Personnel.php`
- `app/Models/SubDepartment.php`
- `resources/js/pages/dashboard/**`

## أوامر مفيدة

```bash
composer dev
composer test
php artisan migrate
php artisan db:seed
php artisan app:check-notifications
npm run dev
npm run build
npm run electron
npm run electron:build
```

وفي بيئة ويندوز الحالية يوجد أيضًا:

```bat
Run_Full_App.bat
```

## ملاحظات عمل مهمة لأي مطور/وكيل لاحق

- لا تفترض أن `.env.example` يعكس بيئة التشغيل الفعلية.
- لا تتجاهل منطق `default department` عند قراءة أو تعديل الاستعلامات.
- لا تتعامل مع `sub_department_id` كعلاقة مسطحة دائمًا؛ هناك هيكل شجري فعلي الآن.
- أي تعديل في `ledger_fields.key` أو تعريفات الدفاتر قد يكسر أكثر من شاشة.
- منطق الفرق، التنبيهات، والإجازات مرتبط مباشرة بالدفاتر وليس منفصلًا عنها.
- المشروع يحتوي عددًا كبيرًا من scripts جذرية لأغراض import/debug/fix؛ افحص الجذر قبل حذف شيء أو استبدال مسار قائم.
- اختبارات Pest موجودة، لكن التغطية لا تبدو شاملة مقارنة بحجم الدومين؛ الاعتماد على قراءة الكود والتحقق اليدوي ما يزال مهمًا.

## خلاصة سريعة

إذا أردت فهم المشروع بسرعة:

1. ابدأ من `routes/web.php`
2. افهم `Personnel` و `Department/SubDepartment`
3. افهم طبقة `Ledgers`
4. راجع `TeamController` و `NotificationService`
5. راقب دائمًا تأثير الجهة الافتراضية والهيكل الهرمي للإدارات الفرعية
