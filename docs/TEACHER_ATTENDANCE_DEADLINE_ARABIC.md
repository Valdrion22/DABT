# نظام مهلة تسجيل الحضور للمعلمين

## 📋 نظرة عامة

### القواعد الجديدة

#### للطلاب 👨‍🎓
**يجب أن لا يكون الطالب غاب في أي حصة بدون عذر لكي يحصل على حضور اليوم كامل**

- يجب حضور جميع الحصص للحصول على حضور اليوم كامل
- الغياب في حصة واحدة بدون عذر = غياب اليوم كامل
- مثال: حضر 6 حصص وغاب في حصة واحدة = غائب لليوم كامل

#### للمعلمين 👨‍🏫
**إذا انشغل أو خرج من الحصة ولم يسجل الغياب يلغى غياب حصته**

- أمام المعلم 10 دقائق بعد انتهاء الحصة لتسجيل الحضور
- إذا لم يسجل خلال المهلة → يلغى حضور الحصة تلقائياً
- رسالة تظهر: "غياب حصتك ملغي"
- إذا تكرر عدم التسجيل → يذهب إشعار للإدارة:
  - المدير
  - مساعد المدير
  - مسؤول الغياب

## 🚀 خطوات التفعيل

### الخطوة 1: تطبيق التحديثات على قاعدة البيانات

```bash
supabase db push
```

أو يدوياً في Supabase SQL Editor:
- افتح لوحة تحكم Supabase
- اذهب إلى SQL Editor
- انسخ محتوى ملف `supabase/migrations/20250507000001_teacher_attendance_deadline.sql`
- شغل الكود

### الخطوة 2: إعداد المفتاح السري

أضف إلى ملف `.env.local`:
```env
CRON_SECRET=مفتاح-سري-عشوائي-هنا
```

لتوليد مفتاح سري:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### الخطوة 3: حفظ المفتاح في Supabase

في Supabase SQL Editor:
```sql
INSERT INTO vault.secrets (name, secret)
VALUES ('cron_secret', 'المفتاح-السري-هنا')
ON CONFLICT (name) DO UPDATE SET secret = EXCLUDED.secret;

GRANT USAGE ON SCHEMA vault TO postgres, service_role;
```

### الخطوة 4: جدولة المهمة التلقائية

```sql
CREATE EXTENSION IF NOT EXISTS pg_cron;

SELECT cron.schedule(
  'check-attendance-deadlines',
  '*/5 * * * *',
  $$
  SELECT
    net.http_post(
      url := 'https://نطاقك.com/api/cron/check-attendance-deadlines',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || current_setting('app.settings.cron_secret', true)
      ),
      timeout_milliseconds := 30000
    ) AS request_id;
  $$
);
```

### الخطوة 5: التحقق من التفعيل

```sql
-- تحقق من جدولة المهمة
SELECT * FROM cron.job WHERE jobname = 'check-attendance-deadlines';

-- اختبر الوظيفة يدوياً
SELECT * FROM check_and_cancel_overdue_attendance_sessions();
```

## 📱 كيفية الاستخدام

### للمعلمين

#### عند فتح جلسة الحضور:
1. افتح جلسة الحضور كالمعتاد
2. ستظهر لك مؤقت يعد تنازلياً
3. امسح بطاقات الطلاب
4. اضغط "إنهاء" قبل انتهاء الوقت (10 دقائق)

#### ماذا يحدث إذا انتهى الوقت؟
- يتم إلغاء حضور الحصة تلقائياً
- تظهر رسالة: "غياب حصتك ملغي"
- يتم تسجيل مخالفة
- يتم إرسال إشعار للإدارة

#### التنبيهات:
- **أخضر**: وقت كافٍ متبقي
- **أصفر**: أقل من 5 دقائق متبقية
- **أحمر**: انتهى الوقت

### للإدارة

#### عرض المخالفات:
```
/dashboard/attendance/violations
```

#### من يمكنه الوصول:
- المدير (Admin)
- المدير (Principal)
- مساعد المدير (Vice Principal)
- مسؤول الغياب (Attendance Officer)

#### ماذا سترى:
- إجمالي المخالفات (آخر 30 يوم)
- المعلمين الأكثر مخالفة
- المخالفات الأخيرة (آخر 7 أيام)
- تفاصيل كل مخالفة

