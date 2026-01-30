# 🎭 Demo Mode - Testing Without Physical Sensors

## ✅ Feature Added!

You can now test the entire system **without connecting physical sensors**!

## 🎯 What's Included

### **Realistic Random Values:**

| Sensor | Demo Values | Range |
|--------|-------------|-------|
| **Heart Rate** | Random BPM | 60-100 (normal range) |
| **SpO2** | Random % | 95-100 (healthy range) |
| **ECG** | Simulated waveform | 1748-2348 with sine wave |
| **Temperature** | Real DHT11 | Actual room temp |
| **Humidity** | Real DHT11 | Actual humidity |

### **Features:**
- ✅ Realistic heart rate fluctuation (60-100 BPM)
- ✅ Healthy SpO2 levels (95-100%)
- ✅ Simulated ECG waveform with noise
- ✅ Leads always show "connected" in demo mode
- ✅ Perfect for dashboard testing
- ✅ Great for presentations/demos

## 🔧 How to Use

### **Enable Demo Mode (Default)**

In `config.h`:
```cpp
#define DEMO_MODE true  // Enabled - uses random safe values
```

Upload to ESP32 and you'll see realistic data streaming to Firebase!

### **Disable Demo Mode (Use Real Sensors)**

When you have physical sensors connected:
```cpp
#define DEMO_MODE false  // Disabled - uses actual sensor readings
```

## 📊 What You'll See

### **Serial Monitor Output:**
```
=================================
⚠️  DEMO MODE ENABLED
Using random safe values for testing
System Ready!
=================================

========== SENSOR READINGS ==========
❤️  Heart Rate: 72 BPM          ← Random 60-100
🫁 SpO2: 98 %                   ← Random 95-100
📈 ECG: 2134 | Leads: ON        ← Simulated waveform
🌡️  Temperature: 26.80 °C       ← Real DHT11
💧 Humidity: 47.00 %            ← Real DHT11
====================================

✓ Firebase updated successfully
```

### **Dashboard Display:**
- Heart rate chart will show varying values (60-100 BPM)
- SpO2 stays in healthy range (95-100%)
- ECG waveform shows realistic sine wave pattern
- All vitals marked as "Normal"
- Perfect for screenshots and demos!

## 🎓 Use Cases

1. **Testing Dashboard** - See live data without sensors
2. **Presentations** - Show working system to audience
3. **Development** - Test Firebase, charts, AI assistant
4. **Learning** - Understand normal vital ranges
5. **Prototyping** - Demo to stakeholders before hardware arrives

## 🔄 Switching Modes

### For Demo/Testing:
```cpp
#define DEMO_MODE true
```
- Great for software development
- Perfect for demonstrations
- No hardware required

### For Real Monitoring:
```cpp
#define DEMO_MODE false
```
- Uses actual sensor readings
- For medical monitoring
- Requires all sensors connected

## 💡 Pro Tip

Leave **DEMO_MODE true** until you connect all physical sensors. This way:
- ✅ You can test the dashboard immediately
- ✅ Firebase integration works
- ✅ AI assistant can analyze "realistic" data
- ✅ All charts display properly
- ✅ Perfect for showing your project!

When ready to use real sensors, just change to `false` and re-upload!

---

**Upload the updated code to ESP32 and enjoy realistic demo data! 🚀**
