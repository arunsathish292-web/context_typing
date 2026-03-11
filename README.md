# ContextCorrect — Context-Aware Typing Error Correction

An ML-powered web app that understands sentence meaning and corrects wrong words in context — not just spelling.

## Features
- Detects **semantic errors** (e.g. "pairs" → "pears", "whether" → "weather")
- Detects **homophones** used incorrectly (their/there, buy/by, through/threw)
- Shows **confidence score** for each correction
- **Side-by-side** comparison of original vs corrected
- Explains **why** each word was wrong
- Correction history

---

## Setup & Run

### 1. Install dependencies
```bash
npm install
```

### 2. Add your Anthropic API Key
Open the `.env` file and replace `your_api_key_here`:
```
REACT_APP_ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxx
```
Get your key at: https://console.anthropic.com/

### 3. Start the app
```bash
npm start
```

Opens at **http://localhost:3000**

---

## Project Structure
```
context-correct/
├── public/
│   └── index.html
├── src/
│   ├── App.js        # Main UI component
│   ├── App.css       # All styles
│   ├── api.js        # Claude API integration
│   ├── utils.js      # Highlight helpers & constants
│   └── index.js      # React entry point
├── .env              # API key (add yours here)
├── package.json
└── README.md
```

## How It Works

1. User types a sentence
2. Sent to **Claude claude-sonnet-4-20250514** with a specialized system prompt
3. Claude analyzes full sentence **context and meaning**
4. Returns structured JSON: corrected sentence + list of changes + confidence
5. UI highlights errors and corrections with explanations

## Error Types Detected
| Type | Example |
|------|---------|
| Homophone | whether → weather |
| Semantic | pairs → pears |
| Spelling | recieve → receive |
| Grammar | was → were |
