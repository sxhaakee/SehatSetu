# ESP32 Health Monitor - Complete Setup Guide

## Overview
This project connects MAX30102 (Heart Rate/SpO2), AD8232 (ECG), and DHT11 (Temperature/Humidity) sensors to an ESP32 microcontroller and streams real-time data to Firebase for visualization on a web dashboard.

## Table of Contents
1. [Hardware Requirements](#hardware-requirements)
2. [Software Requirements](#software-requirements)
3. [Hardware Assembly](#hardware-assembly)
4. [Arduino IDE Setup](#arduino-ide-setup)
5. [Firebase Configuration](#firebase-configuration)
6. [ESP32 Firmware Upload](#esp32-firmware-upload)
7. [Web Dashboard Setup](#web-dashboard-setup)
8. [Testing & Troubleshooting](#testing--troubleshooting)

## Hardware Requirements

### Components
- **ESP32 Development Board** (any variant with WiFi)
- **MAX30102** Heart Rate & SpO2 Sensor Module
- **AD8232** ECG Sensor Module with electrodes
- **DHT11** Temperature & Humidity Sensor
- **Breadboard** (830 points recommended)
- **Jumper Wires** (Male-to-Male)
- **USB Cable** for ESP32 programming
- **Disposable ECG Electrodes** (3 minimum)

### Optional
- 10kΩ resistor (if DHT11 doesn't have built-in pull-up)
- Additional breadboards for better organization

## Software Requirements

### Required Software
1. **Arduino IDE** (Version 2.0 or later)
   - Download: https://www.arduino.cc/en/software

2. **ESP32 Board Package**
   - Install via Arduino Boards Manager

3. **Arduino Libraries** (Install via Library Manager):
   - `FirebaseESP32` by Mobizt
   - `SparkFun MAX3010x Pulse and Proximity Sensor Library`
   - `DHT sensor library` by Adafruit
   - `Adafruit Unified Sensor` (dependency for DHT)

4. **USB to Serial Driver** (if not already installed)
   - CP210x or CH340 depending on your ESP32 board

## Hardware Assembly

### Step-by-Step Wiring

Refer to `wiring_guide.md` for detailed pin connections. Quick summary:

#### 1. Power Rails Setup
```
Breadboard Power Rails:
- Connect ESP32 3.3V → Breadboard + rail
- Connect ESP32 GND → Breadboard - rail
```

#### 2. MAX30102 Connections
```
MAX30102 → ESP32
VIN → 3.3V
GND → GND
SDA → GPIO 21
SCL → GPIO 22
```

#### 3. AD8232 Connections
```
AD8232 → ESP32
3.3V → 3.3V
GND → GND
OUTPUT → GPIO 34
LO+ → GPIO 35
LO- → GPIO 32

Electrodes:
Red (RA) → Right Arm or Right Shoulder
Yellow (LA) → Left Arm or Left Shoulder
Green (RL) → Right Leg or Lower Torso
```

#### 4. DHT11 Connections
```
DHT11 → ESP32
VCC → 3.3V
GND → GND
DATA → GPIO 4
```

**Important:** Double-check all connections before powering on!

## Arduino IDE Setup

### 1. Install Arduino IDE
Download and install from: https://www.arduino.cc/en/software

### 2. Add ESP32 Board Support

1. Open Arduino IDE
2. Go to **File → Preferences**
3. In "Additional Board Manager URLs", add:
   ```
   https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
   ```
4. Click **OK**
5. Go to **Tools → Board → Boards Manager**
6. Search for "ESP32"
7. Install **ESP32 by Espressif Systems**

### 3. Install Required Libraries

Go to **Sketch → Include Library → Manage Libraries** and install:

1. **FirebaseESP32**
   - Search: "Firebase ESP32"
   - Install: "Firebase Arduino Client Library for ESP8266 and ESP32" by Mobizt

2. **MAX30102 Library**
   - Search: "MAX30105"
   - Install: "SparkFun MAX3010x Pulse and Proximity Sensor Library"

3. **DHT Sensor Library**
   - Search: "DHT sensor"
   - Install: "DHT sensor library" by Adafruit
   - Also install: "Adafruit Unified Sensor" (dependency)

### 4. Select Board and Port

1. Connect ESP32 to computer via USB
2. Go to **Tools → Board** → Select your ESP32 board
   - Common: "ESP32 Dev Module" or "DOIT ESP32 DEVKIT V1"
3. Go to **Tools → Port** → Select the COM port
   - Windows: COM3, COM4, etc.
   - Mac/Linux: /dev/ttyUSB0 or similar

## Firebase Configuration

### 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click **Add Project**
3. Enter project name (e.g., "esp32-health-monitor")
4. Disable Google Analytics (optional)
5. Click **Create Project**

### 2. Set Up Realtime Database

1. In Firebase Console, select your project
2. Go to **Build → Realtime Database**
3. Click **Create Database**
4. Choose location (closest to you)
5. Start in **Test Mode** (we'll configure rules later)

### 3. Get Database URL

1. In Realtime Database, note the database URL:
   ```
   https://YOUR-PROJECT-ID.firebaseio.com
   ```
2. Copy this URL (you'll need it later)

### 4. Get Legacy Database Secret (for ESP32)

1. Go to **Project Settings** (gear icon)
2. Click **Service Accounts** tab
3. Scroll down to **Database Secrets**
4. Click **Show** and copy the secret key

**Note:** For newer Firebase projects, you may need to enable legacy tokens or use newer authentication methods.

### 5. Configure Database Rules

1. In Realtime Database, click **Rules** tab
2. Replace with:
   ```json
   {
     "rules": {
       ".read": true,
       ".write": true
     }
   }
   ```
   
**Warning:** These rules allow public access. For production, implement proper authentication!

3. Click **Publish**

### 6. Get Web App Configuration (for Dashboard)

1. Go to **Project Settings**
2. Scroll to **Your apps** section
3. Click the **Web icon** `</>`
4. Register app with a nickname (e.g., "Health Dashboard")
5. Copy the Firebase configuration object:
   ```javascript
   const firebaseConfig = {
     apiKey: "...",
     authDomain: "...",
     databaseURL: "...",
     projectId: "...",
     storageBucket: "...",
     messagingSenderId: "...",
     appId: "..."
   };
   ```

## ESP32 Firmware Upload

### 1. Configure Credentials

1. Open `firmware/esp32_health_monitor/config.h`
2. Update WiFi credentials:
   ```cpp
   #define WIFI_SSID "Your_WiFi_Name"
   #define WIFI_PASSWORD "Your_WiFi_Password"
   ```
3. Update Firebase credentials:
   ```cpp
   #define FIREBASE_HOST "your-project-id.firebaseio.com"
   #define FIREBASE_AUTH "your-database-secret-key"
   ```

### 2. Open Firmware in Arduino IDE

1. Open `firmware/esp32_health_monitor/esp32_health_monitor.ino`
2. Verify `config.h` is in the same folder

### 3. Compile and Upload

1. Click **Verify** (✓) button to compile
2. Fix any errors (usually missing libraries)
3. Click **Upload** (→) button
4. Wait for upload to complete
5. Open **Serial Monitor** (Tools → Serial Monitor)
6. Set baud rate to **115200**

### 4. Monitor Serial Output

You should see:
```
ESP32 Health Monitor Starting...
MAX30102 initialized successfully
DHT11 initialized
Connecting to WiFi: Your_WiFi_Name
WiFi Connected!
IP Address: 192.168.x.x
Firebase initialized
System ready!
```

## Web Dashboard Setup

### 1. Configure Firebase in Dashboard

1. Open `public/js/dashboard.js`
2. Replace the `firebaseConfig` object with your Firebase configuration:
   ```javascript
   const firebaseConfig = {
     apiKey: "YOUR_API_KEY",
     authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
     databaseURL: "https://YOUR_PROJECT_ID.firebaseio.com",
     projectId: "YOUR_PROJECT_ID",
     storageBucket: "YOUR_PROJECT_ID.appspot.com",
     messagingSenderId: "YOUR_SENDER_ID",
     appId: "YOUR_APP_ID"
   };
   ```

### 2. Deploy Dashboard

#### Option A: Firebase Hosting (Recommended)

1. Install Firebase CLI:
   ```bash
   npm install -g firebase-tools
   ```

2. Login to Firebase:
   ```bash
   firebase login
   ```

3. Initialize Firebase in your project directory:
   ```bash
   firebase init
   ```
   - Select **Hosting**
   - Choose your existing project
   - Set public directory to: `public`
   - Configure as single-page app: **No**
   - Don't overwrite existing files

4. Deploy:
   ```bash
   firebase deploy
   ```

5. Access your dashboard at the provided URL

#### Option B: Local Development Server

1. Navigate to project directory
2. Use Python HTTP server:
   ```bash
   # Python 3
   python -m http.server 8000
   
   # Or use Node.js
   npx serve public
   ```

3. Open browser: `http://localhost:8000/dashboard.html`

## Testing & Troubleshooting

### Hardware Testing

#### Test MAX30102
1. Place finger gently on sensor
2. Don't press too hard
3. Wait 5-10 seconds for reading
4. Serial Monitor should show heart rate > 0

#### Test AD8232
1. Attach three electrodes to skin
2. Connect electrode cables
3. Ensure LO+/LO- show "Leads ON"
4. ECG value should fluctuate (not 0)

#### Test DHT11
1. Should read immediately
2. Temperature around room temp (20-30°C)
3. Humidity 30-70% typical indoor

### Common Issues & Solutions

#### ESP32 Not Connecting to WiFi
- **Check credentials** in config.h
- **Verify WiFi is 2.4GHz** (ESP32 doesn't support 5GHz)
- **Check signal strength** - move closer to router
- **Restart ESP32** and check Serial Monitor

#### MAX30102 Not Detected
- **Check I2C wiring** (SDA/SCL not swapped)
- **Verify 3.3V power** (use multimeter)
- **Try different I2C address** in code (0x57)
- **Run I2C scanner sketch** to detect devices

#### AD8232 Showing Leads Off
- **Check electrode placement** on skin
- **Ensure skin is clean** (no oil/lotion)
- **Verify cable connections**
- **Replace electrodes** if dried out

#### DHT11 Read Errors
- **Add pull-up resistor** (10kΩ) if needed
- **Increase read interval** in code
- **Check power supply** (3.3V stable)
- **Try different GPIO pin**

#### Firebase Connection Failed
- **Verify database URL** (no https://)
- **Check database secret** is correct
- **Ensure database rules** allow read/write
- **Check internet connectivity**

#### Dashboard Not Updating
- **Check browser console** for errors (F12)
- **Verify Firebase config** in dashboard.js
- **Check device ID** matches in code and Firebase
- **Ensure Firebase rules** allow public access

### Monitoring & Debugging

#### Serial Monitor Commands
Monitor real-time sensor readings:
- Heart Rate should be 60-100 BPM when finger on sensor
- SpO2 typically 95-100%
- ECG values fluctuate 0-4095
- Temperature in Celsius
- Humidity in percentage

#### Firebase Console
View real-time data:
1. Open Firebase Console
2. Go to Realtime Database
3. Navigate to `devices/ESP32_HEALTH_001/current`
4. Data should update every 5 seconds

## Next Steps

### Security Improvements
- Implement Firebase Authentication
- Restrict database rules to authenticated users
- Use environment variables for credentials

### Feature Additions
- Add email/SMS alerts for abnormal readings
- Implement historical data analysis
- Create mobile app using Firebase SDK
- Add multiple device support
- Export data to CSV/PDF

### Hardware Enhancements
- Add LCD display for local readings
- Include battery backup
- Add buzzer for alerts
- Use better ECG sensors (AD8232 is basic)

## Support & Resources

### Documentation
- [ESP32 Arduino Core](https://docs.espressif.com/projects/arduino-esp32/en/latest/)
- [Firebase Realtime Database](https://firebase.google.com/docs/database)
- [MAX30102 Datasheet](https://datasheets.maximintegrated.com/en/ds/MAX30102.pdf)
- [AD8232 Guide](https://learn.sparkfun.com/tutorials/ad8232-heart-rate-monitor-hookup-guide)
- [DHT11 Datasheet](https://www.mouser.com/datasheet/2/758/DHT11-Technical-Data-Sheet-Translated-Version-1143054.pdf)

### Community
- ESP32 Forum: https://www.esp32.com
- Arduino Forum: https://forum.arduino.cc
- Firebase Community: https://firebase.google.com/community

## License
This project is open-source. Feel free to modify and distribute.

## Safety Warning
⚠️ **This device is for educational purposes only. It is NOT a medical device and should NOT be used for medical diagnosis or treatment. Always consult healthcare professionals for medical advice.**

---

**Happy Monitoring! 🏥📊**
