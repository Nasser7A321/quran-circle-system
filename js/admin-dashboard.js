document.addEventListener('DOMContentLoaded', () => {
    Auth.checkAuth('admin');
    loadStats();
    loadUsers();
    loadCircles();
    populateTeachers();
    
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
                ${user.role === 'student' ? `
                    <button class="btn btn-accent btn-sm" onclick="viewStudentProfile(${user.id})" title="عرض الملف"><i class="fas fa-user"></i></button>
                    <button class="btn btn-primary btn-sm" onclick="openTransferModal(${user.id}, '${user.name}')" title="نقل حلقة"><i class="fas fa-exchange-alt"></i></button>
                ` : ''}
                <button class="btn btn-secondary btn-sm" onclick="editUser(${user.id})" title="تعديل"><i class="fas fa-edit"></i></button>
                <button class="btn btn-danger btn-sm" onclick="deleteUser(${user.id})" title="حذف"><i class="fas fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function openTransferModal(studentId, studentName) {
    document.getElementById('transfer-student-id').value = studentId;
    document.getElementById('transfer-student-name').value = studentName;
    
    const circles = DataManager.get('circles');
    const select = document.getElementById('new-circle-id');
    select.innerHTML = '<option value="">اختر الحلقة الجديدة</option>';
    circles.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c.id;
        opt.textContent = c.name;
        select.appendChild(opt);
    });
    
    openModal('transferModal');
}

document.getElementById('transferForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const studentId = parseInt(document.getElementById('transfer-student-id').value);
    const newCircleId = parseInt(document.getElementById('new-circle-id').value);
    
    const circles = DataManager.get('circles');
    circles.forEach(c => {
        c.students = c.students.filter(id => id !== studentId);
        if (c.id === newCircleId) {
            c.students.push(studentId);
        }
    });
    
    DataManager.save('circles', circles);
    Utils.showToast('تم نقل الطالب بنجاح', 'success');
    closeModal('transferModal');
    loadCircles();
});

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
                <button class="btn btn-secondary btn-sm" onclick="editCircle(${circle.id})" title="تعديل"><i class="fas fa-edit"></i></button>
                <button class="btn btn-danger btn-sm" onclick="deleteCircle(${circle.id})" title="حذف"><i class="fas fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function populateTeachers() {
    const teachers = DataManager.get('users').filter(u => u.role === 'teacher');
    const select = document.getElementById('circle-teacher');
    select.innerHTML = '<option value="">اختر معلماً</option>';
    teachers.forEach(t => {
        const opt = document.createElement('option');
        opt.value = t.id;
        opt.textContent = t.name;
        select.appendChild(opt);
    });
}

function openModal(id) {
    document.getElementById(id).style.display = 'block';
}

function closeModal(id) {
    document.getElementById(id).style.display = 'none';
    if (id === 'userModal') document.getElementById('userForm').reset();
    if (id === 'circleModal') document.getElementById('circleForm').reset();
}

// User CRUD
document.getElementById('userForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('edit-user-id').value;
    const userData = {
        name: document.getElementById('new-name').value,
        username: document.getElementById('new-username').value,
        password: document.getElementById('new-password').value,
        role: document.getElementById('new-role').value
    };
    
    if (id) {
        DataManager.update('users', parseInt(id), userData);
        Utils.showToast('تم تحديث المستخدم', 'success');
    } else {
        DataManager.add('users', userData);
        Utils.showToast('تم إضافة المستخدم', 'success');
    }
    closeModal('userModal');
    loadUsers();
    loadStats();
});

function editUser(id) {
    const user = DataManager.get('users').find(u => u.id === id);
    if (user) {
        document.getElementById('edit-user-id').value = user.id;
        document.getElementById('new-name').value = user.name;
        document.getElementById('new-username').value = user.username;
        document.getElementById('new-password').value = user.password;
        document.getElementById('new-role').value = user.role;
        document.getElementById('userModalTitle').textContent = 'تعديل مستخدم';
        openModal('userModal');
    }
}

function deleteUser(id) {
    if (confirm('هل أنت متأكد من حذف هذا المستخدم؟')) {
        DataManager.delete('users', id);
        loadUsers();
        loadStats();
        Utils.showToast('تم حذف المستخدم', 'info');
    }
}

// Circle CRUD
document.getElementById('circleForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('edit-circle-id').value;
    const circleData = {
        name: document.getElementById('circle-name').value,
        level: document.getElementById('circle-level').value,
        teacherId: parseInt(document.getElementById('circle-teacher').value),
        time: document.getElementById('circle-time').value,
        students: []
    };
    
    if (id) {
        const oldCircle = DataManager.get('circles').find(c => c.id === parseInt(id));
        circleData.students = oldCircle ? oldCircle.students : [];
        DataManager.update('circles', parseInt(id), circleData);
        Utils.showToast('تم تحديث الحلقة', 'success');
    } else {
        DataManager.add('circles', circleData);
        Utils.showToast('تم إنشاء الحلقة', 'success');
    }
    closeModal('circleModal');
    loadCircles();
    loadStats();
});

function editCircle(id) {
    const circle = DataManager.get('circles').find(c => c.id === id);
    if (circle) {
        document.getElementById('edit-circle-id').value = circle.id;
        document.getElementById('circle-name').value = circle.name;
        document.getElementById('circle-level').value = circle.level;
        document.getElementById('circle-teacher').value = circle.teacherId;
        document.getElementById('circle-time').value = circle.time;
        document.getElementById('circleModalTitle').textContent = 'تعديل حلقة';
        openModal('circleModal');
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

// Student Profile Logic
function viewStudentProfile(id) {
    const student = DataManager.get('users').find(u => u.id === id);
    if (!student) return;
    
    document.getElementById('profile-student-name').textContent = `ملف الطالب: ${student.name}`;
    
    const progress = DataManager.get('progress').filter(p => p.studentId === id);
    const attendance = DataManager.get('attendance').filter(a => a.studentId === id);
    
    const pTbody = document.querySelector('#profile-progress-table tbody');
    pTbody.innerHTML = '';
    progress.reverse().forEach(p => {
        pTbody.innerHTML += `<tr><td>${p.date}</td><td>${p.sura}</td><td>${p.range}</td></tr>`;
    });
    
    const aTbody = document.querySelector('#profile-attendance-table tbody');
    aTbody.innerHTML = '';
    attendance.reverse().forEach(a => {
        aTbody.innerHTML += `<tr><td>${a.date}</td><td><span class="badge ${a.status === 'حاضر' ? 'badge-success' : 'badge-danger'}">${a.status}</span></td></tr>`;
    });
    
    openModal('studentProfileModal');
}
