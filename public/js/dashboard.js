// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyCu6z0GpZOQz-kLo2CJ7fqemickfeB0bLs",
    authDomain: "arogya-31a6e.firebaseapp.com",
    databaseURL: "https://arogya-31a6e-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "arogya-31a6e",
    storageBucket: "arogya-31a6e.appspot.com",
    messagingSenderId: "548684939340",
    appId: "1:548684939340:web:a34c235f00a107480234e9"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const database = firebase.database();

// Configuration
const DEVICE_ID = 'ESP32_HEALTH_001';
const MAX_CHART_POINTS = 20;

// Chart Instances
let heartRateChart, spO2Chart, temperatureChart, ecgChart;
let dataPointCount = 0;

// Initialize Dashboard
document.addEventListener('DOMContentLoaded', () =\u003e {
    console.log('Dashboard initializing...');
    initializeCharts();
    setupFirebaseListeners();
    updateConnectionStatus(true);
});

// Initialize Charts
function initializeCharts() {
    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: { enabled: false }
        },
        scales: {
            x: { display: false },
            y: {
                display: false,
                grid: { display: false }
            }
        },
        animation: { duration: 300 }
    };

    // Heart Rate Chart
    heartRateChart = new Chart(document.getElementById('heartRateChart'), {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                data: [],
                borderColor: '#ef4444',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }]
        },
        options: chartOptions
    });

    // SpO2 Chart
    spO2Chart = new Chart(document.getElementById('spO2Chart'), {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                data: [],
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }]
        },
        options: chartOptions
    });

    // Temperature Chart
    temperatureChart = new Chart(document.getElementById('temperatureChart'), {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                data: [],
                borderColor: '#f59e0b',
                backgroundColor: 'rgba(245, 158, 11, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }]
        },
        options: chartOptions
    });

    // ECG Chart
    ecgChart = new Chart(document.getElementById('ecgChart'), {
        type: 'line',
        data: {
            labels: Array(100).fill(''),
            datasets: [{
                data: Array(100).fill(0),
                borderColor: '#10b981',
                backgroundColor: 'transparent',
                borderWidth: 2,
                pointRadius: 0,
                tension: 0.1
            }]
        },
        options: chartOptions
    });

    console.log('Charts initialized');
}

// Setup Firebase Listeners
function setupFirebaseListeners() {
    const currentDataRef = database.ref(`devices/${DEVICE_ID}/current`);

    currentDataRef.on('value', (snapshot) =\u003e {
        const data = snapshot.val();
        if(data) {
            updateDashboard(data);
            updateConnectionStatus(true);
        }
    }, (error) =\u003e {
        console.error('Firebase error:', error);
        updateConnectionStatus(false);
    });

    const connectedRef = database.ref('.info/connected');
    connectedRef.on('value', (snapshot) =\u003e {
        updateConnectionStatus(snapshot.val());
});

console.log('Firebase listeners set up');
}

// Update Dashboard
function updateDashboard(data) {
    dataPointCount++;

    // Update values
    document.getElementById('heartRate').textContent = Math.round(data.heartRate) || '--';
    document.getElementById('spO2').textContent = Math.round(data.spO2) || '--';
    document.getElementById('temperature').textContent = data.temperature?.toFixed(1) || '--';

    // Update status
    updateStatus('heartRate', data.heartRate, 60, 100);
    updateStatus('spO2', data.spO2, 95, 100);
    updateStatus('temperature', data.temperature, 20, 30);

    // Update charts
    const timestamp = new Date().toLocaleTimeString();
    updateChart(heartRateChart, data.heartRate, timestamp);
    updateChart(spO2Chart, data.spO2, timestamp);
    updateChart(temperatureChart, data.temperature, timestamp);

    // Update ECG
    const ecgData = ecgChart.data.datasets[0].data;
    ecgData.shift();
    ecgData.push(data.ecgValue || 0);
    ecgChart.update('none');
}

// Update Status
function updateStatus(id, value, normalMin, normalMax) {
    const statusEl = document.getElementById(id + 'Status');
    if (value \u003e = normalMin \u0026\u0026 value \u003c = normalMax) {
        statusEl.textContent = 'Normal';
        statusEl.className = 'status normal';
    } else {
        statusEl.textContent = 'Check';
        statusEl.className = 'status warning';
    }
}

// Update Chart
function updateChart(chart, value, label) {
    const data = chart.data;
    data.labels.push(label);
    data.datasets[0].data.push(value);

    if (data.labels.length \u003e MAX_CHART_POINTS) {
        data.labels.shift();
        data.datasets[0].data.shift();
    }

    chart.update('none');
}

// Update Connection Status
function updateConnectionStatus(connected) {
    const statusEl = document.getElementById('connectionStatus');
    const dot = statusEl.querySelector('.status-dot');
    const text = statusEl.querySelector('span:last-child');

    if (connected) {
        dot.style.background = '#10b981';
        text.textContent = 'Connected';
    } else {
        dot.style.background = '#ef4444';
        text.textContent = 'Disconnected';
    }
}

console.log('Dashboard loaded - Waiting for sensor data...');
