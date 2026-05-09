document.addEventListener('DOMContentLoaded', () => {
    Auth.checkAuth('admin');
    loadStats();
    loadUsers();
    loadCircles();
    
    const user = Auth.getCurrentUser();
    document.getElementById('user-name').textContent = user.name;
});

function showSection(sectionId) {
    document.querySelectorAll('.content-section').forEach(s => s.style.display = 'none');
    document.getElementById(`${sectionId}-section`).style.display = 'block';
    
    document.querySelectorAll('.sidebar-menu a').forEach(a => a.classList.remove('active'));
    event.currentTarget.classList.add('active');
    
    const titles = {
        'overview': 'نظرة عامة',
        'users': 'إدارة المستخدمين',
        'circles': 'إدارة الحلقات',
        'reports': 'التقارير',
        'settings': 'الإعدادات'
    };
    document.getElementById('section-title').textContent = titles[sectionId];
}

function loadStats() {
    const users = DataManager.get('users');
    const circles = DataManager.get('circles');
    
    document.getElementById('total-students').textContent = users.filter(u => u.role === 'student').length;
    document.getElementById('total-teachers').textContent = users.filter(u => u.role === 'teacher').length;
    document.getElementById('total-circles').textContent = circles.length;
}

function loadUsers() {
    const users = DataManager.get('users');
    const tbody = document.querySelector('#users-table tbody');
    tbody.innerHTML = '';
    
    users.forEach(user => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${user.name}</td>
            <td>${user.username}</td>
            <td><span class="badge badge-success">${user.role}</span></td>
            <td>
                <button class="btn btn-secondary btn-sm" onclick="editUser(${user.id})"><i class="fas fa-edit"></i></button>
                <button class="btn btn-danger btn-sm" onclick="deleteUser(${user.id})"><i class="fas fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function loadCircles() {
    const circles = DataManager.get('circles');
    const users = DataManager.get('users');
    const tbody = document.querySelector('#circles-table tbody');
    tbody.innerHTML = '';
    
    circles.forEach(circle => {
        const teacher = users.find(u => u.id === circle.teacherId);
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${circle.name}</td>
            <td>${circle.level}</td>
            <td>${teacher ? teacher.name : 'غير معين'}</td>
            <td>${circle.time}</td>
            <td>
                <button class="btn btn-secondary btn-sm"><i class="fas fa-edit"></i></button>
                <button class="btn btn-danger btn-sm" onclick="deleteCircle(${circle.id})"><i class="fas fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function openModal(id) {
    document.getElementById(id).style.display = 'block';
}

function closeModal(id) {
    document.getElementById(id).style.display = 'none';
}

document.getElementById('userForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const newUser = {
        name: document.getElementById('new-name').value,
        username: document.getElementById('new-username').value,
        password: document.getElementById('new-password').value,
        role: document.getElementById('new-role').value
    };
    
    DataManager.add('users', newUser);
    Utils.showToast('تم إضافة المستخدم بنجاح', 'success');
    closeModal('userModal');
    loadUsers();
    loadStats();
});

function deleteUser(id) {
    if (confirm('هل أنت متأكد من حذف هذا المستخدم؟')) {
        DataManager.delete('users', id);
        loadUsers();
        loadStats();
        Utils.showToast('تم حذف المستخدم', 'info');
    }
}

function deleteCircle(id) {
    if (confirm('هل أنت متأكد من حذف هذه الحلقة؟')) {
        DataManager.delete('circles', id);
        loadCircles();
        loadStats();
        Utils.showToast('تم حذف الحلقة', 'info');
    }
}
