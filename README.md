<div align="center">
  <img src="./client/public/images/banner-readme.png" width="100%" alt="ArogyaTrack Banner" />

  # 🏥 SehatSetu
  ### *Bridging the Rural Health Gap with IoT & Smart Tracking*

  **Problem Statement ID:** CS02HA  
  **Team Name:** Abra Code Abra  
  **College:** P. A. COLLEGE OF ENGINEERING, MANGALURU

  ---
  
  [![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
  [![Firebase](https://img.shields.io/badge/Firebase-039BE5?style=for-the-badge&logo=Firebase&logoColor=white)](https://firebase.google.com/)
  [![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
  [![IoT](https://img.shields.io/badge/ESP32-E7352C?style=for-the-badge&logo=espressif&logoColor=white)](https://www.espressif.com/)

</div>

## 📌 Problem Statement
**Creating an affordable health tracking system to promote regular medical check-ups, especially in rural areas.**

Rural healthcare in India faces a critical "last-mile" challenge. Residents often neglect regular check-ups due to:
- **Geographic Isolation:** Traveling to district hospitals is costly and time-consuming.
- **Lack of Digital Identity:** No centralized medical history for patients without smartphones.
- **Resource Constraints:** ASHA workers lack professional digital tools to monitor, verify, and escalate health data in real-time.

## 🚀 Proposed Solution
**ArogyaTrack** is an end-to-end medical ecosystem that transforms rural health monitoring from reactive to proactive using a "Phygital" approach.

- **Smart Health QR Cards:** Patients receive a physical QR card that serves as their medical passport. No smartphone or internet is required for the patient.
- **ASHA Worker Dashboard:** A modern, tablet-friendly interface for village health workers to record vitals and symptoms during house visits.
- **Live IoT Vitals:** Integration with custom **ESP32 hardware** equipped with Pulse Oximeters and Temperature sensors for clinical-grade data collection.
- **Doctor's Command Center:** Real-time access for remote doctors to review checkups, watch live vital streams, and issue tele-prescriptions.
- **Multilingual Accessibility:** Support for **English & Hindi** ensures the platform is usable across diverse linguistic regions.

## 💡 Innovation & Creativity
- **"Live Stream" Vitals:** Utilizing Firebase Realtime Database to stream heart rate and SpO2 levels directly from a rural home to a doctor's screen instantly.
- **Universal QR Entry:** A simple QR scan bypasses complex login hurdles for rural residents, providing a one-tap history lookup for health workers.
- **Gamified Compliance:** A verification module for local schools/ration shops to verify a patient's "Health Compliance," incentivizing regular checkups through social benefits.
- **AI Health Assistant:** Integrated **Google Gemini** chatbot to assist health workers with symptom triage and basic medical advice.

## 🛠 Technical Complexity & Stack
### **Frontend Layer**
- **Framework:** React 18 with Vite for lightning-fast performance.
- **Design:** Custom **Premium UI** system using Tailwind CSS, Glassmorphism, and Framer Motion for a "World Class" user experience.
- **Scan Engine:** High-performance QR/Barcode scanning integration.

### **Backend & Intelligence**
- **Infrastructure:** Firebase (Auth, Firestore, Cloud Functions).
- **AI Engine:** Google Gemini Pro API for medical insights and triage.
- **Database:** Firestore (Patient Records) & Realtime Database (IoT Live Streams).

### **IoT Hardware**
- **Microcontroller:** ESP32-WROOM-32.
- **Sensors:** MAX30102 (Heart Rate & SpO2) and clinical-grade temperature modules.
- **Cloud Sync:** Custom C++ firmware for direct Firebase integration.

## 📊 Usability & Impact
- **Impact for Patients:** Early detection of cardiovascular and respiratory issues before they become emergencies.
- **Impact for ASHA Workers:** Significant reduction in paperwork and error-prone manual logs; 10x faster patient lookup.
- **Impact for Government:** Data-driven insights into village health trends, allowing for targeted medical camp planning and resource allocation.

## ⚙️ Setup Instructions

### **1. Web Application**
```bash
# Clone the repository
git clone https://github.com/haashid/Code-sprint-Abra-Code-Abra.git

# Navigate to client directory
cd arogyatrack/client

# Install dependencies
npm install

# Run the development server
npm run dev
```

### **2. IoT Hardware (Optional)**
1. Connect the MAX30102 sensor to your ESP32 (I2C: SDA-21, SCL-22).
2. Open `firmware/esp32_health_monitor/config.h` and update your WiFi and Firebase credentials.
3. Flash the firmware using Arduino IDE or PlatformIO.

## 🎥 Presentation / Demo
-   Slides-https://www.canva.com/design/DAG_8XLiTUY/v4u2g4stDfh07bmQFuVq7w/edit?utm_content=DAG_8XLiTUY&utm_campaign=designshare&utm_medium=link2&utm_source=sharebutton
- **Walkthrough Video:** [Link to YouTube/Drive Demo]

---
<div align="center">
  Developed with ❤️ by <b>Team Abra Code Abra</b> for <b>CodeSprint 2026</b>
</div>
