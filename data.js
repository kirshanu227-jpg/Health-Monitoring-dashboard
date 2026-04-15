// State globals
window.healthData = {
    heartRate: 75,
    temperature: 36.5,
    spO2: 98,
    status: 'Normal', // Normal, Warning, Danger
    historyHR: Array(10).fill(75) // For the chart
};

window.alertsHistory = [];
let simulationInterval = null;

function evaluateHealthStatus() {
    const { heartRate, temperature, spO2 } = window.healthData;
    let newStatus = 'Normal';

    // Danger rules
    if (heartRate > 120 || temperature > 38) {
        newStatus = 'Danger';
    } 
    // Warning rules
    else if ((heartRate >= 100 && heartRate <= 120) || spO2 < 95) {
        newStatus = 'Warning';
    }

    // Checking for alerts
    if (newStatus === 'Danger' && window.healthData.status !== 'Danger') {
        createAlert('Critical Condition Detected!', 'Immediate medical attention required.', 'danger');
    } else if (newStatus === 'Warning' && window.healthData.status !== 'Warning' && window.healthData.status !== 'Danger') {
        createAlert('Health Warning', 'Patient vitals are out of normal range.', 'warning');
    }

    if (newStatus !== window.healthData.status) {
        window.healthData.status = newStatus;
    }
}

function simulateData() {
    // Generate random fluctuations
    // HR: 70-130
    let hrChange = (Math.random() * 10 - 4); // tend to fluctuate, occasional spikes
    // We occasionally spike to danger for demonstration (increase chance to 10% per tick)
    if (Math.random() > 0.9) hrChange += (Math.random() * 40 - 5); 
    
    let nextHR = Math.floor(window.healthData.heartRate + hrChange);
    // Keep in bounds loosely to allow danger/warning
    if (nextHR < 70) nextHR = 70 + Math.floor(Math.random()*5);
    if (nextHR > 135) nextHR = 130 - Math.floor(Math.random()*5);
    
    // Temp: 36-39
    let tempChange = (Math.random() * 0.4 - 0.2);
    if(Math.random() > 0.95) tempChange += 1; // Fever spike
    let nextTemp = parseFloat((window.healthData.temperature + tempChange).toFixed(1));
    if (nextTemp < 36.0) nextTemp = 36.2;
    if (nextTemp > 39.5) nextTemp = 39.0;

    // SpO2: 93-100
    let spo2Change = Math.floor(Math.random() * 3) - 1;
    let nextSpO2 = window.healthData.spO2 + spo2Change;
    if (nextSpO2 < 93) nextSpO2 = 93;
    if (nextSpO2 > 100) nextSpO2 = 100;

    window.healthData.heartRate = nextHR;
    window.healthData.temperature = nextTemp;
    window.healthData.spO2 = nextSpO2;
    
    // Update HR history
    window.healthData.historyHR.shift();
    window.healthData.historyHR.push(nextHR);

    evaluateHealthStatus();

    // Trigger UI Update globally if available
    if (typeof updateDashboardUI === 'function') {
        updateDashboardUI();
    }
}

function startSimulation() {
    if (simulationInterval) clearInterval(simulationInterval);
    simulationInterval = setInterval(simulateData, 3000);
}

function createAlert(title, message, type) {
    const timestamp = new Date().toLocaleTimeString();
    const alertObj = { title, message, type, time: timestamp };
    window.alertsHistory.unshift(alertObj); // Add to beginning

    // Trigger toast in UI
    if (typeof showToast === 'function') {
        showToast(alertObj);
    }
    // Update Alerts List if active
    if (typeof renderAlertsList === 'function') {
        renderAlertsList();
    }
}
