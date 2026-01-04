const axios = require('axios');

const AI_API_KEY = process.env.AI_API_KEY;
const AI_API_KEY_FALLBACK = process.env.AI_API_KEY_FALLBACK;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent';

// Track which API key to use
let currentApiKey = AI_API_KEY;
let usingFallback = false;

/**
 * Prompt templates with structured formatting and guardrails
 * Each template includes:
 * - Role definition for the AI
 * - Clear context and instructions
 * - Output formatting rules
 * - Constraints to reduce hallucination
 */
const promptTemplates = {
  explain: (userInput) => `You are an expert educator. Provide a comprehensive, structured explanation of the following topic.

Topic: ${userInput}

Your response MUST follow this exact structure:

📚 DEFINITION
[Provide a clear, concise definition in 2-3 sentences]

🔑 KEY CONCEPTS
[List and explain 3-5 core concepts or components, each with 2-3 sentences]

💡 EXAMPLES
[Provide 2-3 practical, real-world examples]

🎯 APPLICATIONS
[Explain where and how this is used in practice]

✨ KEY TAKEAWAYS
[Summarize the most important points in 2-3 bullet points]

Make it detailed (400-500 words), educational, and easy to understand. Use clear headings and formatting.`,

  mcq: (userInput) => `You are an expert test creator. Create 8 multiple-choice questions about: ${userInput}

CRITICAL INSTRUCTION: Generate ALL 8 complete questions. Do not stop early.

Use this EXACT format for EACH question:

════════════════════════════════════════
QUESTION 1:
[Clear, specific question here]

A) [First option]
B) [Second option]  
C) [Third option]
D) [Fourth option]

CORRECT ANSWER: [A, B, C, or D]
EXPLANATION: [2-3 sentences explaining why this answer is correct]
════════════════════════════════════════

QUESTION 2:
[Clear, specific question here]

A) [First option]
B) [Second option]
C) [Third option]
D) [Fourth option]

CORRECT ANSWER: [A, B, C, or D]
EXPLANATION: [2-3 sentences explaining why this answer is correct]
════════════════════════════════════════

Continue with QUESTION 3, 4, 5, 6, 7, and 8 following the same exact format.

Requirements:
- Generate ALL 8 questions completely - this is mandatory
- Mix difficulty: 3 easy, 3 medium, 2 hard
- Test understanding, not memorization
- Make all options plausible
- Cover different aspects of ${userInput}
- Each question must have 4 options and an explanation`,

  summarize: (userInput) => `You are an expert at condensing information. Create a comprehensive summary of the following text.

Text to summarize:
${userInput}

Provide your summary in this EXACT structure:

🎯 MAIN IDEA
[1-2 sentences capturing the core message]

📌 KEY POINTS
• [Point 1 - most important]
• [Point 2]
• [Point 3]
• [Point 4 - if applicable]
• [Point 5 - if applicable]

💭 SUPPORTING DETAILS
[2-3 sentences with important context or details]

🔚 CONCLUSION
[1-2 sentences summarizing the outcome or significance]

Keep it concise but comprehensive (200-300 words). Focus on the most important information.`,

  improve: (userInput) => `You are a professional writing editor. Improve the following text for clarity, grammar, and style.

Original text:
${userInput}

Provide your response in this EXACT format:

✨ IMPROVED VERSION
[The complete rewritten text with all improvements applied]

📝 KEY IMPROVEMENTS MADE
1. Grammar & Mechanics: [Specific fixes made]
2. Clarity & Flow: [How you improved readability]
3. Style & Tone: [Adjustments to professional tone]
4. Structure: [Organization improvements]

💡 WRITING TIPS
[2-3 specific suggestions for future writing]

Make substantial improvements while preserving the original meaning and intent.`
};

/**
 * Build a structured prompt based on the selected mode
 * @param {string} userInput - The user's input text
 * @param {string} mode - The selected task mode
 * @returns {string} - The structured prompt
 */
function buildPrompt(userInput, mode) {
  const templateFunction = promptTemplates[mode];
  
  if (!templateFunction) {
    throw new Error(`Invalid mode: ${mode}`);
  }

  return templateFunction(userInput);
}

/**
 * Call Google Gemini API to generate a response
 * @param {string} prompt - The structured prompt
 * @param {string} mode - The task mode (for token adjustment)
 * @returns {Promise<string>} - The AI-generated response
 */
