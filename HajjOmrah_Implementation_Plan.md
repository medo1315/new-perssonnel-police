# خطة تنفيذ: حج وعمرة - نوع جديد + تسجيل تلقائي + حالة مخصصة

## الهدف
إضافة حقل نوع (حج / عمرة) في دفتر الحج والعمرة، بحيث:
- **الحج** يُسجل تلقائياً في دفتر **المأموريات الخارجية** (`external-mission-ledger`)
- **العمرة** تُسجل تلقائياً في دفتر **الأجازات الدورية** (`annual-leave-ledger`)
- يظهر الحج في حالة الفرد كـ "مأمورية خارجية - حج" بدلاً من "أجازة حج وعمرة"
- تظهر العمرة في حالة الفرد كـ "أجازة حج وعمرة - عمرة"

---

## المرحلة 1: إضافة حقل النوع (Type) لدفتر الحج والعمرة

### 1.1 تحديث تعريف الدفتر (Seeder Files)
**الملفات:**
- `database/seeders/php_ledgers/hajj-umrah-ledger.php`
- `database/seeders/LedgersSeeder.php`

**المطلوب:**
إضافة حقل `type` من نوع `select` بعد حقل `fullName`:
```php
['id' => 'type', 'label' => 'النوع', 'type' => 'select', 'options' => [
    ['value' => 'hajj', 'label' => 'حج'],
    ['value' => 'omrah', 'label' => 'عمرة'],
]],
```

### 1.2 إضافة الحقل في قاعدة البيانات للمشاريع المشغلة
**الملف:** Seeder جديد أو migration

**المطلوب:**
إنشاء `php artisan db:seed` command يضيف حقل `type` في جدول `ledger_fields` للدفتر `hajj-umrah-ledger` لو مش موجود.

---

## المرحلة 2: التسجيل التلقائي في الدفاتر المستهدفة

### 2.1 إنشاء helper method في `LedgersController`
**الملف:** `app/Http/Controllers/LedgersController.php`

**المطلوب:**
إنشاء private method `syncHajjUmrahToTargetLedger(LedgerEntry $entry, array $data)`:
- يقرأ قيمة حقل `type` من القيد الجديد/المحدث
- **لو النوع = حج (`hajj`):**
  - يبحث عن وجود قيد للفرد في `external-mission-ledger` بنفس التواريخ
  - لو موجود: يحدثه
  - لو مش موجود: ينشئ قيد جديد
  - يُنقل الحقول:
    - `departureDate` → `travelDate`
    - `returnDate` → `returnDate`
    - `person_id`, `rank`, `fullName`, `workUnit`, `policeNumber`
- **لو النوع = عمرة (`omrah`):**
  - يبحث عن وجود قيد للفرد في `annual-leave-ledger` بنفس التواريخ
  - لو موجود: يحدثه
  - لو مش موجود: ينشئ قيد جديد
  - يُنقل الحقول:
    - `departureDate` → `fromDate`
    - `returnDate` → `toDate`
    - `person_id`, `rank`, `fullName`, `workUnit`

**الربط بين القيدين:**
نستخدم مفتاح `person_id + ledger_id + travelDate/returnDate` كمفتاح فريد للربط، بدون إضافة أعمدة جديدة.

### 2.2 استدعاء الـ helper عند إنشاء القيد
**الملف:** `app/Http/Controllers/LedgersController.php`

**المطلوب:**
في `storeEntry()`، بعد `DB::commit()`، إضافة:
```php
if ($id === 'hajj-umrah-ledger') {
    $this->syncHajjUmrahToTargetLedger($createdEntries[0], $individualData);
}
```

### 2.3 استدعاء الـ helper عند تحديث القيد
**الملف:** `app/Http/Controllers/LedgersController.php`

**المطلوب:**
في `updateEntry()`، بعد تحديث الحقول، إضافة استدعاء `syncHajjUmrahToTargetLedger`.

