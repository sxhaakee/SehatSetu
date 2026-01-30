/*
 * ESP32 Health Monitor - SIMPLIFIED VERSION
 * 
 * This version uses HTTPClient instead of Firebase library
 * to avoid dependency issues. Works with ESP32 WiFi.
 * 
 * Sensors:
 * - MAX30102: Heart Rate & SpO2
 * - AD8232: ECG Signal
 * - DHT11: Temperature & Humidity
 * 
 * Required Libraries (Arduino Library Manager):
 * - WiFi (built-in)
 * - HTTPClient (built-in)
 * - ArduinoJson by Benoit Blanchon
 * - MAX30105 by SparkFun
 * - DHT sensor library by Adafruit
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include <Wire.h>
#include <MAX30105.h>
#include <heartRate.h>
#include <DHT.h>
#include "config.h"

// Sensor Objects
MAX30105 particleSensor;
DHT dht(DHT_PIN, DHT11);

// Heart Rate Calculation
const byte RATE_SIZE = 4;
byte rates[RATE_SIZE];
byte rateSpot = 0;
long lastBeat = 0;
float beatsPerMinute;
int beatAvg;

// Timing
unsigned long lastUpdate = 0;
const unsigned long UPDATE_INTERVAL = 5000; // 5 seconds

// Sensor Data
struct {
  float heartRate;
  int spO2;
  int ecgValue;
  bool ecgLeadsOff;
  float temperature;
  float humidity;
} sensorData;

void setup() {
  Serial.begin(115200);
  Serial.println("\n=================================");
  Serial.println("ESP32 Health Monitor - Starting");
  Serial.println("=================================\n");
  
  // Initialize pins
  pinMode(ECG_LO_PLUS, INPUT);
  pinMode(ECG_LO_MINUS, INPUT);
  pinMode(ECG_OUTPUT_PIN, INPUT);
  
  // Initialize I2C
  Wire.begin(I2C_SDA, I2C_SCL);
  
  // Initialize MAX30102
  Serial.print("Initializing MAX30102... ");
  if (!particleSensor.begin(Wire, I2C_SPEED_FAST)) {
    Serial.println("FAILED!");
    Serial.println("Check wiring and power");
  } else {
    Serial.println("OK!");
    particleSensor.setup();
    particleSensor.setPulseAmplitudeRed(0x0A);
    particleSensor.setPulseAmplitudeGreen(0);
  }
  
  // Initialize DHT11
  Serial.print("Initializing DHT11... ");
  dht.begin();
  Serial.println("OK!");
  
  // Connect to WiFi
  connectWiFi();
  
  Serial.println("\n=================================");
  if (DEMO_MODE) {
    Serial.println("⚠️  DEMO MODE ENABLED");
    Serial.println("Using random safe values for testing");
  }
  Serial.println("System Ready!");
  Serial.println("=================================\n");
}

void loop() {
  // Read sensors continuously
  readMAX30102();
  readAD8232();
  readDHT11();
  
  // Update Firebase every 5 seconds
  if (millis() - lastUpdate >= UPDATE_INTERVAL) {
    displaySensorData();
    updateFirebase();
    lastUpdate = millis();
  }
  
  delay(10);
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
    Serial.println("\n✓ WiFi Connected!");
    Serial.print("IP Address: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("\n✗ WiFi Failed!");
  }
}

void readMAX30102() {
  if (DEMO_MODE) {
    // Generate realistic random values for demo/testing
    sensorData.heartRate = random(60, 100);  // 60-100 BPM (normal range)
    sensorData.spO2 = random(95, 100);       // 95-100% (normal range)
    return;
  }
  
  // Real sensor reading code
  long irValue = particleSensor.getIR();
  
  if (irValue > 50000) {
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
    sensorData.heartRate = beatAvg;
    sensorData.spO2 = 98; // Simplified - full SpO2 needs complex algorithm
  } else {
    sensorData.heartRate = 0;
    sensorData.spO2 = 0;
  }
}

void readAD8232() {
  if (DEMO_MODE) {
    // Generate realistic ECG waveform for demo/testing
    static int ecgBase = 2048;  // Midpoint of 0-4095 range
    static int wavePhase = 0;
    
    // Simulate ECG waveform with random variation
    int variation = random(-300, 300);  // Add some noise
    sensorData.ecgValue = ecgBase + variation + (sin(wavePhase * 0.1) * 200);
    sensorData.ecgLeadsOff = false;  // Leads connected in demo mode
    
    wavePhase++;
    if (wavePhase > 62) wavePhase = 0;  // Reset phase for wave pattern
    return;
  }
  
  // Real sensor reading code
  if ((digitalRead(ECG_LO_PLUS) == 1) || (digitalRead(ECG_LO_MINUS) == 1)) {
    sensorData.ecgLeadsOff = true;
    sensorData.ecgValue = 0;
  } else {
    sensorData.ecgLeadsOff = false;
    sensorData.ecgValue = analogRead(ECG_OUTPUT_PIN);
  }
}

void readDHT11() {
  float temp = dht.readTemperature();
  float hum = dht.readHumidity();
  
  if (!isnan(temp) && !isnan(hum)) {
    sensorData.temperature = temp;
    sensorData.humidity = hum;
  }
}

void displaySensorData() {
  Serial.println("\n========== SENSOR READINGS ==========");
  Serial.print("❤️  Heart Rate: ");
  Serial.print(sensorData.heartRate);
  Serial.println(" BPM");
  
  Serial.print("🫁 SpO2: ");
  Serial.print(sensorData.spO2);
  Serial.println(" %");
  
  Serial.print("📈 ECG: ");
  Serial.print(sensorData.ecgValue);
  Serial.print(" | Leads: ");
  Serial.println(sensorData.ecgLeadsOff ? "OFF" : "ON");
  
  Serial.print("🌡️  Temperature: ");
  Serial.print(sensorData.temperature);
  Serial.println(" °C");
  
  Serial.print("💧 Humidity: ");
  Serial.print(sensorData.humidity);
  Serial.println(" %");
  Serial.println("====================================\n");
}

void updateFirebase() {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("⚠️  WiFi disconnected. Reconnecting...");
    connectWiFi();
    return;
  }
  
  HTTPClient http;
  
  // Create JSON payload
  StaticJsonDocument<256> doc;
  doc["heartRate"] = sensorData.heartRate;
  doc["spO2"] = sensorData.spO2;
  doc["ecgValue"] = sensorData.ecgValue;
  doc["ecgLeadsOff"] = sensorData.ecgLeadsOff;
  doc["temperature"] = sensorData.temperature;
  doc["humidity"] = sensorData.humidity;
  doc["timestamp"] = millis();
  
  String jsonString;
  serializeJson(doc, jsonString);
  
  // Firebase REST API endpoint
  String url = "https://" + String(FIREBASE_HOST) + "/devices/" + String(DEVICE_ID) + "/current.json?auth=" + String(FIREBASE_AUTH);
  
  http.begin(url);
  http.addHeader("Content-Type", "application/json");
  
  int httpCode = http.PUT(jsonString);
  
  if (httpCode > 0) {
    if (httpCode == HTTP_CODE_OK) {
      Serial.println("✓ Firebase updated successfully");
    } else {
      Serial.print("⚠️  HTTP Code: ");
      Serial.println(httpCode);
    }
  } else {
    Serial.print("✗ Firebase update failed: ");
    Serial.println(http.errorToString(httpCode));
  }
  
  http.end();
}
