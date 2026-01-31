# Project Name: SehatSetu
# Problem Statement ID: CS02HA
# Team Name: [INSERT TEAM NAME HERE]
# College Name: St. Aloysius College (Autonomous), Mangaluru

## Problem Statement
**Creating an affordable health tracking system to promote regular medical check-ups, especially in rural areas.**

Rural healthcare in India suffers from a lack of consistent monitoring and accessibility. Patients often neglect regular check-ups due to distance and cost, leading to the late detection of critical conditions. ASHA workers, the backbone of rural health, lack modern digital tools to efficiently track, record, and verify patient health data in real-time.

## Proposed Solution
**SehatSetu** is an integrated "Phygital" (Physical + Digital) healthcare ecosystem designed to bridge the gap between rural patients and medical care.

1.  **Low-Cost IoT Diagnostic Kit:** A portable, affordable device (ESP32-based) that ASHA workers use to measure Vital Signs (Heart Rate, SpO2, Body Temp, ECG) during home visits.
2.  **Digital Health Identity (QR Card):** Every rural patient is issued a QR-based health card. A simple scan by an ASHA worker instantly retrieves their medical history and logs new checkup data, even in low-connectivity zones.
3.  **Incentivized Compliance:** A unique "Verification" system where essential service providers (e.g., Ration Shops, Schools) can scan a patient's QR card to verify if they are "Health Compliant" (regular checkups done), gamifying and incentivizing health monitoring.
4.  **Telemedicine Integration:** Doctors can view real-time vitals collected by ASHA workers and conduct remote consultations, attaching prescriptions and reports securely.
5.  **Decentralized Health Records:** Utilizing **Filebase (IPFS)** for secure, immutable, and patient-owned storage of medical documents, ensuring privacy and portability.

## Innovation & Creativity
*   **"Compliance as a Currency":** Unlike standard health apps, SehatSetu links health behavior to social benefits. By allowing Ration Shops to check "Health Compliance," we create a community-driven nudge for regular checkups.
*   **Decentralized Document Storage (Web3 integration):** We replaced traditional fragile server storage with **Filebase/IPFS**, ensuring that medical records are permanent, tamper-proof, and not locked into a single hospital's database.
*   **Hardware-Software Symbiosis:** The custom ESP32 firmware is not just a data logger; it's deeply integrated with the Firebase backend, pushing real-time "Live Vitals" that doctors can watch animate on their screen miles away.

## Technical Complexity & Stack
*   **Frontend:** React.js, Vite, TailwindCSS, Framer Motion (for fluid UI/UX).
*   **Backend:** Firebase (Authentication, Firestore, Realtime Database, Cloud Functions).
*   **Decentralized Storage:** Filebase (S3-compatible IPFS pinning) for medical documents.
*   **IoT/Hardware:** 
    *   **Microcontroller:** ESP32 (Custom C++ Firmware).
    *   **Sensors:** MAX30102 (SpO2/HR), DHT11 (Env), AD8232 (ECG).
    *   **Communication:** REST API / Firebase Realtime Sync.
*   **Build Tools:** npm, PostCSS, Autoprefixer.

## Usability & Impact
*   **User-Centric Roles:** distinct, simplified interfaces for **ASHA Workers** (Data Entry), **Doctors** (Analysis), and **Patients** (View-only), ensuring usability for users with varying digital literacy.
*   **Real-World Impact:**
    *   **Early Detection:** Regular, recorded vitals help catch cardiac or respiratory issues early.
    *   **Data Portability:** Patients carry their medical history in a QR code, eliminating lost paper prescriptions.
    *   **Accountability:** The Admin dashboard tracks ASHA worker performance, ensuring coverage across assigned villages.

## Setup Instructions

### Prerequisites
*   Node.js (v18+)
*   Arduino IDE (for Firmware)

### 1. Clone the Repository
```bash
git clone <repository_url>
cd SehatSetu
```

### 2. Frontend Setup
```bash
cd client
npm install
# Create a .env file with your Firebase & Filebase credentials
npm run dev
```

### 3. Hardware Setup (Optional for Web Demo)
1.  Open `firmware/esp32_health_monitor/config.h`.
2.  Update `WIFI_SSID` and `WIFI_PASSWORD`.
3.  Flash the code to an ESP32 board connecting sensor pins as defined in `config.h`.

## Presentation / Demo Link (Optional)
[Link to Video Demo or Live Site]
