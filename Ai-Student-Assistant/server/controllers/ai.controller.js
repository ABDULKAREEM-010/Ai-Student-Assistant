const aiService = require('../services/ai.service');

/**
 * Controller for handling AI generation requests
 */
const aiController = {
  /**
   * Generate AI response based on user input and selected mode
   * @route POST /api/ai/generate
   */
  generateResponse: async (req, res, next) => {
    try {
      const { prompt, mode } = req.body;

      // Validate request data
      if (!prompt || typeof prompt !== 'string') {
        return res.status(400).json({
          error: 'Invalid request: prompt is required and must be a string'
        });
      }

      if (!mode || typeof mode !== 'string') {
        return res.status(400).json({
          error: 'Invalid request: mode is required and must be a string'
        });
      }

      // Validate mode is one of the supported modes
      const validModes = ['explain', 'mcq', 'summarize', 'improve'];
      if (!validModes.includes(mode)) {
        return res.status(400).json({
          error: `Invalid mode. Supported modes are: ${validModes.join(', ')}`
        });
      }

      // Validate prompt length
      if (prompt.trim().length === 0) {
        return res.status(400).json({
          error: 'Prompt cannot be empty'
        });
      }

      if (prompt.length > 5000) {
        return res.status(400).json({
          error: 'Prompt is too long. Maximum length is 5000 characters'
        });
      }

      // Call AI service to generate response
      const response = await aiService.generateAIResponse(prompt.trim(), mode);

      // Return successful response
      res.json({
        success: true,
        response,
        mode,
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('Error in generateResponse controller:', error);
      
      // Handle specific error types
      if (error.message.includes('API key')) {
        return res.status(500).json({
          error: 'Server configuration error. Please contact support.'
        });
      }

      if (error.message.includes('rate limit')) {
        return res.status(429).json({
          error: 'Rate limit exceeded. Please try again later.'
        });
      }

      // Generic error response
      res.status(500).json({
        error: 'Failed to generate AI response. Please try again.'
      });
    }
  }
};

module.exports = aiController;
