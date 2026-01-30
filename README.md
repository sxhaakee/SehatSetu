# 🏥 ESP32 Health Monitor - IoT Medical Sensor System

![Status](https://img.shields.io/badge/status-active-success.svg)
![Platform](https://img.shields.io/badge/platform-ESP32-blue.svg)
![Firebase](https://img.shields.io/badge/database-Firebase-orange.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

> **Real-time health monitoring system with ESP32, multiple medical sensors, and cloud-based web dashboard**

## 🌟 Overview

A complete end-to-end IoT health monitoring solution that connects three medical sensors to an ESP32 microcontroller and streams real-time data to Firebase for visualization on a premium web dashboard.

### Sensors Integrated
- **MAX30102** - Heart Rate & Blood Oxygen (SpO2) Sensor
- **AD8232** - ECG/EKG Sensor Module
- **DHT11** - Temperature & Humidity Sensor

## ✨ Features

### Hardware
- ✅ Multi-sensor support (I2C, Analog, Digital)
- ✅ ESP32 WiFi connectivity
- ✅ Low-power design
- ✅ Professional wiring documentation

### Firmware
- ✅ Real-time sensor data collection
- ✅ Firebase cloud integration
- ✅ Auto-reconnection logic
- ✅ Error handling & recovery
- ✅ Serial debugging output

### Web Dashboard
- ✅ Real-time data synchronization
- ✅ Medical-grade dark UI theme
- ✅ Interactive Chart.js visualizations
- ✅ Live ECG waveform display
- ✅ Connection status monitoring
- ✅ Responsive design (mobile/desktop)

## 🚀 Quick Start

### 1. Hardware Setup
```
Connect sensors to ESP32:
├── MAX30102 → GPIO 21 (SDA), GPIO 22 (SCL)
├── AD8232   → GPIO 34 (OUTPUT), GPIO 35 (LO+), GPIO 32 (LO-)
└── DHT11    → GPIO 4 (DATA)
```

### 2. Configure Credentials
```cpp
// Edit: firmware/esp32_health_monitor/config.h
#define WIFI_SSID "Your_WiFi"
#define WIFI_PASSWORD "Your_Password"
#define FIREBASE_HOST "your-project.firebaseio.com"
#define FIREBASE_AUTH "your-database-secret"
```

### 3. Upload Firmware
```bash
# Install Arduino IDE and required libraries
# Upload firmware to ESP32
# Monitor Serial output at 115200 baud
```

### 4. Deploy Dashboard
```bash
# Configure Firebase in public/js/dashboard.js
# Deploy using Firebase Hosting or local server
firebase deploy
# OR
python -m http.server 8000
```

## 📁 Project Structure

```
health-care/
├── 📄 QUICK_REFERENCE.md          # Quick setup cheat sheet
├── 📄 README.md                   # This file
├── 📁 docs/
│   ├── README.md                  # Complete setup guide
│   ├── wiring_guide.md            # Pin connections
│   └── wiring_diagram.png         # Visual diagram
├── 📁 firmware/
│   └── esp32_health_monitor/
│       ├── esp32_health_monitor.ino  # Main Arduino sketch
│       └── config.h               # Configuration file
├── 📁 firebase/
│   └── database_structure.json    # Database schema
├── 📁 public/
│   ├── dashboard.html             # Dashboard UI
│   ├── css/dashboard.css          # Premium styles
│   └── js/dashboard.js            # Real-time logic
└── 📄 database.rules.json         # Firebase rules
```

## 🛠️ Technologies Used

| Category | Technology |
|----------|-----------|
| Microcontroller | ESP32 |
| Language | C++ (Arduino), JavaScript |
| Database | Firebase Realtime Database |
| Frontend | HTML5, CSS3, Vanilla JS |
| Visualization | Chart.js 4.4.0 |
| Hosting | Firebase Hosting |

## 📊 Dashboard Preview

The dashboard features:
- **Live Vitals**: Heart rate, SpO2, temperature, humidity
- **ECG Waveform**: Real-time electrocardiogram display
- **Trend Charts**: 20-point rolling history for each sensor
- **Status Indicators**: Connection status and sensor health
- **Responsive Design**: Works on desktop, tablet, and mobile

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [QUICK_REFERENCE.md](QUICK_REFERENCE.md) | Pin assignments, commands, troubleshooting |
| [docs/README.md](docs/README.md) | Complete setup & installation guide |
| [docs/wiring_guide.md](docs/wiring_guide.md) | Detailed hardware connections |

## 🔧 Required Libraries

Install via Arduino Library Manager:
```
- Firebase Arduino Client Library for ESP8266 and ESP32 (by Mobizt)
- SparkFun MAX3010x Pulse and Proximity Sensor Library
- DHT sensor library (by Adafruit)
- Adafruit Unified Sensor
```

## ⚙️ Configuration

### ESP32 Board Setup
```
Board: ESP32 Dev Module
Upload Speed: 921600
Flash Frequency: 80MHz
Flash Mode: QIO
Core Debug Level: None
```

### Firebase Setup
1. Create Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable Realtime Database
3. Get database URL and secret
4. Configure in `config.h` and `dashboard.js`

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| WiFi won't connect | Ensure 2.4GHz network, check credentials |
| Sensor not detected | Verify wiring, check power supply (3.3V) |
| Firebase fails | Check database URL and secret key |
| Dashboard blank | Verify Firebase config, check browser console |

See [docs/README.md](docs/README.md) for detailed troubleshooting.

## 🔒 Security Note

**Current configuration uses test-mode Firebase rules for development.**

For production deployment:
- Enable Firebase Authentication
- Implement proper security rules
- Use environment variables for credentials
- Enable HTTPS

## ⚠️ Disclaimer

**This device is for educational and demonstration purposes only.**

This is **NOT a certified medical device** and should **NOT be used for**:
- Medical diagnosis
- Treatment decisions
- Health monitoring without professional supervision

Always consult qualified healthcare professionals for medical advice.

## 📈 Future Enhancements

- [ ] Email/SMS alerts for abnormal readings
- [ ] Data export (CSV, PDF)
- [ ] Machine learning for anomaly detection
- [ ] Mobile app (iOS/Android)
- [ ] Multi-device support
- [ ] Historical data analysis
- [ ] Medical-grade sensor upgrades

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 👨‍💻 Author

Created as part of the Aarogya Mitra health monitoring initiative.

## 🙏 Acknowledgments

- SparkFun for MAX30102 library
- Adafruit for DHT sensor library
- Mobizt for Firebase ESP32 library
- Chart.js team for visualization library

---

**Built with ❤️ for better health monitoring**

[![ESP32](https://img.shields.io/badge/ESP32-IoT-blue)](https://www.espressif.com/en/products/socs/esp32)
[![Firebase](https://img.shields.io/badge/Firebase-Cloud-orange)](https://firebase.google.com)
[![Arduino](https://img.shields.io/badge/Arduino-Compatible-teal)](https://www.arduino.cc)

*For detailed setup instructions, see [docs/README.md](docs/README.md)*
