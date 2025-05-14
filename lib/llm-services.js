// LLM Services Integration
const axios = require('axios');
const apiKeyManager = require('./api-keys');

/**
 * Base class for LLM service integrations
 */
class LLMService {
  constructor(provider) {
    this.provider = provider;
  }

  /**
   * Get the API key for this provider
   * @param {string} userId - Optional user identifier
   * @returns {string|null} - The API key or null
   */
  getAPIKey(userId = 'default') {
    return apiKeyManager.getAPIKey(this.provider, userId);
  }

  /**
   * Set the API key for this provider
   * @param {string} apiKey - The API key
   * @param {string} userId - Optional user identifier
   * @returns {boolean} - Success status
   */
  setAPIKey(apiKey, userId = 'default') {
    return apiKeyManager.saveAPIKey(this.provider, apiKey, userId);
  }

  /**
   * Check if an API key is configured
   * @param {string} userId - Optional user identifier
   * @returns {boolean} - Whether an API key is available
   */
  hasAPIKey(userId = 'default') {
    return this.getAPIKey(userId) !== null;
  }

  /**
   * Execute a prompt with the LLM
   * @param {string} prompt - The text prompt
   * @param {object} options - Additional options
   * @param {string} userId - Optional user identifier
   * @returns {Promise<object>} - The response
   */
  async executePrompt(prompt, options = {}, userId = 'default') {
    throw new Error('Method not implemented');
  }
}

/**
 * Gemini LLM Service
 */
class GeminiService extends LLMService {
  constructor() {
    super('gemini');
    this.apiEndpoint = 'https://generativelanguage.googleapis.com/v1beta/models';
  }

  /**
   * Execute a prompt with Gemini
   * @param {string} prompt - The text prompt
   * @param {object} options - Additional options
   * @param {string} userId - Optional user identifier
   * @returns {Promise<object>} - The response
   */
  async executePrompt(prompt, options = {}, userId = 'default') {
    const apiKey = this.getAPIKey(userId);
    if (!apiKey) {
      throw new Error('Gemini API key not configured');
    }

    // Default model is gemini-2.0-flash
    const model = options.model || 'gemini-2.0-flash';
    const temperature = options.temperature || 0.7;
    const maxTokens = options.maxTokens || 2048;

    try {
      const response = await axios.post(
        `${this.apiEndpoint}/${model}:generateContent?key=${apiKey}`,
        {
          contents: [
            {
              parts: [
                {
                  text: prompt
                }
              ]
            }
          ],
          generationConfig: {
            temperature,
            maxOutputTokens: maxTokens,
            topP: options.topP || 0.95,
            topK: options.topK || 40
          }
        }
      );

      // Extract the generated text from response
      if (response.data && 
          response.data.candidates && 
          response.data.candidates[0] && 
          response.data.candidates[0].content && 
          response.data.candidates[0].content.parts) {
        return {
          text: response.data.candidates[0].content.parts[0].text,
          raw: response.data
        };
      }

      throw new Error('Unexpected response format from Gemini API');
    } catch (error) {
      console.error('Error calling Gemini API:', error);
      if (error.response) {
        console.error('Response data:', error.response.data);
        console.error('Response status:', error.response.status);
      }
      throw error;
    }
  }
}

/**
 * OpenAI LLM Service
 */
class OpenAIService extends LLMService {
  constructor() {
    super('openai');
    this.apiEndpoint = 'https://api.openai.com/v1/chat/completions';
  }

  /**
   * Execute a prompt with OpenAI
   * @param {string} prompt - The text prompt
   * @param {object} options - Additional options
   * @param {string} userId - Optional user identifier
   * @returns {Promise<object>} - The response
   */
  async executePrompt(prompt, options = {}, userId = 'default') {
    const apiKey = this.getAPIKey(userId);
    if (!apiKey) {
      throw new Error('OpenAI API key not configured');
    }

    // Default model is gpt-3.5-turbo
    const model = options.model || 'gpt-3.5-turbo';
    const temperature = options.temperature || 0.7;
    const maxTokens = options.maxTokens || 2048;

    try {
      const response = await axios.post(
        this.apiEndpoint,
        {
          model,
          messages: [
            {
              role: "user",
              content: prompt
            }
          ],
          temperature,
          max_tokens: maxTokens
        },
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data && 
          response.data.choices && 
          response.data.choices[0] && 
          response.data.choices[0].message) {
        return {
          text: response.data.choices[0].message.content,
          raw: response.data
        };
      }

      throw new Error('Unexpected response format from OpenAI API');
    } catch (error) {
      console.error('Error calling OpenAI API:', error);
      if (error.response) {
        console.error('Response data:', error.response.data);
        console.error('Response status:', error.response.status);
      }
      throw error;
    }
  }
}

/**
 * Factory to get LLM service by provider
 */
class LLMServiceFactory {
  constructor() {
    this.services = {
      gemini: new GeminiService(),
      openai: new OpenAIService()
    };
  }

  /**
   * Get a service by provider name
   * @param {string} provider - The provider name
   * @returns {LLMService} - The LLM service instance
   */
  getService(provider) {
    if (!this.services[provider]) {
      throw new Error(`Unsupported LLM provider: ${provider}`);
    }
    return this.services[provider];
  }

  /**
   * Get list of available providers
   * @returns {Array<string>} - List of provider names
   */
  getAvailableProviders() {
    return Object.keys(this.services);
  }
}

// Create a singleton instance
const llmServiceFactory = new LLMServiceFactory();

module.exports = {
  llmServiceFactory,
  LLMService,
  GeminiService,
  OpenAIService
}; 