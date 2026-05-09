document.addEventListener('DOMContentLoaded', () => {
    Auth.checkAuth('evaluator');
    const user = Auth.getCurrentUser();
    document.getElementById('user-name').textContent = user.name;
    
    loadEvaluationRequests();
});

function loadEvaluationRequests() {
    const tbody = document.querySelector('table tbody');
    tbody.innerHTML = '';
    
    // Mocking some requests for the demo
    const requests = [
        { id: 1, studentName: 'عمر خالد', circle: 'حلقة الفجر', level: 'جزء عم' },
        { id: 2, studentName: 'زيد أحمد', circle: 'حلقة الإتقان', level: 'سورة البقرة' }
    ];

    requests.forEach(req => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${req.studentName}</td>
            <td>${req.circle}</td>
            <td>${req.level}</td>
            <td><button class="btn btn-primary btn-sm" onclick="startEvaluation(${req.id}, '${req.studentName}')">بدء التقييم</button></td>
        `;
        tbody.appendChild(tr);
    });
}

function startEvaluation(id, name) {
    const grade = prompt(`أدخل درجة التقييم للطالب ${name} (من 100):`);
    if (grade !== null) {
        Utils.showToast(`تم تسجيل تقييم الطالب ${name} بنجاح: ${grade}/100`, 'success');
        // In a real app, we would save this to DataManager
    }
}
