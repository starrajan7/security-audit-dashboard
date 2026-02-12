# Security Audit Dashboard

A modern React application that uses AI (Google Gemini) to extract and visualize data from security audit PDF reports. The dashboard provides interactive charts, key metrics, and comprehensive insights from audit documents.

## Features

- 📄 **PDF Parsing**: Automatic text extraction from PDF audit reports
- 🤖 **AI-Powered Analysis**: Uses Google Gemini 2.5 Flash to extract structured data
- 📊 **Interactive Visualizations**: 
  - Bar charts for skills assessment by category
  - Donut charts for skills distribution
  - Key metrics cards with responsive design
- 🎨 **Modern UI**: Clean, responsive design with smooth animations
- 🔄 **Real-time Updates**: Refresh data on demand
- 📱 **Responsive Design**: Works on desktop, tablet, and mobile devices
- 🔍 **Key Findings**: Highlighted findings with numbered cards
- 💡 **Recommendations**: Actionable recommendations section
- ⚠️ **Risk Levels**: Visual risk assessment display

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Google Gemini API key ([Get one here](https://makersuite.google.com/app/apikey))

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Create a `.env` file in the root directory:
   ```bash
   GEMINI_API_KEY=your_gemini_api_key_here
   PORT=3001
   ```
   
   Get your free Gemini API key from [Google AI Studio](https://makersuite.google.com/app/apikey)

3. **Start the backend server:**
   In one terminal:
   ```bash
   npm run server
   ```
   The server will run on `http://localhost:3001` with nodemon for live reloading and error logging.
   
   **Note:** Nodemon will automatically restart the server when you make changes to `server.js` or `.env` files, and will display live logs and errors in the terminal.

4. **Start the React development server:**
   In another terminal:
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:5173`

## How It Works

1. The backend server (`server.js`) reads the PDF file from `src/assets/`
2. Extracts text from the PDF using `pdf-parse` library
3. Sends the extracted text to Google Gemini 2.5 Flash with a structured prompt
4. The LLM extracts and structures the audit data into JSON format:
   - Executive summary
   - Key findings
   - Skills assessment data (categories, scores, percentages)
   - Recommendations
   - Risk levels
   - Key metrics
5. The React dashboard displays the data with interactive charts and visualizations

## Project Structure

```
├── server.js                 # Backend Express server with Gemini integration
├── nodemon.json              # Nodemon configuration for auto-reload
├── src/
│   ├── assets/
│   │   ├── sample-audit-report.pdf  # Small sample PDF (2.5KB) - for testing
│   │   └── NW-Cyber-Security-Skills-Audit.pdf  # Large PDF (9.1MB) - production
│   ├── components/
│   │   ├── AuditDashboard.jsx  # Main dashboard component with charts
│   │   └── AuditDashboard.css  # Dashboard styles and responsive design
│   ├── App.jsx                # Root app component
│   └── main.jsx              # Application entry point
├── package.json
└── README.md
```

## PDF Files

- **sample-audit-report.pdf** (2.5KB): A small sample audit report for faster testing
- **NW-Cyber-Security-Skills-Audit.pdf** (9.1MB): The original large audit report

The server currently uses the large PDF by default. To switch PDFs, modify the `pdfFileName` in `server.js`.

## API Endpoints

- `POST /api/process-pdf` - Processes the PDF and returns structured audit data
  - Request body (optional): `{"useSample": true}` to use sample PDF
  - Response: JSON with `success`, `data`, and `rawTextLength`
- `GET /api/health` - Health check endpoint

## Dashboard Sections

1. **Executive Summary**: Overview of the audit findings
2. **Key Findings**: Numbered cards with important discoveries
3. **Skills Assessment**: 
   - Bar chart showing scores and percentages by category
   - Donut chart showing distribution of skills
4. **Key Metrics**: Grid of metric cards with values
5. **Recommendations**: Actionable recommendations list
6. **Risk Levels**: Visual risk assessment items

## Technologies Used

- **React 19** - Modern UI framework
- **Vite** - Fast build tool and dev server
- **Express 5** - Backend server framework
- **pdf-parse** - PDF text extraction library
- **Google Gemini 2.5 Flash** - AI model for data extraction
- **Recharts** - Chart library for visualizations
- **Nodemon** - Development tool for auto-reloading
- **CSS3** - Modern styling with responsive design

## Development

### Available Scripts

- `npm run dev` - Start React development server
- `npm run server` - Start backend server with nodemon
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Development Features

- **Hot Module Replacement (HMR)**: Instant updates in React app
- **Auto-reload**: Server restarts automatically on file changes
- **Live Error Logging**: See errors in real-time in terminal
- **Environment Variables**: Secure API key management with `.env`

## Demo / Screen Recording

📹 **Watch the demo**: [Screen Recording 2026-02-12 at 9.47.50 PM.mov](./Screen%20Recording%202026-02-12%20at%209.47.50%20PM.mov)



## Notes

- If no Gemini API key is configured, the app will use a fallback parser (limited functionality)
- The PDF file should be placed in `src/assets/` directory
- The server processes up to 15,000 characters of PDF text for LLM analysis
- Gemini 2.5 Flash model is used for fast and efficient data extraction
- The dashboard automatically handles missing or invalid data gracefully

## Troubleshooting

- **"Failed to fetch audit data"**: 
  - Make sure the backend server is running on port 3001
  - Check that both servers are running (backend and frontend)
  
- **"PDF file not found"**: 
  - Ensure the PDF is in `src/assets/` directory
  - Check the filename matches what's in `server.js`
  
- **"No skills data available"**: 
  - Verify your Gemini API key is correct
  - Check server logs for LLM errors
  - Ensure the PDF contains structured data
  
- **Charts not showing**: 
  - Check browser console for errors
  - Verify data structure matches expected format
  - Ensure percentage or score values are present in data
  
- **LLM errors**: 
  - Verify your Gemini API key is correct and has sufficient quota
  - Check API key permissions in Google AI Studio
  - Review server logs for detailed error messages

## License

This project is private and proprietary.

## Contributing

This is a private project. For issues or questions, please contact the repository owner.