#### الإشعارات:
تصل إشعارات تلقائية عند:
- كل مخالفة جديدة
- المخالفات المتكررة (أولوية عالية)

**مثال على الإشعار:**
```
تنبيه: عدم تسجيل حضور الحصة

المعلم: أحمد محمد
الصف: الصف العاشر - 7 - أ
الحصة: الحصة الثانية
التاريخ: 2025-05-07

لم يتم تسجيل حضور الطلاب خلال 10 دقائق من انتهاء الحصة.
تم إلغاء حضور الحصة تلقائياً.

عدد المخالفات في آخر 7 أيام: 2
```

### للطلاب

**لا يوجد إجراء مطلوب** - النظام يعمل تلقائياً:
- يتتبع حضورك في كل حصة
- يحسب حضورك اليومي
- يطبق القاعدة: يجب حضور جميع الحصص

## 📊 المراقبة

### التحقق من عمل النظام

```sql
-- عرض آخر تشغيلات المهمة التلقائية
SELECT 
  status,
  return_message,
  start_time,
  end_time
FROM cron.job_run_details
WHERE jobid = (SELECT jobid FROM cron.job WHERE jobname = 'check-attendance-deadlines')
ORDER BY start_time DESC
LIMIT 10;
```

### عرض المخالفات الأخيرة

```sql
SELECT 
  v.attendance_date as التاريخ,
  p.full_name_ar as المعلم,
  per.name as الحصة,
  s.name as الشعبة,
  v.detected_at as وقت_الاكتشاف
FROM teacher_attendance_violations v
JOIN profiles p ON p.id = v.teacher_profile_id
JOIN periods per ON per.id = v.period_id
JOIN sections s ON s.id = v.section_id
ORDER BY v.detected_at DESC
LIMIT 20;
```

### نسبة الإلغاء

```sql
SELECT 
  COUNT(*) FILTER (WHERE is_auto_cancelled = true) as الملغاة,
  COUNT(*) as الإجمالي,
  ROUND(100.0 * COUNT(*) FILTER (WHERE is_auto_cancelled = true) / COUNT(*), 2) as النسبة_المئوية
FROM attendance_sessions
WHERE attendance_date >= CURRENT_DATE - INTERVAL '7 days';
```

## 🔧 حل المشاكل

### المشكلة: المهمة التلقائية لا تعمل

**الحل:**
```sql
-- تحقق من تفعيل pg_cron
SELECT * FROM pg_extension WHERE extname = 'pg_cron';

-- تحقق من حالة المهمة
SELECT * FROM cron.job WHERE jobname = 'check-attendance-deadlines';

-- ابحث عن أخطاء
SELECT * FROM cron.job_run_details 
WHERE status = 'failed' 
ORDER BY start_time DESC 
LIMIT 5;
```

### المشكلة: الإشعارات لا تصل

**الحل:**
```sql
-- تحقق من وجود جدول الإشعارات
SELECT COUNT(*) FROM notifications;

-- تحقق من وجود مستلمين
SELECT 
  pr.role,
  COUNT(*) as العدد
FROM profile_roles pr
WHERE pr.role IN ('principal', 'vice_principal', 'attendance_officer')
GROUP BY pr.role;

-- شغل وظيفة الإشعارات يدوياً
SELECT * FROM notify_teacher_attendance_violations();
```

### المشكلة: المهلة لا تُحدد للجلسات

**الحل:**
```sql
-- تحقق من وجود المشغل
SELECT * FROM pg_trigger WHERE tgname = 'set_recording_deadline';

-- تحقق من أوقات انتهاء الحصص
SELECT * FROM periods WHERE ends_at IS NULL;
```

### المشكلة: الجلسات لا تُلغى

**الحل:**
```sql
-- ابحث عن جلسات متأخرة
SELECT 
  id,
  attendance_date,
  recording_deadline_at,
  status,
  is_auto_cancelled
FROM attendance_sessions
WHERE status = 'open'
  AND recording_deadline_at < NOW()
  AND is_auto_cancelled = false;

-- شغل وظيفة الفحص يدوياً
SELECT * FROM check_and_cancel_overdue_attendance_sessions();
```

## 📈 مثال على الجدول الزمني

