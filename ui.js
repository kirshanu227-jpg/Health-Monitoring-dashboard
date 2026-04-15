let hrChart = null;

function initChart() {
    const ctx = document.getElementById('hrChart');
    if (!ctx) return;
    
    if (hrChart) hrChart.destroy(); // Prevent memory leaks if re-initialized

    hrChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: Array(10).fill(''), // Placeholder for time
            datasets: [{
                label: 'Heart Rate (bpm)',
                data: window.healthData.historyHR,
                borderColor: '#3b82f6', // Tailwind blue-500
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                borderWidth: 3,
                tension: 0.4, // Smooth curve
                fill: true,
                pointBackgroundColor: '#fff',
                pointBorderColor: '#3b82f6',
                pointRadius: 4,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
                duration: 500,
                easing: 'easeInOutQuad'
            },
            scales: {
                y: {
                    min: 50,
                    max: 150,
                    grid: { color: 'rgba(255, 255, 255, 0.05)', drawBorder: false },
                    ticks: { color: '#9ca3af', stepSize: 20 }
                },
                x: {
                    grid: { display: false, drawBorder: false },
                    ticks: { display: false } // Hide x-axis labels for clean look
                }
            },
            plugins: {
                legend: { display: false },
                tooltip: { 
                    enabled: true,
                    backgroundColor: 'rgba(0,0,0,0.8)',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderWidth: 1
                }
            }
        }
    });
}

function updateDashboardUI() {
    if (window.currentView !== 'dashboard') return;

    // Update numbers with animation (smooth counter would be better, but direct override works)
    document.getElementById('displayHeartRate').innerText = window.healthData.heartRate + ' bpm';
    document.getElementById('displayTemperature').innerText = window.healthData.temperature + ' °C';
    document.getElementById('displaySpO2').innerText = window.healthData.spO2 + ' %';
    
    // Status text and colors
    const statusEl = document.getElementById('displayStatus');
    statusEl.innerText = window.healthData.status;
    
    // Reset classes
    statusEl.className = 'text-xl font-bold transition-colors duration-300';
    const mainCard = document.getElementById('mainStatusCard');
    mainCard.className = 'glass-card p-6 flex flex-col justify-between relative overflow-hidden transition-all duration-300';

    if (window.healthData.status === 'Normal') {
        statusEl.classList.add('status-normal');
    } else if (window.healthData.status === 'Warning') {
        statusEl.classList.add('status-warning');
        mainCard.classList.add('bg-warning-glow');
    } else if (window.healthData.status === 'Danger') {
        statusEl.classList.add('status-danger');
        mainCard.classList.add('bg-danger-glow');
    }

    // Update Chart
    if (hrChart) {
        hrChart.data.datasets[0].data = window.healthData.historyHR;
        hrChart.update('none'); // Update without full reload animation for smoother flow
    }
}

function showToast(alertObj) {
    const toastContainer = document.getElementById('toast-container');
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = `glass-card p-4 mb-4 toast-enter flex items-start space-x-3 
        ${alertObj.type === 'danger' ? 'border border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.2)]' : 'border border-yellow-500/50 shadow-[0_0_15px_rgba(245,158,11,0.2)]'}`;
    
    // Icon
    const icon = alertObj.type === 'danger' ? '🚨' : '⚠️';
    
    toast.innerHTML = `
        <div class="text-2xl">${icon}</div>
        <div class="flex-1">
            <h4 class="text-white font-semibold">${alertObj.title}</h4>
            <p class="text-sm text-gray-300 mt-1">${alertObj.message}</p>
            <span class="text-xs text-gray-400 mt-2 block">${alertObj.time}</span>
        </div>
        <button onclick="this.parentElement.remove()" class="text-gray-400 hover:text-white transition-colors">&times;</button>
    `;

    toastContainer.appendChild(toast);

    // Auto remove after 5 seconds
    setTimeout(() => {
        if(toast.parentElement) {
            toast.classList.replace('toast-enter', 'toast-exit');
            setTimeout(() => toast.remove(), 300);
        }
    }, 5000);
}

function renderAlertsList() {
    const container = document.getElementById('alertsListContainer');
    if (!container) return;

    if (window.alertsHistory.length === 0) {
        container.innerHTML = '<div class="glass-card text-gray-400 text-center py-10">No alerts history available. System nominal.</div>';
        return;
    }

    let html = '';
    window.alertsHistory.forEach(item => {
        const borderClass = item.type === 'danger' ? 'border-red-500/50 shadow-[0_0_10px_rgba(239,68,68,0.1)]' : 'border-yellow-500/50 shadow-[0_0_10px_rgba(245,158,11,0.1)]';
        const icon = item.type === 'danger' ? '🚨' : '⚠️';
        html += `
            <div class="glass-card fade-in mb-4 p-4 flex items-center border-l-4 ${borderClass} hover:translate-x-1 transition-transform cursor-pointer">
                <div class="text-2xl mr-4 bg-white/5 p-2 rounded-lg">${icon}</div>
                <div class="flex-1">
                    <h5 class="font-bold text-white">${item.title}</h5>
                    <p class="text-sm text-gray-400 mt-1">${item.message}</p>
                </div>
                <div class="text-xs font-mono text-gray-500 px-3 py-1 bg-white/5 rounded">${item.time}</div>
            </div>
        `;
    });
    container.innerHTML = html;
}
