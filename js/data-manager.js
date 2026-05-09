const DataManager = {
    suras: [
        "الفاتحة", "البقرة", "آل عمران", "النساء", "المائدة", "الأنعام", "الأعراف", "الأنفال", "التوبة", "يونس", "هود", "يوسف", "الرعد", "إبراهيم", "الحجر", "النحل", "الإسراء", "الكهف", "مريم", "طه", "الأنبياء", "الحج", "المؤمنون", "النور", "الفرقان", "الشعراء", "النمل", "القصص", "العنكبوت", "الروم", "لقمان", "السجدة", "الأحزاب", "سبأ", "فاطر", "يس", "الصافات", "ص", "الزمر", "غافر", "فصلت", "الشورى", "الزخرف", "الدخان", "الجاثية", "الأحقاف", "محمد", "الفتح", "الحجرات", "ق", "الذاريات", "الطور", "النجم", "القمر", "الرحمن", "الواقعة", "الحديد", "المجادلة", "الحشر", "الممتحنة", "الصف", "الجمعة", "المنافقون", "التغابن", "الطلاق", "التحريم", "الملك", "القلم", "الحاقة", "المعارج", "نوح", "الجن", "المزمل", "المدثر", "القيامة", "الإنسان", "المرسلات", "النبأ", "النازعات", "عبس", "التكوير", "الانفطار", "المطففين", "الانشقاق", "البروج", "الطارق", "الأعلى", "الغاشية", "الفجر", "البلد", "الشمس", "الليل", "الضحى", "الشرح", "التين", "العلق", "القدر", "البينة", "الزلزلة", "العاديات", "القارعة", "التكاثر", "العصر", "الهمزة", "الفيل", "قريش", "الماعون", "الكوثر", "الكافرون", "النصر", "المسد", "الإخلاص", "الفلق", "الناس"
    ],

    init: () => {
        if (!localStorage.getItem('users')) {
            const initialUsers = [
                { id: 1, username: 'admin', password: '123', role: 'admin', name: 'المدير العام' },
                { id: 2, username: 'teacher1', password: '123', role: 'teacher', name: 'أحمد محمد' },
                { id: 3, username: 'student1', password: '123', role: 'student', name: 'عمر خالد' },
                { id: 4, username: 'parent1', password: '123', role: 'parent', name: 'خالد عبد الله', children: [3] },
                { id: 5, username: 'evaluator1', password: '123', role: 'evaluator', name: 'الشيخ محمود' }
            ];
            localStorage.setItem('users', JSON.stringify(initialUsers));
        }

        if (!localStorage.getItem('circles')) {
            const initialCircles = [
                { id: 1, name: 'حلقة الفجر', level: 'مبتدئ', teacherId: 2, time: '05:00 AM', students: [3] },
                { id: 2, name: 'حلقة الإتقان', level: 'متقدم', teacherId: 2, time: '04:00 PM', students: [] }
            ];
            localStorage.setItem('circles', JSON.stringify(initialCircles));
        }

        if (!localStorage.getItem('attendance')) {
            localStorage.setItem('attendance', JSON.stringify([]));
        }

        if (!localStorage.getItem('progress')) {
            localStorage.setItem('progress', JSON.stringify([]));
        }

        if (!localStorage.getItem('messages')) {
            localStorage.setItem('messages', JSON.stringify([]));
        }

        if (!localStorage.getItem('tasks')) {
            localStorage.setItem('tasks', JSON.stringify([
                { id: 1, studentId: 3, title: 'حفظ أول 10 آيات من سورة الكهف', status: 'pending', date: new Date().toISOString().split('T')[0] }
            ]));
        }
    },

    get: (key) => JSON.parse(localStorage.getItem(key)) || [],
    
    save: (key, data) => localStorage.setItem(key, JSON.stringify(data)),

    add: (key, item) => {
        const data = DataManager.get(key);
        item.id = Date.now();
        data.push(item);
        DataManager.save(key, data);
        return item;
    },

    update: (key, id, updatedItem) => {
        const data = DataManager.get(key);
        const index = data.findIndex(item => item.id === id);
        if (index !== -1) {
            data[index] = { ...data[index], ...updatedItem };
            DataManager.save(key, data);
            return true;
        }
        return false;
    },

    delete: (key, id) => {
        const data = DataManager.get(key);
        const filtered = data.filter(item => item.id !== id);
        DataManager.save(key, filtered);
    }
};

// Initialize data on load
DataManager.init();
