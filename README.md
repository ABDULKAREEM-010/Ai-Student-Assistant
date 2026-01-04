# AI-Powered Student Assistant

A full-stack MERN application that leverages AI to help students with various learning tasks including concept explanations, quiz generation, text summarization, and writing improvement.

## 🎯 Features

- **Explain a Concept**: Get clear, beginner-friendly explanations of complex topics
- **Generate MCQs**: Automatically create multiple-choice questions from any topic
- **Summarize Text**: Condense long texts into concise summaries
- **Improve Writing**: Enhance grammar, clarity, and style of written content

## 🛠️ Tech Stack

- **Frontend**: React.js with Tailwind CSS
- **Backend**: Node.js + Express.js
- **AI Integration**: Google Gemini API
- **Build Tool**: Vite

## 📋 Prerequisites

Before running this project, ensure you have:

- Node.js (v14 or higher)
- npm or yarn
- Google Gemini API key ([Get one here](https://makersuite.google.com/app/apikey))

## 🚀 Setup and Installation

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd Mohammed-Abdul-Kareem/Ai-Student-Assistant
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file in the `server` directory:

```env
AI_API_KEY=your_google_gemini_api_key_here
PORT=5000
```

**Important**: Never commit your `.env` file. It's already in `.gitignore`.

### 3. Frontend Setup

```bash
cd ../client
npm install
```

### 4. Running the Application

**Start the backend server** (from the `server` directory):

```bash
npm run dev
```

The server will start on `http://localhost:5000`

**Start the frontend** (from the `client` directory, in a new terminal):

```bash
npm run dev
```

The frontend will start on `http://localhost:5173`

## 🔧 Project Structure

```
Mohammed-Abdul-Kareem/
└── Ai-Student-Assistant/
    ├── client/                 # Frontend React application
    │   ├── src/
    │   │   ├── App.jsx        # Main application component
    │   │   ├── App.css        # Styling
    │   │   ├── main.jsx       # Entry point
    │   │   └── index.css      # Global styles (Tailwind)
    │   ├── public/            # Static assets
    │   └── package.json
    │
    ├── server/                # Backend Node.js application
    │   ├── routes/
    │   │   └── ai.routes.js  # API routes
    │   ├── controllers/
    │   │   └── ai.controller.js  # Request handlers
    │   ├── services/
    │   │   └── ai.service.js     # AI integration logic
    │   ├── server.js         # Server entry point
    │   └── package.json
    │
    └── README.md
```

## 🤖 AI Integration Explanation

### Google Gemini API

This project uses **Google Gemini 2.5 Flash** model for AI-powered responses. The integration is implemented in the `ai.service.js` file.

#### Why Gemini?

- Free tier available for development
- Fast response times
- Good quality outputs
- Easy API integration
- Built-in safety filters

#### API Configuration

The service makes POST requests to:
```
https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent
```

Key parameters:
- **temperature**: 0.7 (balanced creativity and consistency)
- **topK**: 40 (diverse token selection)
- **topP**: 0.95 (nucleus sampling)
- **maxOutputTokens**: 1024 (response length limit)

#### Safety Settings

Built-in content filters for:
- Harassment
- Hate speech
- Sexually explicit content
- Dangerous content

All set to `BLOCK_MEDIUM_AND_ABOVE` threshold.

## 📝 Prompt Engineering Approach

### Core Principles

The prompt engineering strategy follows these key principles:

1. **Role Definition**: Each prompt starts by defining the AI's role (e.g., "experienced university instructor", "professional editor")
2. **Clear Context**: Provides specific context about the task
3. **Explicit Guidelines**: Lists clear rules and constraints
4. **Output Formatting**: Specifies exact format requirements
5. **Guardrails**: Includes instructions to handle uncertainty and prevent hallucination

### Prompt Structure for Each Mode

#### 1. Explain a Concept

**Role**: Experienced university instructor  
**Goal**: Make complex concepts accessible to beginners

**Key Constraints**:
- Simple, clear language
- Under 200 words
- Use analogies when helpful
- Avoid oversimplification
- Acknowledge uncertainty when applicable

**Anti-Hallucination Measure**: "If you are uncertain about any aspect, clearly state 'I'm not certain about this, but...' rather than guessing"

#### 2. Generate MCQs

**Role**: Expert exam question designer  
**Goal**: Create fair, educational multiple-choice questions

**Key Constraints**:
- 3-5 questions with 4 options each
- Only one correct answer per question
- Plausible distractors
- Mix of difficulty levels
- Test understanding, not memorization

**Structured Output Format**:
```
Question 1: [text]
A) [option]
B) [option]
C) [option]
D) [option]
Correct Answer: [letter]
Explanation: [why it's correct]
```

**Anti-Hallucination Measure**: "If the topic is too vague or you lack sufficient information to create quality questions, state this limitation clearly"

#### 3. Summarize Text

**Role**: Professional summarization expert  
**Goal**: Extract key information concisely

**Key Constraints**:
- 30-40% of original length
- Preserve main ideas and key details
- Neutral language
- Don't add external information
- Maintain original meaning

**Anti-Hallucination Measure**: "Do not add information that isn't in the original text. If you cannot provide a reliable summary due to insufficient information, state this clearly"

#### 4. Improve Writing

**Role**: Professional writing coach and editor  
**Goal**: Enhance quality while preserving author's voice

**Key Constraints**:
- Fix grammar, spelling, punctuation
- Improve clarity and flow
- Remove redundancy
- Maintain original tone and intent
- Similar length to original

**Anti-Hallucination Measure**: "If the original text is already well-written, make minimal changes and note this. If parts are unclear, improve what you can and note the ambiguities"

### Why These Constraints?

1. **Length Limits**: Prevent overly verbose or insufficient responses
2. **Format Specifications**: Ensure consistent, parseable outputs (especially for MCQs)
3. **Uncertainty Acknowledgment**: Reduces confident but incorrect responses
4. **Role Definition**: Improves response quality by setting expert context
5. **Explicit Rules**: Minimizes ambiguity in task interpretation

### Preventing Hallucination

Each prompt template includes specific anti-hallucination measures:

- Explicit instruction to acknowledge uncertainty
- Constraints against adding external information
- Requirements to work only with provided input
- Instructions to state limitations clearly

These guardrails significantly reduce the likelihood of the AI generating plausible-sounding but incorrect information.

## 🔒 Security Considerations

- API keys stored in environment variables
- `.env` file excluded from version control
- Input validation on both client and server
- Request length limits (5000 characters)
- CORS enabled for controlled access
- Error messages don't expose sensitive information

## 📡 API Endpoints

### POST `/api/ai/generate`

Generate AI response based on user input and mode.

**Request Body**:
```json
{
  "prompt": "Explain JavaScript closures",
  "mode": "explain"
}
```

**Valid Modes**: `explain`, `mcq`, `summarize`, `improve`

**Success Response** (200):
```json
{
  "success": true,
  "response": "AI-generated content here...",
  "mode": "explain",
  "timestamp": "2026-01-03T10:30:00.000Z"
}
```

**Error Response** (400/500):
```json
{
  "error": "Error message here"
}
```

### GET `/health`

Server health check endpoint.

**Response**:
```json
{
  "status": "Server is running",
  "timestamp": "2026-01-03T10:30:00.000Z"
}
```

## 🧪 Testing the Application

1. Start both backend and frontend servers
2. Open `http://localhost:5173` in your browser
3. Select a task mode from the dropdown
4. Enter your input text
5. Click "Generate Response"
6. View the AI-generated response

### Example Test Cases

**Explain Mode**:
- Input: "What is recursion in programming?"
- Expected: Clear, beginner-friendly explanation

**MCQ Mode**:
- Input: "Photosynthesis"
- Expected: 3-5 formatted multiple-choice questions

**Summarize Mode**:
- Input: [Long article text]
- Expected: Concise summary with key points

**Improve Mode**:
- Input: "Me and him went to store yesterday we buy some thing"
- Expected: Corrected grammar and improved clarity

## 🚧 Troubleshooting

### Backend won't start
- Check if `.env` file exists in `server` directory
- Verify `AI_API_KEY` is set correctly
- Ensure port 5000 is not in use

### Frontend can't connect to backend
- Verify backend is running on port 5000
- Check CORS configuration in `server.js`
- Ensure API URL in `App.jsx` matches backend port

### AI responses are slow
- Gemini API response time varies (typically 2-10 seconds)
- Check your internet connection
- Verify you haven't exceeded API quota

### API Key errors
- Ensure API key is valid and active
- Check if you've exceeded free tier limits
- Verify API key has proper permissions

## 📄 License

This project is created for educational purposes as part of a MERN Stack internship assignment.

## 👨‍💻 Author

Mohammed Abdul Kareem  
MERN Stack Front End Developer Intern

## 🙏 Acknowledgments

- Google Gemini API for AI capabilities
- React and Vite communities
- Tailwind CSS team

---

**Note**: This is an educational project demonstrating AI integration with MERN stack. For production use, implement additional security measures, rate limiting, and comprehensive error handling.
