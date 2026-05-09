document.addEventListener('DOMContentLoaded', () => {
    Auth.checkAuth('teacher');
    const user = Auth.getCurrentUser();
    document.getElementById('user-name').textContent = user.name;
    document.getElementById('attendance-date').valueAsDate = new Date();
    
    loadTeacherData();
    populateSuras();
});

function populateSuras() {
    const suraSelect = document.getElementById('sura-name');
    DataManager.suras.forEach(sura => {
        const opt = document.createElement('option');
        opt.value = sura;
        opt.textContent = sura;
        suraSelect.appendChild(opt);
    });
}

function showSection(sectionId) {
    document.querySelectorAll('.content-section').forEach(s => s.style.display = 'none');
    document.getElementById(`${sectionId}-section`).style.display = 'block';
    
    document.querySelectorAll('.sidebar-menu a').forEach(a => a.classList.remove('active'));
    event.currentTarget.classList.add('active');
    
    const titles = {
        'my-circles': 'حلقاتي',
        'attendance': 'تسجيل الحضور',
        'progress': 'متابعة الحفظ',
        'messages': 'الرسائل'
    };
    document.getElementById('section-title').textContent = titles[sectionId];
}

function loadTeacherData() {
    const user = Auth.getCurrentUser();
    const circles = DataManager.get('circles').filter(c => c.teacherId === user.id);
    const allUsers = DataManager.get('users');
    
    document.getElementById('teacher-circles-count').textContent = circles.length;
    
    let totalStudents = 0;
    const circlesList = document.getElementById('circles-list');
    circlesList.innerHTML = '';
    
    const studentSelect = document.getElementById('student-select');
    studentSelect.innerHTML = '<option value="">اختر طالباً</option>';

    const attendanceTbody = document.querySelector('#attendance-table tbody');
    attendanceTbody.innerHTML = '';

    circles.forEach(circle => {
        totalStudents += circle.students.length;
        
        // Create circle card
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <div class="flex-between" style="margin-bottom: 15px;">
                <h4 style="font-size: 1.2rem; font-weight: 800;">${circle.name}</h4>
                <button class="btn btn-secondary btn-sm" onclick="editCircleInfo(${circle.id})"><i class="fas fa-edit"></i></button>
            </div>
            <div style="display: flex; flex-direction: column; gap: 8px;">
                <div class="flex" style="gap: 10px; color: var(--text-muted);">
                    <i class="fas fa-layer-group" style="width: 20px;"></i>
                    <span>المستوى: ${circle.level}</span>
                </div>
                <div class="flex" style="gap: 10px; color: var(--text-muted);">
                    <i class="fas fa-clock" style="width: 20px;"></i>
                    <span>الوقت: ${circle.time}</span>
                </div>
                <div class="flex" style="gap: 10px; color: var(--text-muted);">
                    <i class="fas fa-users" style="width: 20px;"></i>
                    <span>الطلاب: ${circle.students.length}</span>
                </div>
            </div>
        `;
        circlesList.appendChild(card);

        // Populate student select and attendance table
        circle.students.forEach(studentId => {
            const student = allUsers.find(u => u.id === studentId);
            if (student) {
                // For Progress Select
                const opt = document.createElement('option');
                opt.value = student.id;
                opt.textContent = student.name;
                studentSelect.appendChild(opt);

                // For Attendance Table
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${student.name}</td>
                    <td>
                        <select class="form-control attendance-status" data-student-id="${student.id}">
                            <option value="حاضر">حاضر</option>
                            <option value="غائب">غائب</option>
                            <option value="متأخر">متأخر</option>
                            <option value="بعذر">بعذر</option>
                        </select>
                    </td>
                    <td><input type="text" class="form-control attendance-note" data-student-id="${student.id}"></td>
                `;
                attendanceTbody.appendChild(tr);
            }
        });
    });
    
    document.getElementById('teacher-students-count').textContent = totalStudents;
}

function editCircleInfo(id) {
    const circle = DataManager.get('circles').find(c => c.id === id);
    if (circle) {
        const newName = prompt('اسم الحلقة الجديد:', circle.name);
        const newTime = prompt('وقت الحلقة الجديد:', circle.time);
        if (newName && newTime) {
            DataManager.update('circles', id, { ...circle, name: newName, time: newTime });
            loadTeacherData();
            Utils.showToast('تم تحديث بيانات الحلقة', 'success');
        }
    }
}

function saveAttendance() {
    const date = document.getElementById('attendance-date').value;
    const statuses = document.querySelectorAll('.attendance-status');
    const notes = document.querySelectorAll('.attendance-note');
    const attendanceData = DataManager.get('attendance');

    statuses.forEach((select, index) => {
        const studentId = select.dataset.studentId;
        const status = select.value;
        const note = notes[index].value;

        attendanceData.push({
            id: Date.now() + index,
            studentId: parseInt(studentId),
            teacherId: Auth.getCurrentUser().id,
            date: date,
            status: status,
            note: note
        });
    });

    DataManager.save('attendance', attendanceData);
    Utils.showToast('تم حفظ الحضور بنجاح', 'success');
}

document.getElementById('progressForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const from = document.getElementById('ayah-from').value;
    const to = document.getElementById('ayah-to').value;
    
    const progressData = {
        studentId: parseInt(document.getElementById('student-select').value),
        teacherId: Auth.getCurrentUser().id,
        type: document.getElementById('session-type').value,
        sura: document.getElementById('sura-name').value,
        range: `${from} - ${to}`,
        grade: document.getElementById('grade').value,
        date: new Date().toISOString().split('T')[0]
    };

    DataManager.add('progress', progressData);
    Utils.showToast('تم تسجيل الإنجاز بنجاح', 'success');
    e.target.reset();
});
