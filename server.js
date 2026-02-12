import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);
const { PDFParse } = require('pdf-parse');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Initialize Google Gemini client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// Function to extract text from PDF
async function extractPDFText(pdfPath) {
  let parser;
  try {
    const dataBuffer = fs.readFileSync(pdfPath);
    parser = new PDFParse({ data: dataBuffer });
    const result = await parser.getText();
    await parser.destroy();
    return result.text;
  } catch (error) {
    if (parser) {
      await parser.destroy().catch(() => {});
    }
    console.error('Error extracting PDF text:', error);
    throw error;
  }
}

// Function to parse audit data using LLM
async function parseAuditDataWithLLM(pdfText) {
  // Check if API key is configured
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY.trim() === '') {
    console.warn('Gemini API key not configured. Using fallback parser.');
    return parseAuditDataFallback(pdfText);
  }

  try {
    // Get the Gemini model
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash",
      systemInstruction: "You are a data extraction expert. Extract structured data from audit reports and return only valid JSON.",
      generationConfig: {
        temperature: 0.3,
        responseMimeType: "application/json",
      }
    });

    // Generate content with the full prompt
    const fullPrompt = `You are analyzing a cybersecurity skills audit report. Extract the following information from the PDF text and return it as a JSON object:

1. Overall summary/executive summary
2. Key findings (as an array)
3. Skills assessment data (categories, scores, percentages)
4. Recommendations (as an array)
5. Risk levels or priority items
6. Any metrics, statistics, or numerical data

Return ONLY valid JSON in this structure:
{
  "summary": "overall summary text",
  "keyFindings": ["finding1", "finding2", ...],
  "skillsData": [
    {"category": "category name", "score": number, "percentage": number, "status": "high/medium/low"}
  ],
  "recommendations": ["rec1", "rec2", ...],
  "metrics": {"metricName": value},
  "riskLevels": ["risk1", "risk2", ...]
}

PDF Text:
${pdfText.substring(0, 15000)}`;

    console.log('Calling Gemini API...');
    const result = await model.generateContent(fullPrompt);
    const response = await result.response;
    const responseText = response.text();
    
    console.log('Gemini API response received, parsing JSON...');
    const parsedData = JSON.parse(responseText);
    console.log('Successfully parsed audit data from Gemini');
    return parsedData;
  } catch (error) {
    console.error('Error parsing with Gemini LLM:', error.message);
    console.error('Error details:', error);
    if (error.message) {
      console.error('Full error:', JSON.stringify(error, null, 2));
    }
    // Fallback: return structured data from text parsing
    return parseAuditDataFallback(pdfText);
  }
}

// Fallback parser if LLM fails
function parseAuditDataFallback(pdfText) {
  // Basic text parsing as fallback
  const lines = pdfText.split('\n').filter(line => line.trim());
  
  return {
    summary: "Security audit data extracted from PDF. Please configure Gemini API key for detailed analysis.",
    keyFindings: lines.slice(0, 5).filter(line => line.length > 20),
    skillsData: [],
    recommendations: [],
    metrics: {},
    riskLevels: []
  };
}

// API endpoint to process PDF
app.post('/api/process-pdf', async (req, res) => {
  try {
    // Use sample PDF by default (smaller, faster), or the large one if specified
    const useSample = req.body.useSample !== false; // Default to true
    const pdfFileName =  'NW-Cyber-Security-Skills-Audit.pdf';
    const pdfPath = path.join(__dirname, 'src', 'assets', pdfFileName);
    
    console.log(`Processing PDF: ${pdfFileName}`);
    
    if (!fs.existsSync(pdfPath)) {
      return res.status(404).json({ error: `PDF file not found: ${pdfFileName}` });
    }

    console.log('Extracting text from PDF...');
    const pdfText = await extractPDFText(pdfPath);
    
    console.log('Parsing data with LLM...');
    const auditData = await parseAuditDataWithLLM(pdfText);
    
    res.json({
      success: true,
      data: auditData,
      rawTextLength: pdfText.length
    });
  } catch (error) {
    console.error('Error processing PDF:', error);
    res.status(500).json({ 
      error: 'Failed to process PDF', 
      message: error.message 
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Gemini API Key configured: ${process.env.GEMINI_API_KEY ? 'Yes' : 'No (using fallback)'}`);
});