```
10:00 صباحاً - بداية الحصة
10:45 صباحاً - نهاية الحصة
10:55 صباحاً - انتهاء المهلة (10 دقائق بعد نهاية الحصة)
11:00 صباحاً - تشغيل المهمة التلقائية (كل 5 دقائق)
              - تجد جلسة متأخرة
              - تلغي الجلسة
              - تسجل مخالفة
              - ترسل إشعارات
```

## 🎓 مواد تدريبية

### للمعلمين

**ما الجديد؟**
- لديك 10 دقائق بعد انتهاء الحصة لتسجيل الحضور
- سترى مؤقت يعد تنازلياً
- إذا لم تسجل خلال المهلة، سيتم إلغاء حضور الحصة تلقائياً

**ماذا أفعل؟**
1. افتح جلسة الحضور كالمعتاد
2. امسح بطاقات الطلاب
3. انتبه للمؤقت
4. اضغط "إنهاء" قبل انتهاء الوقت

**نصائح:**
- ابدأ المسح مبكراً
- لا تنتظر حتى آخر دقيقة
- تأكد من إنهاء الجلسة قبل المغادرة

### للطلاب

**ما الجديد؟**
- يجب حضور جميع الحصص للحصول على حضور اليوم كامل
- الغياب في حصة واحدة = غياب اليوم كامل
- إلا إذا كان لديك عذر رسمي

**أمثلة:**
- ✅ حضرت 7 حصص من 7 = حاضر لليوم كامل
- ❌ حضرت 6 حصص وغبت في 1 = غائب لليوم كامل
- ✅ حضرت 6 حصص وعذر في 1 = حاضر لليوم كامل

### للإدارة

**مسؤولياتك:**
- مراقبة المخالفات
- متابعة المعلمين المتكررين
- اتخاذ الإجراءات اللازمة

**كيف تتابع:**
1. افتح لوحة المخالفات يومياً
2. راجع الإشعارات
3. تواصل مع المعلمين المخالفين
4. وثق الإجراءات المتخذة

## 📞 الدعم الفني

إذا واجهت مشاكل:

1. راجع هذا الدليل أولاً
2. راجع قسم حل المشاكل
3. تحقق من سجلات Supabase
4. راجع تفاصيل تشغيل المهمة التلقائية
5. تواصل مع مسؤول النظام

## 📚 مصادر إضافية

- الدليل الكامل: `docs/TEACHER_ATTENDANCE_DEADLINE_SYSTEM.md`
- دليل البدء السريع: `docs/TEACHER_ATTENDANCE_DEADLINE_QUICKSTART.md`
- سكريبت الإعداد: `scripts/setup-attendance-deadline-cron.sql`
- ملف الترحيل: `supabase/migrations/20250507000001_teacher_attendance_deadline.sql`

## ✅ قائمة التحقق

- [ ] تم تطبيق الترحيل بنجاح
- [ ] تم إعداد CRON_SECRET
- [ ] تم حفظ المفتاح في Supabase Vault
- [ ] تم جدولة المهمة التلقائية
- [ ] تم اختبار الوظائف يدوياً
- [ ] الجداول الجديدة موجودة
- [ ] الأعمدة الجديدة موجودة
- [ ] المهمة التلقائية تعمل
- [ ] الإشعارات تصل للإدارة
- [ ] المعلمون على علم بالنظام الجديد

## 🎯 الأهداف المتوقعة

1. **تحسين الانضباط**: المعلمون يسجلون الحضور في الوقت المحدد
2. **دقة البيانات**: بيانات حضور دقيقة وموثوقة
3. **المساءلة**: تتبع واضح للمخالفات
4. **الشفافية**: الجميع يعرف القواعد والعواقب
5. **العدالة**: تطبيق موحد للقواعد على الجميع

## 📊 مؤشرات الأداء

راقب هذه المؤشرات:

1. **معدل المخالفات**: عدد المخالفات أسبوعياً
2. **المعلمون المتكررون**: من لديه 3+ مخالفات
3. **معدل الإلغاء**: نسبة الجلسات الملغاة
4. **وقت الاستجابة**: متوسط وقت تسجيل الحضور

**الهدف:**
- تقليل المخالفات بنسبة 80% خلال شهر
- صفر مخالفات متكررة بعد 3 أشهر
- 95%+ من الجلسات تُسجل في الوقت المحدد
