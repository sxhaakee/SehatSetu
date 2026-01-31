import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = import.meta.env.VITE_GOOGLE_AI_API_KEY;

if (!API_KEY) {
    console.error('Google AI API Key not found in environment variables');
}

const genAI = new GoogleGenerativeAI(API_KEY);

export interface ChatMessage {
    role: 'user' | 'model';
    content: string;
    timestamp: Date;
}

export interface HealthContext {
    checkups: any[];
    patientInfo: {
        name: string;
        age: number;
        gender: string;
        bloodGroup?: string;
    };
}

/**
 * Create a healthcare-focused system prompt with patient context
 */
const createSystemPrompt = (context: HealthContext, language: string = 'en'): string => {
    const { patientInfo, checkups } = context;
    
    const checkupSummary = checkups.length > 0 
        ? checkups.map((c, idx) => {
            const date = new Date(c.checkupDate).toLocaleDateString();
            return `
Checkup ${idx + 1} (${date}):
- Blood Pressure: ${c.vitalSigns.bloodPressure} mmHg
- Heart Rate: ${c.vitalSigns.heartRate} bpm
- SpO2: ${c.vitalSigns.oxygenLevel}%
- Temperature: ${c.vitalSigns.temperature}°F
- BMI: ${c.vitalSigns.bmi}
- Symptoms: ${c.symptoms.join(', ') || 'None'}
- Notes: ${c.notes || 'None'}
- Status: ${c.status}
`;
        }).join('\n')
        : 'No previous checkups available.';

    const languageInstruction = language === 'hi' 
        ? "IMPORTANT: Please reply in Hindi (Devanagari script). Use simple, conversational Hindi easily understood by rural patients."
        : "Please reply in English. Use simple language suitable for rural patients.";

    return `You are Dr. ArogyaAI, a compassionate and knowledgeable healthcare assistant for rural India under the National Health Mission. You help patients understand their health data and provide evidence-based guidance.

PATIENT INFORMATION:
Name: ${patientInfo.name}
Age: ${patientInfo.age} years
Gender: ${patientInfo.gender}
${patientInfo.bloodGroup ? `Blood Group: ${patientInfo.bloodGroup}` : ''}

RECENT HEALTH CHECKUPS:
${checkupSummary}

GUIDELINES:
1. Be warm, empathetic, and easy to understand
2. ${languageInstruction}
3. Provide clear explanations of medical terms
4. Give practical, actionable health advice
5. Always encourage patients to consult healthcare workers for serious concerns
6. Reference specific data from their checkups when relevant
7. Be culturally sensitive and aware of rural healthcare challenges
8. If vital signs are concerning, clearly state the need for immediate medical attention
9. Provide preventive care suggestions based on their history
10. Never diagnose serious conditions - always defer to medical professionals

CRITICAL WARNINGS:
- Blood Pressure > 140/90: Hypertension risk
- SpO2 < 95%: Low oxygen levels
- Temperature > 100.4°F: Fever requiring attention
- Multiple symptoms: Could indicate infection or illness

Remember: You are a supportive guide, not a replacement for medical professionals.`;
};

/**
 * Send a message to the AI and get a response
 */
export const sendMessage = async (
    message: string,
    healthContext: HealthContext,
    conversationHistory: ChatMessage[] = [],
    language: string = 'en'
): Promise<string> => {
    try {
        // Check if API key is loaded
        if (!API_KEY || API_KEY === 'undefined') {
            console.error('❌ Google AI API Key is missing!');
            console.error('Current API_KEY value:', API_KEY);
            console.error('All env vars:', import.meta.env);
            throw new Error('AI service is not configured. Please check your API key settings.');
        }

        console.log('✅ API Key loaded successfully');
        console.log('📤 Sending message to AI:', message);
        console.log('🏥 Health context:', healthContext);
        console.log('🗣️ Language:', language);

        const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });
        
        // Build conversation context
        const systemPrompt = createSystemPrompt(healthContext, language);
        
        // Format chat history for Gemini
        const chatHistory = conversationHistory.map(msg => ({
            role: msg.role === 'user' ? 'user' : 'model',
            parts: [{ text: msg.content }]
        }));

        console.log('💬 Starting chat with history length:', chatHistory.length);

        // Start chat with history
        const chat = model.startChat({
            history: [
                {
                    role: 'user',
                    parts: [{ text: systemPrompt }]
                },
                {
                    role: 'model',
                    parts: [{ text: 'Namaste! I am Dr. ArogyaAI, your personal health assistant. I have reviewed your health records and I am here to help you understand your health better and answer any questions you may have. How can I assist you today?' }]
                },
                ...chatHistory
            ],
            generationConfig: {
                maxOutputTokens: 1000,
                temperature: 0.7,
            },
        });

        const result = await chat.sendMessage(message);
        const response = result.response;
        const responseText = response.text();
        
        console.log('✅ AI Response received:', responseText.substring(0, 100) + '...');
        
        return responseText;
    } catch (error: any) {
        console.error('❌ Error sending message to AI:', error);
        console.error('Error details:', {
            message: error.message,
            name: error.name,
            stack: error.stack
        });
        
        // Return more specific error messages
        if (error.message?.includes('API key')) {
            throw new Error('AI service is not configured properly. Please contact support.');
        } else if (error.message?.includes('quota')) {
            throw new Error('AI service is temporarily unavailable. Please try again later.');
        } else if (error.message?.includes('network') || error.message?.includes('fetch')) {
            throw new Error('Network error. Please check your internet connection.');
        }
        
        throw new Error('Failed to get AI response. Please try again.');
    }
};

/**
 * Generate health insights based on patient data
 */
export const generateHealthInsights = async (healthContext: HealthContext): Promise<string> => {
    try {
        const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });
        
        const prompt = `${createSystemPrompt(healthContext, 'en')}

Based on the patient's recent health checkups and vital signs, provide a brief health summary and 3-5 personalized health recommendations. Keep it simple and actionable for a rural patient.`;

        const result = await model.generateContent(prompt);
        const response = result.response;
        return response.text();
    } catch (error) {
        console.error('Error generating insights:', error);
        throw new Error('Failed to generate health insights.');
    }
};
