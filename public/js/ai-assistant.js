// ============================================
// AI Health Assistant using Google Gemini API
// ============================================

const GEMINI_API_KEY = 'AIzaSyAcez9pH7apwPSN8rRpvQmAmicOJAPCNGs';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

class HealthAssistant {
    constructor() {
        this.conversationHistory = [];
        this.latestSensorData = null;
    }

    // Update sensor data for AI analysis
    updateSensorData(data) {
        this.latestSensorData = data;
    }

    // Send message to Gemini AI
    async sendMessage(userMessage) {
        try {
            // Build context with sensor data
            const context = this.buildContext(userMessage);

            const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: context
                        }]
                    }]
                })
            });

            const data = await response.json();

            if (data.candidates && data.candidates[0]) {
                const aiResponse = data.candidates[0].content.parts[0].text;

                // Store in conversation history
                this.conversationHistory.push({
                    user: userMessage,
                    ai: aiResponse,
                    timestamp: new Date()
                });

                return aiResponse;
            } else {
                throw new Error('No response from AI');
            }
        } catch (error) {
            console.error('AI Error:', error);
            return 'Sorry, I encountered an error. Please try again.';
        }
    }

    // Build context with sensor data
    buildContext(userMessage) {
        let context = `You are a helpful AI health assistant for the Aarogya health monitoring system. 
You provide general health information and insights based on sensor data. 
IMPORTANT: Always remind users that this is for informational purposes only and they should consult healthcare professionals for medical advice.

`;

        // Add current sensor data if available
        if (this.latestSensorData) {
            context += `Current Patient Vitals:
- Heart Rate: ${this.latestSensorData.heartRate} BPM
- Blood Oxygen (SpO2): ${this.latestSensorData.spO2}%
- Temperature: ${this.latestSensorData.temperature}°C
- Humidity: ${this.latestSensorData.humidity}%
- ECG Status: ${this.latestSensorData.ecgLeadsOff ? 'Disconnected' : 'Connected'}

`;
        }

        context += `User Question: ${userMessage}

Please provide a helpful, concise response. If the vitals show concerning values, mention it but remind them to consult a doctor.`;

        return context;
    }

    // Automatic health insights based on sensor data
    async generateHealthInsights(sensorData) {
        const prompt = `Based on these health vitals, provide 3 brief, actionable health insights or recommendations:
        
Heart Rate: ${sensorData.heartRate} BPM
SpO2: ${sensorData.spO2}%
Temperature: ${sensorData.temperature}°C
Humidity: ${sensorData.humidity}%

Format as a numbered list. Keep each insight to 1-2 sentences. Focus on general wellness advice.`;

        return await this.sendMessage(prompt);
    }

    // Analyze trend data
    async analyzeTrends(recentData) {
        const avgHeartRate = recentData.reduce((sum, d) => sum + d.heartRate, 0) / recentData.length;
        const avgSpO2 = recentData.reduce((sum, d) => sum + d.spO2, 0) / recentData.length;

        const prompt = `Analyze these health trends over the past readings:
        
Average Heart Rate: ${avgHeartRate.toFixed(1)} BPM
Average SpO2: ${avgSpO2.toFixed(1)}%
Latest readings show: HR ${recentData[recentData.length - 1].heartRate} BPM, SpO2 ${recentData[recentData.length - 1].spO2}%

Provide a brief 2-3 sentence summary of health status and any noteworthy patterns.`;

        return await this.sendMessage(prompt);
    }

    // Get conversation history
    getHistory() {
        return this.conversationHistory;
    }

    // Clear conversation
    clearHistory() {
        this.conversationHistory = [];
    }
}

// Export for use in dashboard
window.HealthAssistant = HealthAssistant;
