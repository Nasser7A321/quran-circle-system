document.addEventListener('DOMContentLoaded', () => {
    Auth.checkAuth('parent');
    const user = Auth.getCurrentUser();
    document.getElementById('user-name').textContent = user.name;
    
    loadChildrenData();
});

function loadChildrenData() {
    const user = Auth.getCurrentUser();
    const childrenIds = user.children || [];
    const allUsers = DataManager.get('users');
    const allProgress = DataManager.get('progress');
    const allAttendance = DataManager.get('attendance');
    
    const childrenList = document.getElementById('children-list');
    childrenList.innerHTML = '';

    if (childrenIds.length === 0) {
        childrenList.innerHTML = '<div class="card"><p>لا يوجد أبناء مرتبطون بهذا الحساب حالياً.</p></div>';
        return;
    }

    childrenIds.forEach(childId => {
        const child = allUsers.find(u => u.id === childId);
        if (child) {
            const childProgress = allProgress.filter(p => p.studentId === childId).pop(); // Get latest
            const childAttendance = allAttendance.filter(a => a.studentId === childId).pop(); // Get latest
            
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <div class="flex-between">
                    <h3>الابن: ${child.name}</h3>
                    <span class="badge badge-success">نشط</span>
                </div>
                <div class="grid" style="display:grid; grid-template-columns: 1fr 1fr; gap:20px; margin-top:15px;">
                    <div class="stat-card">
                        <span class="label">آخر إنجاز</span>
                        <span class="value" style="font-size:1.1rem;">
                            ${childProgress ? `${childProgress.sura} (${childProgress.range})` : 'لا يوجد سجل'}
                        </span>
                    </div>
                    <div class="stat-card">
                        <span class="label">آخر حالة حضور</span>
                        <span class="badge ${childAttendance?.status === 'حاضر' ? 'badge-success' : 'badge-danger'}">
                            ${childAttendance ? childAttendance.status : 'لم يسجل'}
                        </span>
                    </div>
                </div>
                <div class="mt-20">
                    <h4>إحصائيات سريعة:</h4>
                    <p>إجمالي الحفظ: ${allProgress.filter(p => p.studentId === childId).length} جلسة</p>
                    <p>نسبة الحضور: ${calculateAttendanceRate(childId)}%</p>
                </div>
                <button class="btn btn-secondary mt-20" onclick="viewDetailedReport(${childId})">عرض التقرير الكامل</button>
            `;
            childrenList.appendChild(card);
        }
    });
}

function calculateAttendanceRate(studentId) {
    const attendance = DataManager.get('attendance').filter(a => a.studentId === studentId);
    if (attendance.length === 0) return 0;
    const present = attendance.filter(a => a.status === 'حاضر').length;
    return Math.round((present / attendance.length) * 100);
}

function viewDetailedReport(childId) {
    Utils.showToast('جاري تجهيز التقرير المفصل...', 'info');
    // Logic to show a modal or redirect to a detailed view
}
