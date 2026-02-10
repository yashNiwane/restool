// Test Gemini API Connection
// Run this in browser console to test if API key works

const API_KEY = 'AIzaSyDH4xzIXCifr93vNyGuM7_htKEuhk7_ZoI';

async function testGeminiAPI() {
    try {
        console.log('Testing Gemini API...');

        const { GoogleGenerativeAI } = await import('@google/generative-ai');
        const genAI = new GoogleGenerativeAI(API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const result = await model.generateContent('Say hello in JSON format: {"message": "your message here"}');
        const response = result.response;
        const text = response.text();

        console.log('✅ API KEY WORKS!');
        console.log('Response:', text);
        return text;
    } catch (error) {
        console.error('❌ API KEY FAILED:', error);
        return error;
    }
}

// Run test
testGeminiAPI();
