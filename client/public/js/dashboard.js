// ============================================
// ESP32 Health Monitor Dashboard JavaScript
// Real-time Firebase Integration
// ============================================

// Firebase Configuration - Arogya Project
const firebaseConfig = {
    apiKey: "AIzaSyCUBrdm8XUUocvCyaCMaWVRxwAUIihq0V4",
    authDomain: "arogya-fallback-2026.firebaseapp.com",
    databaseURL: "https://arogya-fallback-2026-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "arogya-fallback-2026",
    storageBucket: "arogya-fallback-2026.firebasestorage.app",
    messagingSenderId: "212839528044",
    appId: "1:212839528044:web:369c4d3c95ceaf8fc34a49"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const database = firebase.database();

// Configuration
const DEVICE_ID = 'ESP32_HEALTH_001';
const MAX_CHART_POINTS = 20;

// Chart Data Storage
const chartData = {
    heartRate: [],
    spO2: [],
    temperature: [],
    humidity: [],
    ecg: [],
    timestamps: []
};

// Chart Instances
let heartRateChart, spO2Chart, temperatureChart, humidityChart, ecgChart;
let dataPointCount = 0;

// AI Assistant Instance
let healthAssistant;

// ============================================
// Initialize Dashboard
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('Dashboard initializing...');
    initializeCharts();
    setupFirebaseListeners();
    initializeAIAssistant();
    updateConnectionStatus(true);
});

// ============================================
// Chart Initialization
// ============================================

function initializeCharts() {
    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: { enabled: true }
        },
        scales: {
            x: {
                display: false,
                grid: { display: false }
            },
            y: {
                grid: { color: 'rgba(255, 255, 255, 0.05)' },
                ticks: { color: '#8B92A8' }
            }
        },
        animation: { duration: 300 }
    };

    // Heart Rate Chart
    const hrCtx = document.getElementById('heartRateChart').getContext('2d');
    heartRateChart = new Chart(hrCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                data: [],
                borderColor: '#FF3366',
                backgroundColor: 'rgba(255, 51, 102, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }]
        },
        options: { ...chartOptions, scales: { ...chartOptions.scales, y: { ...chartOptions.scales.y, min: 50, max: 120 } } }
    });

    // SpO2 Chart
    const spO2Ctx = document.getElementById('spO2Chart').getContext('2d');
    spO2Chart = new Chart(spO2Ctx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                data: [],
                borderColor: '#00B0FF',
                backgroundColor: 'rgba(0, 176, 255, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }]
        },
        options: { ...chartOptions, scales: { ...chartOptions.scales, y: { ...chartOptions.scales.y, min: 90, max: 100 } } }
    });

    // Temperature Chart
    const tempCtx = document.getElementById('temperatureChart').getContext('2d');
    temperatureChart = new Chart(tempCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                data: [],
                borderColor: '#FF9933',
                backgroundColor: 'rgba(255, 153, 51, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }]
        },
        options: { ...chartOptions, scales: { ...chartOptions.scales, y: { ...chartOptions.scales.y, min: 20, max: 35 } } }
    });

    // Humidity Chart
    const humCtx = document.getElementById('humidityChart').getContext('2d');
    humidityChart = new Chart(humCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                data: [],
                borderColor: '#00CC66',
                backgroundColor: 'rgba(0, 204, 102, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }]
        },
        options: { ...chartOptions, scales: { ...chartOptions.scales, y: { ...chartOptions.scales.y, min: 30, max: 80 } } }
    });

    // ECG Chart (Waveform)
    const ecgCtx = document.getElementById('ecgChart').getContext('2d');
    ecgChart = new Chart(ecgCtx, {
        type: 'line',
        data: {
            labels: Array(100).fill(''),
            datasets: [{
                data: Array(100).fill(0),
                borderColor: '#00E676',
                backgroundColor: 'transparent',
                borderWidth: 2,
                pointRadius: 0,
                tension: 0.1
            }]
        },
        options: {
            ...chartOptions,
            scales: {
                x: { display: false },
                y: {
                    grid: { color: 'rgba(0, 230, 118, 0.1)' },
                    ticks: { color: '#8B92A8' },
                    min: 0,
                    max: 4095
                }
            }
        }
    });

    console.log('Charts initialized');
}

// ============================================
// Firebase Listeners
// ============================================

function setupFirebaseListeners() {
    const currentDataRef = database.ref(`devices/${DEVICE_ID}/current`);

    // Listen for real-time updates
    currentDataRef.on('value', (snapshot) => {
        const data = snapshot.val();
        if (data) {
            updateDashboard(data);
            updateConnectionStatus(true);
        }
    }, (error) => {
        console.error('Firebase error:', error);
        updateConnectionStatus(false);
    });

    // Monitor connection status
    const connectedRef = database.ref('.info/connected');
    connectedRef.on('value', (snapshot) => {
        const connected = snapshot.val();
        updateConnectionStatus(connected);
    });

    console.log('Firebase listeners set up');
}

