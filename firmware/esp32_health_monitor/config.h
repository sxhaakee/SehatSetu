/*
 * ESP32 Health Monitor - Configuration File (SIMPLIFIED VERSION)
 *
 * This version uses HTTPClient + ArduinoJson instead of Firebase library
 * to avoid dependency issues. Much simpler and more reliable!
 *
 * Replace these values with your own WiFi and Firebase credentials
 */

#ifndef CONFIG_H
#define CONFIG_H

// WiFi Credentials
#define WIFI_SSID "SADU04"            // Replace with your WiFi network name
#define WIFI_PASSWORD "StAloysius@04" // Replace with your WiFi password

// Firebase Configuration
// Firebase Configuration
#define FIREBASE_HOST                                                          \
  "arogya-fallback-2026-default-rtdb.asia-southeast1.firebasedatabase.app" // Domain
                                                                           // only
                                                                           // (no
                                                                           // https://
                                                                           // or
                                                                           // trailing
                                                                           // /)
#define FIREBASE_AUTH                                                          \
  "PASTE_YOUR_DATABASE_SECRET_HERE" // Get this from Project Settings > Service
                                    // accounts > Database secrets

// Alternative: Use Firebase API Key (Recommended for newer projects)

// #define API_KEY "YOUR_FIREBASE_API_KEY"
// #define DATABASE_URL "https://YOUR_PROJECT_ID.firebaseio.com"
// #define USER_EMAIL "YOUR_EMAIL"
// #define USER_PASSWORD "YOUR_PASSWORD"

// Device Configuration
#define DEVICE_ID "ESP32_HEALTH_001" // Unique identifier for this device
#define DEMO_MODE                                                              \
  true // Set to true for random safe values (testing without sensors), false
       // for real sensors

// Sensor Pin Definitions
#define DHT_PIN 4         // DHT11 data pin
#define ECG_OUTPUT_PIN 34 // AD8232 ECG output
#define ECG_LO_PLUS 35    // AD8232 LO+ (Leads-off detection)
#define ECG_LO_MINUS 32   // AD8232 LO- (Leads-off detection)

// I2C Pins for MAX30102 (ESP32 default)
#define I2C_SDA 21
#define I2C_SCL 22

// Timing Configuration
#define SENSOR_READ_INTERVAL 5000     // Read sensors every 5 seconds
#define FIREBASE_UPDATE_INTERVAL 5000 // Update Firebase every 5 seconds
#define DHT_READ_INTERVAL 2000        // DHT11 minimum read interval

#endif
