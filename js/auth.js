const Auth = {
    login: (username, password) => {
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const user = users.find(u => u.username === username && u.password === password);
        
        if (user) {
            localStorage.setItem('currentUser', JSON.stringify(user));
            return { success: true, role: user.role };
        }
        return { success: false, message: 'اسم المستخدم أو كلمة المرور غير صحيحة' };
    },

    logout: () => {
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    },

    getCurrentUser: () => {
        return JSON.parse(localStorage.getItem('currentUser'));
    },

    checkAuth: (requiredRole) => {
        const user = Auth.getCurrentUser();
        if (!user) {
            window.location.href = 'index.html';
            return;
        }
        if (requiredRole && user.role !== requiredRole) {
            window.location.href = 'index.html';
        }
    }
};
