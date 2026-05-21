// نظام إدارة الحالة المحلي للمنصة
const app = {
    currentUser: null,

    toggleAuthForm: function(showLogin) {
        document.getElementById('login-form').style.display = showLogin ? 'block' : 'none';
        document.getElementById('register-form').style.display = showLogin ? 'none' : 'block';
    },

    switchSection: function(sectionId) {
        document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
        document.querySelectorAll('.nav-links li').forEach(l => l.classList.remove('active'));
        document.getElementById(sectionId).classList.add('active');
        event.currentTarget.classList.add('active');
    },

    login: async function() {
        const email = document.getElementById('auth-email').value;
        const password = document.getElementById('auth-pass').value;

        if(!email || !password) return alert("يرجى ملء جميع الحقول");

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
                document.getElementById('admin-link').style.display = 'flex';
                this.loadUsersList();
            }
        } else {
            alert(data.message);
        }
    },

    register: async function() {
        const name = document.getElementById('reg-name').value;
        const email = document.getElementById('reg-email').value;
        const password = document.getElementById('reg-pass').value;

        if(!name || !email || !password) return alert("يرجى ملء جميع الحقول");

        const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });

        const data = await response.json();
        alert(data.message);
        if(response.ok) {
            this.toggleAuthForm(true);
        }
    },

    loadUsersList: async function() {
        const response = await fetch('/api/admin/users');
        const users = await response.json();
        const tbody = document.getElementById('users-table-body');
        tbody.innerHTML = users.map(u => `
            <tr>
                <td>${u.name}</td>
                <td>${u.email}</td>
                <td>${u.role === 'admin' ? 'مشرف' : 'طالب'}</td>
                <td>${u.is_active ? 'نشط' : 'معطل'}</td>
            </tr>
        `).join('');
    }
};