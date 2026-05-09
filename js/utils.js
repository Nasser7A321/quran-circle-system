const Utils = {
    showToast: (message, type = 'info') => {
        const container = document.getElementById('toast-container') || Utils.createToastContainer();
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        container.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    },

    createToastContainer: () => {
        const container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
        return container;
    },

    formatDate: (date) => {
        return new Intl.DateTimeFormat('ar-SA').format(new Date(date));
    },

    exportToJSON: (key) => {
        const data = localStorage.getItem(key);
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${key}_backup.json`;
        a.click();
    },

    toggleDarkMode: () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
    },

    adjustTableFontSize: () => {
        const tables = document.querySelectorAll('table');
        tables.forEach(table => {
            const container = table.parentElement;
            if (container && container.classList.contains('table-container')) {
                const containerWidth = container.offsetWidth;
                const tableWidth = table.scrollWidth;
                
                if (tableWidth > containerWidth && window.innerWidth < 768) {
                    const ratio = containerWidth / tableWidth;
                    const newFontSize = Math.max(0.65, 0.9 * ratio);
                    table.style.fontSize = `${newFontSize}rem`;
                } else {
                    table.style.fontSize = '';
                }
            }
        });
    }
};

function toggleSidebar() {
    if (window.innerWidth <= 768) {
        document.body.classList.toggle('sidebar-active');
    } else {
        document.body.classList.toggle('sidebar-closed');
    }
    // Re-adjust tables after layout change
    setTimeout(Utils.adjustTableFontSize, 300);
}

// Close sidebar when clicking outside on mobile
document.addEventListener('click', (e) => {
    const sidebar = document.querySelector('.sidebar');
    const toggle = document.querySelector('.sidebar-toggle');
    const isMobile = window.innerWidth <= 768;
    
    if (isMobile && document.body.classList.contains('sidebar-active')) {
        // If click is outside sidebar AND outside the toggle button
        if (!sidebar.contains(e.target) && !toggle.contains(e.target)) {
            document.body.classList.remove('sidebar-active');
        }
    }
});

// Load saved theme and adjust tables
document.addEventListener('DOMContentLoaded', () => {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    Utils.adjustTableFontSize();
});

window.addEventListener('resize', Utils.adjustTableFontSize);
