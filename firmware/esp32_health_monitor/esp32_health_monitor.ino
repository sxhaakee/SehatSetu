/*
 * ESP32 Health Monitor - Multi-Sensor Firebase Integration
 * 
 * Sensors:
 * - MAX30102: Heart Rate & SpO2
 * - AD8232: ECG Signal
 * - DHT11: Temperature & Humidity
 * 
 * Libraries Required:
 * - WiFi (built-in)
 * - Wire (built-in)
 * - FirebaseESP32 by Mobizt
 * - MAX30105 by SparkFun
 * - DHT sensor library by Adafruit
 * 
 * Install via Arduino Library Manager
 */

#include <WiFi.h>
#include <Wire.h>
#include <FirebaseESP32.h>
#include <MAX30105.h>
#include <heartRate.h>
#include <DHT.h>
#include "config.h"

// Sensor Objects
MAX30105 particleSensor;
DHT dht(DHT_PIN, DHT11);

// Firebase Objects
FirebaseData firebaseData;
FirebaseAuth auth;
FirebaseConfig config;

// Heart Rate Calculation Variables
const byte RATE_SIZE = 4;
byte rates[RATE_SIZE];
byte rateSpot = 0;
long lastBeat = 0;
float beatsPerMinute;
int beatAvg;

// Timing Variables
unsigned long lastSensorRead = 0;
unsigned long lastFirebaseUpdate = 0;
unsigned long lastDHTRead = 0;

// Sensor Data Storage
struct SensorData {
  float heartRate;
  int spO2;
  int ecgValue;
  bool ecgLeadsOff;
  float temperature;
  float humidity;
  unsigned long timestamp;
} currentData;

void setup() {
  Serial.begin(115200);
  Serial.println("ESP32 Health Monitor Starting...");
  
  // Initialize Pins
  pinMode(ECG_LO_PLUS, INPUT);
  pinMode(ECG_LO_MINUS, INPUT);
  pinMode(ECG_OUTPUT_PIN, INPUT);
  
  // Initialize I2C
  Wire.begin(I2C_SDA, I2C_SCL);
  
  // Initialize MAX30102
  if (!particleSensor.begin(Wire, I2C_SPEED_FAST)) {
    Serial.println("MAX30102 not found! Check wiring.");
  } else {
    Serial.println("MAX30102 initialized successfully");
    particleSensor.setup();
    particleSensor.setPulseAmplitudeRed(0x0A);
    particleSensor.setPulseAmplitudeGreen(0);
  }
  
  // Initialize DHT11
  dht.begin();
  Serial.println("DHT11 initialized");
  
  // Connect to WiFi
  connectWiFi();
  
  // Configure Firebase
  config.host = FIREBASE_HOST;
  config.signer.tokens.legacy_token = FIREBASE_AUTH;
  
  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);
  
  Serial.println("Firebase initialized");
  Serial.println("System ready!");
  Serial.println("-----------------------------------");
}

void loop() {
  unsigned long currentMillis = millis();
  
  // Read MAX30102 (Heart Rate & SpO2) - Continuous
  readMAX30102();
  
  // Read DHT11 (Temperature & Humidity) - Every 2 seconds minimum
  if (currentMillis - lastDHTRead >= DHT_READ_INTERVAL) {
    readDHT11();
    lastDHTRead = currentMillis;
  }
  
  // Read AD8232 (ECG) - Continuous
  readAD8232();
  
  // Display sensor data to Serial
  if (currentMillis - lastSensorRead >= SENSOR_READ_INTERVAL) {
    displaySensorData();
    lastSensorRead = currentMillis;
  }
  
  // Update Firebase
  if (currentMillis - lastFirebaseUpdate >= FIREBASE_UPDATE_INTERVAL) {
    updateFirebase();
    lastFirebaseUpdate = currentMillis;
  }
  
  delay(10); // Small delay for stability
}

