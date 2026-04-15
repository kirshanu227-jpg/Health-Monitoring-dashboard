window.currentView = 'login';
window.isAuthenticated = false;

const routes = ['login', 'dashboard', 'analytics', 'alerts', 'settings', 'profile'];

function navigateTo(viewId) {
    if (!window.isAuthenticated && viewId !== 'login') {
        viewId = 'login';
    }

    window.currentView = viewId;

    // Handle Active Nav Items
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('bg-white/10', 'text-white', 'shadow-[0_0_10px_rgba(255,255,255,0.05)]');
        link.classList.add('text-gray-400');
        if (link.dataset.target === viewId) {
            link.classList.add('bg-white/10', 'text-white', 'shadow-[0_0_10px_rgba(255,255,255,0.05)]');
            link.classList.remove('text-gray-400');
        }
    });

    // Handle Views visibility with animation
    routes.forEach(route => {
        const el = document.getElementById(`view-${route}`);
        if(el) {
            if (route === viewId) {
                el.classList.remove('hidden');
                // trigger reflow to restart animation
                void el.offsetWidth;
                el.classList.add('fade-in');
            } else {
                el.classList.add('hidden');
                el.classList.remove('fade-in');
            }
        }
    });

    // Special view handlers
    if (viewId === 'login') {
        document.getElementById('sidebar').classList.add('hidden');
        document.getElementById('topbar').classList.add('hidden');
        document.getElementById('main-content').classList.remove('md:ml-64', 'pt-16');
    } else {
        document.getElementById('sidebar').classList.remove('hidden');
        document.getElementById('topbar').classList.remove('hidden');
        document.getElementById('main-content').classList.add('md:ml-64', 'pt-16');
    }

    if (viewId === 'dashboard') {
        setTimeout(() => {
            initChart();
            updateDashboardUI();
        }, 50); // slight delay to allow display block calculation
    } else if (viewId === 'alerts') {
        if(typeof renderAlertsList === 'function') renderAlertsList();
    }
}

// Event Listeners for Nav
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            navigateTo(e.currentTarget.dataset.target);
            // close mobile sidebar if open
            const sidebar = document.getElementById('sidebar');
            if(window.innerWidth < 768 && !sidebar.classList.contains('-translate-x-full')) {
               toggleSidebar();
            }
        });
    });

    // Login Form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            // Simple mock authentication
            window.isAuthenticated = true;
            navigateTo('dashboard');
            startSimulation(); // Start running data checks
        });
    }
    
    // Initial Route
    navigateTo('login');
});

// Mobile Sidebar Toggle
window.toggleSidebar = function() {
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.toggle('-translate-x-full');
}
