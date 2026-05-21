const express = require('express');
const { Pool } = require('pg');
const path = require('path');

const app = express();
app.use(express.json());

// الاتصال بقاعدة البيانات عبر المتغير البيئي السحابي
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

// تشغيل ملفات الواجهة تلقائياً
app.use(express.static(path.join(__dirname)));

// مسار تسجيل الدخول
app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "المستخدم غير موجود" });
        }
        const user = result.rows[0];
        if (user.password_hash !== password) {
            return res.status(401).json({ message: "كلمة المرور خاطئة" });
        }
        res.json({ name: user.name, email: user.email, role: user.role });
    } catch (err) {
        res.status(500).json({ message: "خطأ في السيرفر الداخلي" });
    }
});

// مسار تسجيل حساب جديد
app.post('/api/auth/register', async (req, res) => {
    const { name, email, password } = req.body;
    try {
        await pool.query(
            'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)',
            [name, email, password]
        );
        res.json({ message: "تم إنشاء الحساب بنجاح! يمكنك تسجيل الدخول الآن." });
    } catch (err) {
        if (err.code === '23505') return res.status(400).json({ message: "البريد الإلكتروني مسجل بالفعل" });
        res.status(500).json({ message: "خطأ أثناء التسجيل" });
    }
});

// جلب قائمة المستخدمين للوحة التحكم
app.get('/api/admin/users', async (req, res) => {
    try {
        const result = await pool.query('SELECT name, email, role, is_active FROM users');
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ message: "خطأ في جلب البيانات" });
    }
});

// توجيه الرابط لعرض الصفحة الرئيسية دائمًا
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`السيرفر يعمل على المنفذ ${PORT}`));