const { generateChatReply, getAIStatus } = require('../services/aiService');

/**
 * @desc    Chat with LifeLink AI Assistant
 * @route   POST /api/ai/chat
 * @access  Public
 */
const chatWithAI = async (req, res, next) => {
  try {
    const { message, previousInteractionId } = req.body;

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid message.'
      });
    }

    const trimmed = message.trim();
    if (trimmed.length > 1000) {
      return res.status(400).json({
        success: false,
        message: 'Message is too long (maximum 1000 characters).'
      });
    }

    const result = await generateChatReply({
      message: trimmed,
      previousInteractionId: typeof previousInteractionId === 'string' ? previousInteractionId : undefined
    });

    res.status(200).json({
      success: true,
      ...result
    });
  } catch (error) {
    // Provide a clean message if Gemini quota/key error occurs
    if (error?.status === 401 || error?.status === 403) {
      return res.status(502).json({
        success: false,
        message: 'Gemini API key is invalid or unauthorized. Please check GEMINI_API_KEY in server/.env.'
      });
    }
    if (error?.status === 429) {
      return res.status(429).json({
        success: false,
        message: 'Free AI rate limit reached. Please wait a moment and try again.'
      });
    }
    next(error);
  }
};

/**
 * @desc    Get AI integration status
 * @route   GET /api/ai/status
 * @access  Public
 */
const getStatus = (req, res) => {
  res.status(200).json({
    success: true,
    ...getAIStatus()
  });
};

module.exports = {
  chatWithAI,
  getStatus
};
