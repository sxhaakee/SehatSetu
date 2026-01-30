# Quick Reference - ESP32 Health Monitor

## Pin Connections Cheat Sheet

```
ESP32 Pin Assignments:
├── 3.3V → All sensor VCC/VIN pins
├── GND  → All sensor GND pins
├── GPIO 4  → DHT11 DATA
├── GPIO 21 → MAX30102 SDA (I2C)
├── GPIO 22 → MAX30102 SCL (I2C)
├── GPIO 32 → AD8232 LO-
├── GPIO 34 → AD8232 OUTPUT
└── GPIO 35 → AD8232 LO+
```

## Quick Start Commands

### Arduino IDE Setup
```bash
# Board Manager URL
https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json

# Required Libraries (install via Library Manager)
- Firebase Arduino Client Library for ESP8266 and ESP32
- SparkFun MAX3010x Pulse and Proximity Sensor Library
- DHT sensor library
- Adafruit Unified Sensor
```

### Upload Firmware
```
1. Update config.h with your WiFi and Firebase credentials
2. Tools → Board → ESP32 Dev Module
3. Tools → Port → Select COM port
4. Sketch → Upload (Ctrl+U)
5. Tools → Serial Monitor (115200 baud)
```

### Deploy Dashboard
```bash
# Using Firebase Hosting
firebase login
firebase init
firebase deploy

# Or local development
python -m http.server 8000
# Then open: http://localhost:8000/dashboard.html
```

## Configuration Files to Edit

### 1. ESP32 Firmware
File: `firmware/esp32_health_monitor/config.h`
```cpp
#define WIFI_SSID "Your_WiFi_Network"
#define WIFI_PASSWORD "Your_WiFi_Password"
#define FIREBASE_HOST "your-project-id.firebaseio.com"
#define FIREBASE_AUTH "your-database-secret-key"
```

### 2. Web Dashboard
File: `public/js/dashboard.js`
```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  databaseURL: "https://YOUR_PROJECT.firebaseio.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

## Troubleshooting Quick Fixes

| Problem | Solution |
|---------|----------|
| WiFi won't connect | Check SSID/password, ensure 2.4GHz network |
| MAX30102 not found | Verify I2C wiring (SDA/SCL), check 3.3V power |
| ECG shows "Leads Off" | Check electrode placement, ensure skin contact |
| DHT11 errors | Add 10kΩ pull-up resistor, increase read interval |
| Firebase fails | Verify database URL (no https://), check secret |
| Dashboard not updating | Check browser console (F12), verify Firebase config |

## Normal Sensor Ranges

| Sensor | Metric | Normal Range |
|--------|--------|--------------|
| MAX30102 | Heart Rate | 60-100 BPM |
| MAX30102 | SpO2 | 95-100% |
| AD8232 | ECG Value | 0-4095 (fluctuating) |
| DHT11 | Temperature | 20-30°C (room temp) |
| DHT11 | Humidity | 30-70% (indoor) |

## Serial Monitor Expected Output

```
ESP32 Health Monitor Starting...
MAX30102 initialized successfully
DHT11 initialized
Connecting to WiFi: Your_Network
WiFi Connected!
IP Address: 192.168.1.100
Firebase initialized
System ready!
-----------------------------------

========== SENSOR READINGS ==========
Heart Rate: 72 BPM
SpO2: 98 %
ECG Value: 2048 | Leads: ON
Temperature: 25.5 °C
Humidity: 60.0 %
====================================

Firebase updated successfully
Historical data saved
```

## File Locations

| Component | File Path |
|-----------|-----------|
| Wiring Guide | `docs/wiring_guide.md` |
| Setup Guide | `docs/README.md` |
| Wiring Diagram | `docs/wiring_diagram.png` |
| Arduino Sketch | `firmware/esp32_health_monitor/esp32_health_monitor.ino` |
| Config File | `firmware/esp32_health_monitor/config.h` |
| Dashboard HTML | `public/dashboard.html` |
| Dashboard CSS | `public/css/dashboard.css` |
| Dashboard JS | `public/js/dashboard.js` |
| Firebase Rules | `database.rules.json` |
| DB Structure | `firebase/database_structure.json` |

## Important Links

- **Full Documentation**: See `docs/README.md`
- **Wiring Details**: See `docs/wiring_guide.md`
- **Arduino IDE**: https://www.arduino.cc/en/software
- **Firebase Console**: https://console.firebase.google.com
- **ESP32 Docs**: https://docs.espressif.com/projects/arduino-esp32/

## Safety Warning

⚠️ **This is NOT a medical device. For educational purposes only. Do not use for medical decisions.**

---
**Need help?** Check `docs/README.md` for detailed troubleshooting and setup instructions.
