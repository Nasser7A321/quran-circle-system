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
    const modal = document.getElementById('circleModal');
    const form = document.getElementById('circleForm');
    const title = document.getElementById('circleModalTitle');
    const teacherSelect = document.getElementById('circle-teacher');
    
    title.textContent = id ? 'تعديل حلقة' : 'إنشاء حلقة جديدة';
    form.reset();
    document.getElementById('edit-circle-id').value = id || '';
    
    // Load teachers into select
    const teachers = DataManager.get('users').filter(u => u.role === 'teacher');
    teacherSelect.innerHTML = '<option value="">اختر معلماً...</option>' + 
        teachers.map(t => `<option value="${t.id}">${t.name}</option>`).join('');
    
    if (id) {
        const circle = DataManager.get('circles').find(c => c.id === parseInt(id));
        document.getElementById('circle-name').value = circle.name;
        document.getElementById('circle-level').value = circle.level;
        teacherSelect.value = circle.teacherId;
    }
    
    modal.style.display = 'block';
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
            <td>
                <div class="flex" style="gap:10px; align-items:center;">
                    <div class="user-avatar" style="width:30px; height:30px; font-size:0.7rem; background: var(--secondary);">${parent.name[0]}</div>
                    <span>${parent.name}</span>
                </div>
            </td>
            <td><span class="badge badge-info">${(parent.children || []).length} أبناء</span></td>
            <td>
                <div class="flex" style="gap:5px;">
                    <button class="btn btn-secondary btn-sm" onclick="editUser(${parent.id}, 'parent')" title="تعديل"><i class="fas fa-edit"></i></button>
                    <button class="btn btn-danger btn-sm" onclick="deleteUser(${parent.id})" title="حذف"><i class="fas fa-trash"></i></button>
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
    
    const extraFields = document.getElementById('extra-fields');
    extraFields.innerHTML = '';
    
    const users = DataManager.get('users');
    const circles = DataManager.get('circles');
    const user = id ? users.find(u => u.id === parseInt(id)) : null;

    if (role === 'student') {
        const circleOptions = circles.map(c => `<option value="${c.id}" ${user && c.students.includes(user.id) ? 'selected' : ''}>${c.name}</option>`).join('');
        extraFields.innerHTML = `
            <div class="form-group">
                <label>الحلقة</label>
                <select id="student-circle" class="form-control">
                    <option value="">اختر حلقة...</option>
                    ${circleOptions}
                </select>
            </div>
        `;
    } else if (role === 'parent') {
        const students = users.filter(u => u.role === 'student');
        const studentOptions = students.map(s => `<option value="${s.id}" ${user && user.children && user.children.includes(s.id) ? 'selected' : ''}>${s.name}</option>`).join('');
        extraFields.innerHTML = `
            <div class="form-group">
                <label>الأبناء (يمكن اختيار أكثر من واحد)</label>
                <select id="parent-children" class="form-control" multiple style="height: 100px;">
                    ${studentOptions}
                </select>
                <small class="text-muted">اضغط Ctrl لاختيار أكثر من طالب</small>
            </div>
        `;
    }

    if (id && user) {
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
    const id = document.getElementById('edit-user-id').value ? parseInt(document.getElementById('edit-user-id').value) : null;
    const role = document.getElementById('user-role').value;
    
    const userData = {
        name: document.getElementById('new-name').value,
        username: document.getElementById('new-username').value,
        password: document.getElementById('new-password').value,
        role: role,
        joinDate: id ? DataManager.get('users').find(u => u.id === id).joinDate : new Date().toISOString().split('T')[0]
    };

    if (role === 'parent') {
        const selectedChildren = Array.from(document.getElementById('parent-children').selectedOptions).map(opt => parseInt(opt.value));
        userData.children = selectedChildren;
    }

    let savedUser;
    if (id) {
        DataManager.update('users', id, userData);
        savedUser = { ...userData, id: id };
        Utils.showToast('تم التحديث بنجاح', 'success');
    } else {
        savedUser = DataManager.add('users', userData);
        Utils.showToast('تمت الإضافة بنجاح', 'success');
    }

    // Handle Student-Circle relationship
    if (role === 'student') {
        const circleId = document.getElementById('student-circle').value;
        const circles = DataManager.get('circles');
        
        // Remove student from all circles first
        circles.forEach(c => {
            if (c.students.includes(savedUser.id)) {
                c.students = c.students.filter(sid => sid !== savedUser.id);
                DataManager.update('circles', c.id, c);
            }
        });

        // Add to selected circle
        if (circleId) {
            const circle = circles.find(c => c.id === parseInt(circleId));
            if (circle && !circle.students.includes(savedUser.id)) {
                circle.students.push(savedUser.id);
                DataManager.update('circles', circle.id, circle);
            }
        }
    }

    closeModal('userModal');
    loadAllData();
    loadStats();

    // Circle Form Listener
    const circleForm = document.getElementById('circleForm');
    if (circleForm) {
        circleForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('edit-circle-id').value ? parseInt(document.getElementById('edit-circle-id').value) : null;
            const circleData = {
                name: document.getElementById('circle-name').value,
                level: document.getElementById('circle-level').value,
                teacherId: parseInt(document.getElementById('circle-teacher').value),
                time: '08:00 AM',
                students: id ? DataManager.get('circles').find(c => c.id === id).students : []
            };

            if (id) {
                DataManager.update('circles', id, circleData);
                Utils.showToast('تم تحديث الحلقة بنجاح', 'success');
            } else {
                DataManager.add('circles', circleData);
                Utils.showToast('تم إنشاء الحلقة بنجاح', 'success');
            }
            closeModal('circleModal');
            loadAllData();
            loadStats();
        });
    }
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