async function callGeminiAPI(prompt, mode = 'explain') {
  if (!AI_API_KEY) {
    throw new Error('AI_API_KEY is not configured. Please set it in your .env file.');
  }

  // Adjust token limits based on mode
  const tokenLimits = {
    explain: 2048,
    mcq: 4096,      // MCQs need more tokens for multiple questions
    summarize: 1536,
    improve: 2048
  };

  // Determine which API key to use
  const apiKeyToUse = usingFallback && AI_API_KEY_FALLBACK ? AI_API_KEY_FALLBACK : AI_API_KEY;
  
  console.log(`Using ${usingFallback ? 'FALLBACK' : 'PRIMARY'} API key`);

  try {
    const response = await axios.post(
      `${GEMINI_API_URL}?key=${apiKeyToUse}`,
      {
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: tokenLimits[mode] || 2048,
        },
        safetySettings: [
          {
            category: "HARM_CATEGORY_HARASSMENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_HATE_SPEECH",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_DANGEROUS_CONTENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          }
        ]
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 30000 // 30 second timeout
      }
    );

    // Extract the text from the response
    if (response.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
      return response.data.candidates[0].content.parts[0].text;
    } else {
      throw new Error('Unexpected API response format');
    }

  } catch (error) {
    console.error('Gemini API Error:', error.response?.data || error.message);
    
    // Handle rate limit with fallback
    if (error.response?.status === 429) {
      // If we haven't tried fallback yet and fallback key exists
      if (!usingFallback && AI_API_KEY_FALLBACK) {
        console.log('⚠️ Rate limit hit on primary key. Switching to fallback key...');
        usingFallback = true;
        
        // Retry with fallback key
        try {
          const retryResponse = await axios.post(
            `${GEMINI_API_URL}?key=${AI_API_KEY_FALLBACK}`,
            {
              contents: [{
                parts: [{
                  text: prompt
                }]
              }],
              generationConfig: {
                temperature: 0.7,
                topK: 40,
                topP: 0.95,
                maxOutputTokens: tokenLimits[mode] || 2048,
              },
              safetySettings: [
                {
                  category: "HARM_CATEGORY_HARASSMENT",
                  threshold: "BLOCK_MEDIUM_AND_ABOVE"
                },
                {
                  category: "HARM_CATEGORY_HATE_SPEECH",
                  threshold: "BLOCK_MEDIUM_AND_ABOVE"
                },
                {
                  category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
                  threshold: "BLOCK_MEDIUM_AND_ABOVE"
                },
                {
                  category: "HARM_CATEGORY_DANGEROUS_CONTENT",
                  threshold: "BLOCK_MEDIUM_AND_ABOVE"
                }
              ]
            },
            {
              headers: {
                'Content-Type': 'application/json',
              },
              timeout: 30000
            }
          );
          
          console.log('✅ Fallback API key succeeded!');
          
          if (retryResponse.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
            return retryResponse.data.candidates[0].content.parts[0].text;
          }
        } catch (fallbackError) {
          console.error('❌ Fallback API key also failed:', fallbackError.response?.data || fallbackError.message);
          // Reset to primary for next request
          usingFallback = false;
        }
      }
      
      throw new Error('API rate limit exceeded on all keys. Please try again later.');
    }
    
    if (error.response?.status === 403) {
      throw new Error('API key is invalid or has insufficient permissions.');
    }
    
    if (error.code === 'ECONNABORTED') {
      throw new Error('Request timeout. The AI service took too long to respond.');
    }

    throw new Error(`AI service error: ${error.message}`);
  }
}

/**
 * Main function to generate AI response
 * @param {string} userInput - User's input text
 * @param {string} mode - Selected task mode
 * @returns {Promise<string>} - AI-generated response
 */
async function generateAIResponse(userInput, mode) {
  try {
    // Build the structured prompt
    const structuredPrompt = buildPrompt(userInput, mode);
    
    // Log the prompt for debugging (remove in production)
    console.log(`\n=== AI Request ===`);
    console.log(`Mode: ${mode}`);
    console.log(`User Input Length: ${userInput.length} characters`);
    
    // Call the AI API with mode parameter
    const response = await callGeminiAPI(structuredPrompt, mode);
    
    console.log(`Response Length: ${response.length} characters`);
    console.log(`=================\n`);
    
    return response;

  } catch (error) {
    console.error('Error in generateAIResponse:', error);
    throw error;
  }
}

module.exports = {
  generateAIResponse,
  buildPrompt // Export for testing purposes
};
