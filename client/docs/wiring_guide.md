# Hardware Wiring Guide - ESP32 Health Monitor

## Components Required
1. ESP32 Development Board
2. MAX30102 Heart Rate & SpO2 Sensor (I2C)
3. AD8232 ECG Sensor Module
4. DHT11 Temperature & Humidity Sensor
5. Breadboard and Jumper Wires
6. USB Cable for ESP32

## Pin Connections

### MAX30102 (Heart Rate & SpO2 Sensor)
The MAX30102 uses I2C communication protocol.

| MAX30102 Pin | ESP32 Pin | Description |
|--------------|-----------|-------------|
| VIN (3.3V)   | 3.3V      | Power Supply |
| GND          | GND       | Ground |
| SDA          | GPIO 21   | I2C Data Line |
| SCL          | GPIO 22   | I2C Clock Line |
| INT          | Not connected | Interrupt (optional) |

### AD8232 ECG Sensor
The AD8232 provides analog ECG output.

| AD8232 Pin   | ESP32 Pin | Description |
|--------------|-----------|-------------|
| 3.3V         | 3.3V      | Power Supply |
| GND          | GND       | Ground |
| OUTPUT       | GPIO 34   | Analog ECG Signal |
| LO+          | GPIO 35   | Leads-Off Detection + |
| LO-          | GPIO 32   | Leads-Off Detection - |
| SDN          | Not connected | Shutdown (optional) |

**Electrode Connections:**
- Red (RA): Right Arm
- Yellow (LA): Left Arm  
- Green (RL): Right Leg (Ground Reference)

### DHT11 Temperature & Humidity Sensor
The DHT11 uses a single digital data line.

| DHT11 Pin    | ESP32 Pin | Description |
|--------------|-----------|-------------|
| VCC (+)      | 3.3V      | Power Supply |
| GND (-)      | GND       | Ground |
| DATA (S)     | GPIO 4    | Digital Data Signal |

**Note:** Some DHT11 modules have a built-in pull-up resistor. If yours doesn't, add a 10kΩ pull-up resistor between DATA and VCC.

## Complete Wiring Summary

```
ESP32 Pin Assignments:
├── 3.3V → MAX30102 VIN, AD8232 3.3V, DHT11 VCC
├── GND → MAX30102 GND, AD8232 GND, DHT11 GND
├── GPIO 4 → DHT11 DATA
├── GPIO 21 → MAX30102 SDA
├── GPIO 22 → MAX30102 SCL
├── GPIO 32 → AD8232 LO-
├── GPIO 34 → AD8232 OUTPUT
└── GPIO 35 → AD8232 LO+
```

## Important Notes

### Power Considerations
- ESP32 operates at **3.3V logic level** - do not connect 5V to GPIO pins
- Total current draw: ~200mA (ESP32) + ~50mA (MAX30102) + ~2mA (AD8232) + ~2.5mA (DHT11)
- Power via USB is sufficient for this setup
- Use quality USB cable and power source

### I2C Communication (MAX30102)
- ESP32 default I2C pins: SDA=GPIO21, SCL=GPIO22
- MAX30102 I2C address: 0x57
- Pull-up resistors are usually built into the sensor module

### Analog Input (AD8232)
- Use ADC1 pins (GPIO 32-39) to avoid WiFi conflicts
- GPIO 34 (ADC1_CH6) for ECG signal
- GPIO 35 (ADC1_CH7) and GPIO 32 (ADC1_CH4) for leads-off detection
- ESP32 ADC resolution: 12-bit (0-4095)

### Digital Input (DHT11)
- DHT11 requires ~18ms to stabilize after power-on
- Reading interval: minimum 1-2 seconds between readings
- Operates reliably at 3.3V

## Assembly Steps

1. **Prepare Breadboard**: Place ESP32 on breadboard
2. **Connect Power Rails**: Wire 3.3V and GND to breadboard rails
3. **Install MAX30102**: Connect I2C pins (SDA, SCL) and power
4. **Install AD8232**: Connect analog output and leads-off pins
5. **Install DHT11**: Connect data pin and power
6. **Double-Check Connections**: Verify all connections match the table above
7. **Test Continuity**: Use multimeter to check for shorts before powering on

## Troubleshooting

### MAX30102 Not Detected
- Check I2C connections (SDA/SCL not swapped)
- Verify 3.3V power supply
- Run I2C scanner sketch to detect device at 0x57

### AD8232 Noisy Signal
- Ensure proper electrode placement on skin
- Keep sensor away from power supplies and motors
- Use shielded cables if possible
- Ground yourself before touching electrodes

### DHT11 Read Errors
- Add 10kΩ pull-up resistor if not included
- Increase reading interval (2+ seconds)
- Check for loose connections
- Try a different GPIO pin

### General Issues
- Verify ESP32 board is properly selected in Arduino IDE
- Check COM port assignment
- Ensure adequate USB power supply (500mA minimum)
- Monitor Serial output for error messages