### 2.4 حذف القيد المرتبط عند حذف القيد الأصلي
**الملف:** `app/Http/Controllers/LedgersController.php`

**المطلوب:**
في `deleteEntry()` أو `destroyEntry()`، لو `ledger_id === 'hajj-umrah-ledger'` → ابحث عن القيد المرتبط في `external-mission-ledger` أو `annual-leave-ledger` وحذفه.

---

## المرحلة 3: تحديث الحالة (Status) في `PersonnelHelper`

### 3.1 تحديث `secondaryStatusSql()`
**الملف:** `app/Helpers/PersonnelHelper.php`

**المطلوب:**
في قسم الحج والعمرة (اللي كان بيظهر "أجازة حج وعمرة"):
- نعدل الـ subquery بحيث يقرأ حقل `type` من `ledger_entry_values`
- لو `type = 'hajj'` → التصنيف الفرعي يبقى `' - حج'` والتصنيف الرئيسي يتعامل معاه كـ **مأمورية**
- لو `type = 'omrah'` → التصنيف الفرعي يبقى `' - عمرة'` والتصنيف الرئيسي يتعامل معاه كـ **أجازة**

### 3.2 تحديث `secondaryStatusUrlSql()`
**الملف:** `app/Helpers/PersonnelHelper.php`

**المطلوب:**
لو النوع = حج → URL يوجه لـ `missions.index` (tab = external)
لو النوع = عمرة → URL يوجه لـ `vacations.index`

---

## المرحلة 4: تحديث حالة الفرد الرئيسية في `PersonController`

### 4.1 تقسيم الحج والعمرة في SQL الرئيسي
**الملف:** `app/Http/Controllers/PersonController.php`

**المطلوب:**
الـ SQL الكبير في `PersonController` بيتحقق من وجود قيد نشط في الحج والعمرة ضمن قسم الأجازات.

نعدل بحيث:
- العمرة (`omrah`) تفضل في قسم **الأجازات**
- الحج (`hajj`) ينتقل لقسم **المأموريات** (جنب internal/external missions)

ده يتطلب إضافة join على `ledger_entry_values` عشان نعرف النوع من نفس الـ subquery.

---

## المرحلة 5: إعادة تفعيل الحج والعمرة في إحصائيات الصفحة الرئيسية

### 5.1 إلغاء التعليق في `HomeController`
**الملف:** `app/Http/Controllers/HomeController.php`

**المطلوب:**
إلغاء التعليق على `hajj-umrah-ledger` في `leaveLedgerConfigs()` عشان يظهر في إحصائيات الإجازات والمأموريات.

---

## ملاحظات تنفيذية

### متطلبات قبل البدء
- **اختيار المسار:** هل نستخدم `person_id + date` كمفتاح ربط، ولا نضيف عمود `linked_entry_id`؟
  - **الاقتراح:** نبدأ بـ `person_id + date` (بدون تغيير الـ schema)، ولو ظهرت مشاكل نضيف عمود لاحقاً.

### تركيب الحقول بين الدفاتر

| الحقل (حج وعمرة) | الحج → (مأموريات خارجية) | العمرة → (أجازات دورية) |
|---|---|---|
| `person_id` | `person_id` | `person_id` |
| `departureDate` | `travelDate` | `fromDate` |
| `returnDate` | `returnDate` | `toDate` |
| `rank` | `rank` | `rank` |
| `fullName` | `fullName` | `fullName` |
| `workUnit` | `workUnit` | `workUnit` |
| `policeNumber` | `policeNumber` | — |
| `serialNumber` | serial auto | serial auto |
| `location` | (ماينفعش نحدده) | — |

---

## خطوات التشغيل بعد التنفيذ
1. `php artisan migrate` (لو عملنا migration)
2. `php artisan db:seed --class=LedgerFieldsSeeder` (لو عملنا seeder للحقل الجديد)
3. `php artisan optimize`
4. `npm run build`

---

**تاريخ الإنشاء:** 2026-05-18
**الحالة:** جاهز للتنفيذ
