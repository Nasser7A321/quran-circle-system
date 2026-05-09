document.addEventListener('DOMContentLoaded', () => {
    Auth.checkAuth('admin');
    loadStats();
    loadAllData();
    
    const user = Auth.getCurrentUser();
    document.getElementById('user-name').textContent = user.name;
});

function showSection(sectionId) {
    document.querySelectorAll('.content-section').forEach(s => s.style.display = 'none');
    document.getElementById(`${sectionId}-section`).style.display = 'block';
    
    document.querySelectorAll('.sidebar-menu a').forEach(a => a.classList.remove('active'));
    const activeLink = Array.from(document.querySelectorAll('.sidebar-menu a')).find(a => a.getAttribute('onclick').includes(sectionId));
    if (activeLink) activeLink.classList.add('active');
    
    const titles = {
        'overview': 'الرئيسية',
        'students': 'إدارة الطلاب',
        'teachers': 'إدارة المعلمين',
        'parents': 'أولياء الأمور',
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

function loadAllData() {
    loadStudents();
    loadTeachers();
    loadParents();
    loadCircles();
    loadRecentActivities();
}

function loadRecentActivities() {
    const progress = DataManager.get('progress').slice(-5).reverse();
    const users = DataManager.get('users');
    const tbody = document.getElementById('recent-activities');
    if (!tbody) return;
    
    if (progress.length === 0) {
        tbody.innerHTML = '<tr><td colspan="3" class="text-center">لا توجد نشاطات حديثة</td></tr>';
        return;
    }

    tbody.innerHTML = '';
    progress.forEach(p => {
        const student = users.find(u => u.id === p.studentId);
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>تسجيل ${p.type} (${p.sura})</td>
            <td>${student ? student.name : 'طالب'}</td>
            <td>${p.date}</td>
        `;
        tbody.appendChild(tr);
    });
}

function editUser(id, role) {
    openUserModal(role, id);
}

function editCircle(id) {
    openCircleModal(id);
}

function deleteCircle(id) {
    if (confirm('هل أنت متأكد من حذف هذه الحلقة؟')) {
        DataManager.delete('circles', id);
        loadCircles();
        loadStats();
        Utils.showToast('تم حذف الحلقة بنجاح', 'info');
    }
}

function openCircleModal(id = null) {
    // For now, use a simple prompt or implement a full modal if needed
    // Let's implement a basic version to ensure it works
    const circles = DataManager.get('circles');
    const teachers = DataManager.get('users').filter(u => u.role === 'teacher');
    
    if (id) {
        const circle = circles.find(c => c.id === id);
        const newName = prompt('اسم الحلقة:', circle.name);
        if (newName) {
            DataManager.update('circles', id, { ...circle, name: newName });
            loadCircles();
            Utils.showToast('تم التحديث بنجاح', 'success');
        }
    } else {
        const name = prompt('اسم الحلقة الجديدة:');
        if (name) {
            DataManager.add('circles', {
                name: name,
                level: 'مبتدئ',
                teacherId: teachers.length > 0 ? teachers[0].id : null,
                time: '08:00 AM',
                students: []
            });
            loadCircles();
            loadStats();
            Utils.showToast('تمت إضافة الحلقة بنجاح', 'success');
        }
    }
}

function loadStudents() {
    const students = DataManager.get('users').filter(u => u.role === 'student');
    const circles = DataManager.get('circles');
    const tbody = document.querySelector('#students-table tbody');
    tbody.innerHTML = '';
    
    students.forEach(student => {
        const circle = circles.find(c => c.students.includes(student.id));
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <div class="flex" style="gap:10px; align-items:center;">
                    <div class="user-avatar" style="width:30px; height:30px; font-size:0.7rem;">${student.name[0]}</div>
                    <span>${student.name}</span>
                </div>
            </td>
            <td>${circle ? circle.name : '<span class="text-muted">غير مسجل</span>'}</td>
            <td>${student.joinDate || '2024-01-01'}</td>
            <td>
                <div class="flex" style="gap:5px;">
                    <button class="btn btn-secondary btn-sm" onclick="editUser(${student.id}, 'student')"><i class="fas fa-edit"></i></button>
                    <button class="btn btn-danger btn-sm" onclick="deleteUser(${student.id})"><i class="fas fa-trash"></i></button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function loadTeachers() {
    const teachers = DataManager.get('users').filter(u => u.role === 'teacher');
    const circles = DataManager.get('circles');
    const tbody = document.querySelector('#teachers-table tbody');
    tbody.innerHTML = '';
    
    teachers.forEach(teacher => {
        const teacherCircles = circles.filter(c => c.teacherId === teacher.id);
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${teacher.name}</td>
            <td>${teacherCircles.length} حلقات</td>
            <td><span class="badge badge-success">نشط</span></td>
            <td>
                <div class="flex" style="gap:5px;">
                    <button class="btn btn-secondary btn-sm" onclick="editUser(${teacher.id}, 'teacher')"><i class="fas fa-edit"></i></button>
                    <button class="btn btn-danger btn-sm" onclick="deleteUser(${teacher.id})"><i class="fas fa-trash"></i></button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function loadParents() {
    const parents = DataManager.get('users').filter(u => u.role === 'parent');
    const allUsers = DataManager.get('users');
    const tbody = document.querySelector('#parents-table tbody');
    tbody.innerHTML = '';
    
    parents.forEach(parent => {
        const childrenNames = (parent.children || []).map(id => {
            const child = allUsers.find(u => u.id === id);
            return child ? child.name : '';
        }).join('، ');
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${parent.name}</td>
            <td>${childrenNames || '<span class="text-muted">لا يوجد</span>'}</td>
            <td>
                <div class="flex" style="gap:5px;">
                    <button class="btn btn-secondary btn-sm" onclick="editUser(${parent.id}, 'parent')"><i class="fas fa-edit"></i></button>
                    <button class="btn btn-danger btn-sm" onclick="deleteUser(${parent.id})"><i class="fas fa-trash"></i></button>
                </div>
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
            <td>${teacher ? teacher.name : 'غير معين'}</td>
            <td>${circle.level}</td>
            <td>${circle.students.length} طلاب</td>
            <td>
                <div class="flex" style="gap:5px;">
                    <button class="btn btn-secondary btn-sm" onclick="editCircle(${circle.id})"><i class="fas fa-edit"></i></button>
                    <button class="btn btn-danger btn-sm" onclick="deleteCircle(${circle.id})"><i class="fas fa-trash"></i></button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function openUserModal(role, id = null) {
    document.getElementById('user-role').value = role;
    document.getElementById('edit-user-id').value = id || '';
    document.getElementById('userModalTitle').textContent = id ? 'تعديل بيانات' : `إضافة ${getRoleName(role)}`;
    
    if (id) {
        const user = DataManager.get('users').find(u => u.id === id);
        document.getElementById('new-name').value = user.name;
        document.getElementById('new-username').value = user.username;
        document.getElementById('new-password').value = user.password;
    } else {
        document.getElementById('userForm').reset();
    }
    
    document.getElementById('userModal').style.display = 'block';
}

function getRoleName(role) {
    const roles = { 'student': 'طالب', 'teacher': 'معلم', 'parent': 'ولي أمر' };
    return roles[role] || 'مستخدم';
}

function closeModal(id) {
    document.getElementById(id).style.display = 'none';
}

document.getElementById('userForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('edit-user-id').value;
    const role = document.getElementById('user-role').value;
    const userData = {
        name: document.getElementById('new-name').value,
        username: document.getElementById('new-username').value,
        password: document.getElementById('new-password').value,
        role: role,
        joinDate: new Date().toISOString().split('T')[0]
    };
    
    if (id) {
        DataManager.update('users', parseInt(id), userData);
        Utils.showToast('تم التحديث بنجاح', 'success');
    } else {
        DataManager.add('users', userData);
        Utils.showToast('تمت الإضافة بنجاح', 'success');
    }
    closeModal('userModal');
    loadAllData();
    loadStats();
});

function deleteUser(id) {
    if (confirm('هل أنت متأكد من حذف هذا المستخدم؟')) {
        DataManager.delete('users', id);
        loadAllData();
        loadStats();
        Utils.showToast('تم الحذف بنجاح', 'info');
    }
}

function filterTable(tableId, value) {
    const rows = document.querySelectorAll(`#${tableId} tbody tr`);
    const term = value.toLowerCase();
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(term) ? '' : 'none';
    });
}
