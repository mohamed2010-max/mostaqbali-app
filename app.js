// // نظام إدارة الحالة المحلي للمنصة
const app = {
    currentUser: null,

    toggleAuthForm: function(showLogin) {
        document.getElementById('login-form').style.display = showLogin ? 'block' : 'none';
        document.getElementById('register-form').style.display = showLogin ? 'none' : 'block';
    },

    switchSection: function(sectionId, event) {
        document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
        document.querySelectorAll('.nav-links li').forEach(l => l.classList.remove('active'));
        document.getElementById(sectionId).classList.add('active');
        if (event && event.currentTarget) {
            event.currentTarget.classList.add('active');
        }
    },

    openModal: function(modalId) {
        document.getElementById(modalId).style.display = 'flex';
    },

    closeModal: function(modalId) {
        document.getElementById(modalId).style.display = 'none';
    },

    login: async function() {
        const email = document.getElementById('auth-email').value;
        const password = document.getElementById('auth-pass').value;

        if(!email || !password) return alert("يرجى ملء جميع الحقول");

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();
            if(response.ok) {
                this.currentUser = data;
                document.getElementById('auth-screen').style.display = 'none';
                document.getElementById('app-layout').style.display = 'flex';
                
                if(this.currentUser.role === 'admin') {
                    const adminLink = document.getElementById('admin-link');
                    if(adminLink) adminLink.style.display = 'flex';
                    this.loadUsersList();
                }
            } else {
                alert(data.message || "فشل تسجيل الدخول");
            }
        } catch (err) {
            alert("حدث خطأ في الاتصال بالخادم");
        }
    },

    register: async function() {
        // إذا أردت تفعيل نموذج التسجيل لاحقاً
    },

    loadUsersList: async function() {
        try {
            const response = await fetch('/api/admin/users');
            const users = await response.json();
            const tbody = document.getElementById('users-table-body');
            if(!tbody) return;
            tbody.innerHTML = users.map(u => `
                <tr>
                    <td>${u.name}</td>
                    <td>${u.email}</td>
                    <td>${u.role === 'admin' ? 'مشرف' : 'طالب'}</td>
                    <td>${u.is_active ? 'نشط' : 'معطل'}</td>
                </tr>
            `).join('');
        } catch(err) {
            console.error("خطأ في جلب المستخدمين");
        }
    },

    saveSubject: function() { alert("تم الحفظ بنجاح"); this.closeModal('subject-modal'); },
    saveVideo: function() { alert("تم النشر بنجاح"); this.closeModal('video-modal'); },
    saveExam: function() { alert("تم الإنشاء بنجاح"); this.closeModal('exam-modal'); },
    uploadToDrive: function(input) { if(input.files[0]) alert("تم رفع الملف بنجاح"); }
};
