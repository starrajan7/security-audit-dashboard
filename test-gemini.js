import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;

console.log('Testing Gemini API...');
console.log('API Key configured:', apiKey ? 'Yes (length: ' + apiKey.length + ')' : 'No');

if (!apiKey) {
  console.error('GEMINI_API_KEY not found in environment variables');
  process.exit(1);
}

try {
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ 
    model: "gemini-2.5-flash",
    generationConfig: {
      temperature: 0.3,
      responseMimeType: "application/json",
    }
  });

  console.log('Calling Gemini API with test prompt...');
  const result = await model.generateContent('Return a JSON object with {"test": "success"}');
  const response = await result.response;
  const text = response.text();
  
  console.log('✅ Gemini API is working!');
  console.log('Response:', text);

  console.log('Calling Gemini API with test prompt...');
  const result = await model.generateContent('Return a JSON object with {"test": "success"}');
  const response = await result.response;
  const text = response.text();
  
  console.log('✅ Gemini API is working!');
  console.log('Response:', text);
} catch (error) {
  console.error('❌ Gemini API Error:');
  console.error('Message:', error.message);
  console.error('Full error:', error);
  process.exit(1);
}

