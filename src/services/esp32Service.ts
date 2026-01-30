import { getDatabase, ref, get } from 'firebase/database';
import { app } from '../config/firebase';

/**
 * ESP32 Sensor Reading from Firebase Realtime Database
 */
export interface ESP32Reading {
    heartRate: number;
    spO2: number;
    temperature: number;
    ecgValue: number;
    ecgLeadsOff: boolean;
    timestamp: number;
}

/**
 * Fetch latest sensor data from ESP32 device
 * @param deviceId - Device identifier (default: ESP32_HEALTH_001)
 * @returns ESP32Reading or null if no data available
 */
export const fetchLatestESP32Data = async (
    deviceId: string = 'ESP32_HEALTH_001'
): Promise<ESP32Reading | null> => {
    try {
        const database = getDatabase(app);
        const dataRef = ref(database, `devices/${deviceId}/current`);

        const snapshot = await get(dataRef);

        if (snapshot.exists()) {
            const data = snapshot.val();

            // Validate that we have the required fields
            if (data.heartRate !== undefined && data.spO2 !== undefined && data.temperature !== undefined) {
                return {
                    heartRate: Number(data.heartRate) || 0,
                    spO2: Number(data.spO2) || 0,
                    temperature: Number(data.temperature) || 0,
                    ecgValue: Number(data.ecgValue) || 0,
                    ecgLeadsOff: Boolean(data.ecgLeadsOff),
                    timestamp: data.timestamp || Date.now()
                };
            }
        }

        return null;
    } catch (error) {
        console.error('Error fetching ESP32 data:', error);
        throw new Error('Failed to fetch sensor data. Please check connection.');
    }
};

/**
 * Convert ESP32 temperature from Celsius to Fahrenheit
 */
export const celsiusToFahrenheit = (celsius: number): number => {
    return parseFloat((celsius * 9 / 5 + 32).toFixed(1));
};

/**
 * Check if ESP32 data is recent (within last 2 minutes)
 */
export const isDataRecent = (timestamp: number): boolean => {
    const twoMinutes = 2 * 60 * 1000;
    return Date.now() - timestamp < twoMinutes;
};
