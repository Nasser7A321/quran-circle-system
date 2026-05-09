document.addEventListener('DOMContentLoaded', () => {
    Auth.checkAuth('student');
    const user = Auth.getCurrentUser();
    document.getElementById('user-name').textContent = user.name;
    
    loadStudentData();
    loadTasks();
});

function loadTasks() {
    const user = Auth.getCurrentUser();
    const tasks = DataManager.get('tasks').filter(t => t.studentId === user.id);
    const tasksList = document.getElementById('tasks-list');
    tasksList.innerHTML = '';

    if (tasks.length === 0) {
        tasksList.innerHTML = '<p>لا توجد مهام حالية.</p>';
        return;
    }

    tasks.forEach(task => {
        const div = document.createElement('div');
        div.className = 'card flex-between';
        div.style.marginBottom = '10px';
        div.innerHTML = `
            <div>
                <strong>${task.title}</strong>
                <p style="font-size:0.8rem; color:#666;">التاريخ: ${task.date}</p>
            </div>
            <button class="btn btn-primary btn-sm" onclick="completeTask(${task.id})">إتمام</button>
        `;
        tasksList.appendChild(div);
    });
}

function completeTask(id) {
    DataManager.delete('tasks', id);
    Utils.showToast('تم إكمال المهمة بنجاح!', 'success');
    loadTasks();
}

function showSection(sectionId) {
    document.querySelectorAll('.content-section').forEach(s => s.style.display = 'none');
    document.getElementById(`${sectionId}-section`).style.display = 'block';
    
    document.querySelectorAll('.sidebar-menu a').forEach(a => a.classList.remove('active'));
    event.currentTarget.classList.add('active');
    
    const titles = {
        'my-progress': 'إنجازاتي',
        'my-attendance': 'حضوري',
        'my-tasks': 'المهام والجوائز'
    };
    document.getElementById('section-title').textContent = titles[sectionId];
}

function loadStudentData() {
    const user = Auth.getCurrentUser();
    const progress = DataManager.get('progress').filter(p => p.studentId === user.id);
    const attendance = DataManager.get('attendance').filter(a => a.studentId === user.id);
    
    // Load Progress Table
    const progressTbody = document.querySelector('#student-progress-table tbody');
    progressTbody.innerHTML = '';
    progress.reverse().forEach(p => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${p.date}</td>
            <td>${p.type}</td>
            <td>${p.sura}</td>
            <td>${p.range}</td>
            <td><span class="badge badge-success">${p.grade}</span></td>
        `;
        progressTbody.appendChild(tr);
    });

    // Load Attendance Table
    const attendanceTbody = document.querySelector('#student-attendance-table tbody');
    attendanceTbody.innerHTML = '';
    attendance.reverse().forEach(a => {
        const tr = document.createElement('tr');
        const statusClass = a.status === 'حاضر' ? 'badge-success' : (a.status === 'غائب' ? 'badge-danger' : 'badge-warning');
        tr.innerHTML = `
            <td>${a.date}</td>
            <td><span class="badge ${statusClass}">${a.status}</span></td>
            <td>${a.note || '-'}</td>
        `;
        attendanceTbody.appendChild(tr);
    });

    // Update Progress Circle (Mock calculation)
    const progressPercent = Math.min(progress.length * 5, 100); // Just for demo
    const circle = document.getElementById('overall-progress');
    circle.style.background = `conic-gradient(var(--primary-color) ${progressPercent}%, #eee 0%)`;
    circle.querySelector('.progress-value').textContent = `${progressPercent}%`;
}