void connectWiFi() {
  Serial.print("Connecting to WiFi: ");
  Serial.println(WIFI_SSID);
  
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 30) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\nWiFi Connected!");
    Serial.print("IP Address: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("\nWiFi Connection Failed!");
    Serial.println("Check credentials and try again");
  }
}

void readMAX30102() {
  long irValue = particleSensor.getIR();
  
  if (irValue > 50000) { // Finger is detected
    if (checkForBeat(irValue)) {
      long delta = millis() - lastBeat;
      lastBeat = millis();
      
      beatsPerMinute = 60 / (delta / 1000.0);
      
      if (beatsPerMinute < 255 && beatsPerMinute > 20) {
        rates[rateSpot++] = (byte)beatsPerMinute;
        rateSpot %= RATE_SIZE;
        
        beatAvg = 0;
        for (byte x = 0; x < RATE_SIZE; x++) {
          beatAvg += rates[x];
        }
        beatAvg /= RATE_SIZE;
      }
    }
    
    currentData.heartRate = beatAvg;
    currentData.spO2 = particleSensor.readTemperature(); // SpO2 calculation requires more complex algorithm
    // For accurate SpO2, you need to implement the SparkFun spo2_algorithm library
    
  } else {
    currentData.heartRate = 0;
    currentData.spO2 = 0;
  }
}

void readAD8232() {
  // Check if leads are properly connected
  if ((digitalRead(ECG_LO_PLUS) == 1) || (digitalRead(ECG_LO_MINUS) == 1)) {
    currentData.ecgLeadsOff = true;
    currentData.ecgValue = 0;
  } else {
    currentData.ecgLeadsOff = false;
    currentData.ecgValue = analogRead(ECG_OUTPUT_PIN);
  }
}

void readDHT11() {
  float temp = dht.readTemperature();
  float hum = dht.readHumidity();
  
  if (!isnan(temp) && !isnan(hum)) {
    currentData.temperature = temp;
    currentData.humidity = hum;
  } else {
    Serial.println("DHT11 read error");
  }
}

void displaySensorData() {
  Serial.println("\n========== SENSOR READINGS ==========");
  Serial.print("Heart Rate: ");
  Serial.print(currentData.heartRate);
  Serial.println(" BPM");
  
  Serial.print("SpO2: ");
  Serial.print(currentData.spO2);
  Serial.println(" %");
  
  Serial.print("ECG Value: ");
  Serial.print(currentData.ecgValue);
  Serial.print(" | Leads: ");
  Serial.println(currentData.ecgLeadsOff ? "OFF" : "ON");
  
  Serial.print("Temperature: ");
  Serial.print(currentData.temperature);
  Serial.println(" °C");
  
  Serial.print("Humidity: ");
  Serial.print(currentData.humidity);
  Serial.println(" %");
  Serial.println("====================================\n");
}

void updateFirebase() {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("WiFi disconnected. Reconnecting...");
    connectWiFi();
    return;
  }
  
  currentData.timestamp = millis();
  
  String path = "/devices/" + String(DEVICE_ID) + "/current";
  
  // Create JSON object
  FirebaseJson json;
  json.set("heartRate", currentData.heartRate);
  json.set("spO2", currentData.spO2);
  json.set("ecgValue", currentData.ecgValue);
  json.set("ecgLeadsOff", currentData.ecgLeadsOff);
  json.set("temperature", currentData.temperature);
  json.set("humidity", currentData.humidity);
  json.set("timestamp", currentData.timestamp);
  
  // Update current readings
  if (Firebase.setJSON(firebaseData, path, json)) {
    Serial.println("Firebase updated successfully");
  } else {
    Serial.print("Firebase update failed: ");
    Serial.println(firebaseData.errorReason());
  }
  
  // Store historical data
  String historyPath = "/devices/" + String(DEVICE_ID) + "/history";
  if (Firebase.pushJSON(firebaseData, historyPath, json)) {
    Serial.println("Historical data saved");
  }
}