// ============================================
// Update Dashboard with New Data
// ============================================

function updateDashboard(data) {
    dataPointCount++;

    // Update vital values
    updateVitalSign('heartRate', data.heartRate, 'BPM', 60, 100);
    updateVitalSign('spO2', data.spO2, '%', 95, 100);
    updateVitalSign('temperature', data.temperature.toFixed(1), '°C', 20, 30);
    updateVitalSign('humidity', data.humidity.toFixed(1), '%', 40, 70);

    // Update ECG
    updateECG(data.ecgValue, data.ecgLeadsOff);

    // Update charts
    const timestamp = new Date().toLocaleTimeString();
    updateChart(heartRateChart, data.heartRate, timestamp);
    updateChart(spO2Chart, data.spO2, timestamp);
    updateChart(temperatureChart, data.temperature, timestamp);
    updateChart(humidityChart, data.humidity, timestamp);

    // Update device info
    document.getElementById('lastUpdate').textContent = new Date().toLocaleString();
    document.getElementById('dataPoints').textContent = dataPointCount;

    // Update AI assistant with latest sensor data
    if (healthAssistant) {
        healthAssistant.updateSensorData(data);
    }
}

// ============================================
// Update Individual Vital Sign
// ============================================

function updateVitalSign(id, value, unit, normalMin, normalMax) {
    const element = document.getElementById(id);
    const statusElement = document.getElementById(`${id}Status`);

    if (value > 0) {
        element.textContent = Math.round(value);

        // Determine status
        let status = 'normal';
        let statusText = 'Normal';

        if (value < normalMin || value > normalMax) {
            status = 'warning';
            statusText = 'Outside Normal Range';
        }

        if (id === 'heartRate' && (value < 50 || value > 110)) {
            status = 'critical';
            statusText = 'Critical Range';
        }

        if (id === 'spO2' && value < 90) {
            status = 'critical';
            statusText = 'Low Oxygen';
        }

        statusElement.textContent = statusText;
        statusElement.className = `vital-status ${status}`;
    } else {
        element.textContent = '--';
        statusElement.textContent = 'No reading';
        statusElement.className = 'vital-status';
    }
}

// ============================================
// Update ECG Display
// ============================================

function updateECG(value, leadsOff) {
    const ecgValueElement = document.getElementById('ecgValue');
    const leadsStatusElement = document.getElementById('ecgLeadsStatus');
    const statusIndicator = leadsStatusElement.querySelector('.status-indicator');

    if (leadsOff) {
        ecgValueElement.textContent = 'Leads Off';
        statusIndicator.classList.remove('connected');
        leadsStatusElement.querySelector('.status-text').textContent = 'Electrodes Disconnected';
    } else {
        ecgValueElement.textContent = value;
        statusIndicator.classList.add('connected');
        leadsStatusElement.querySelector('.status-text').textContent = 'Electrodes Connected';

        // Update ECG waveform chart
        const ecgData = ecgChart.data.datasets[0].data;
        ecgData.shift();
        ecgData.push(value);
        ecgChart.update('none');
    }
}

// ============================================
// Update Chart with New Data
// ============================================

function updateChart(chart, value, label) {
    const data = chart.data;

    // Add new data point
    data.labels.push(label);
    data.datasets[0].data.push(value);

    // Remove old data if exceeds max points
    if (data.labels.length > MAX_CHART_POINTS) {
        data.labels.shift();
        data.datasets[0].data.shift();
    }

    chart.update('none');
}

// ============================================
// Update Connection Status
// ============================================

function updateConnectionStatus(connected) {
    const statusElement = document.getElementById('connectionStatus');
    const dot = statusElement.querySelector('.status-dot');
    const text = statusElement.querySelector('.status-text');

    if (connected) {
        dot.classList.add('connected');
        dot.classList.remove('disconnected');
        text.textContent = 'Connected';
    } else {
        dot.classList.remove('connected');
        dot.classList.add('disconnected');
        text.textContent = 'Disconnected';
    }
}

// ============================================
// Helper Functions
// ============================================

function getVitalStatus(value, min, max) {
    if (value < min || value > max) {
        return 'warning';
    }
    return 'normal';
}

// ============================================
// Console Info
// ============================================

console.log('ESP32 Health Monitor Dashboard loaded');
console.log('Device ID:', DEVICE_ID);
console.log('Waiting for sensor data...');
