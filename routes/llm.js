const express = require('express');
const router = express.Router();
const { llmServiceFactory } = require('../lib/llm-services');
const apiKeyManager = require('../lib/api-keys');

// Get available LLM providers
router.get('/providers', (req, res) => {
  res.json({
    success: true,
    providers: llmServiceFactory.getAvailableProviders()
  });
});

// Get configured providers (ones with API keys)
router.get('/configured-providers', (req, res) => {
  // Get user ID from request or use default
  const userId = req.query.userId || 'default';
  
  const providers = llmServiceFactory.getAvailableProviders();
  const configuredProviders = providers.filter(provider => {
    const service = llmServiceFactory.getService(provider);
    return service.hasAPIKey(userId);
  });
  
  res.json({
    success: true,
    providers: configuredProviders
  });
});

// Set API key for a provider
router.post('/api-key', (req, res) => {
  const { provider, apiKey, userId = 'default' } = req.body;
  
  if (!provider || !apiKey) {
    return res.status(400).json({
      success: false,
      error: 'Provider and API key are required'
    });
  }
  
  try {
    // Check if provider is supported
    const service = llmServiceFactory.getService(provider);
    
    // Set the API key
    const result = service.setAPIKey(apiKey, userId);
    
    res.json({
      success: result,
      message: result ? 'API key saved successfully' : 'Failed to save API key'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Delete API key for a provider
router.delete('/api-key/:provider', (req, res) => {
  const { provider } = req.params;
  const userId = req.query.userId || 'default';
  
  try {
    const result = apiKeyManager.removeAPIKey(provider, userId);
    
    res.json({
      success: result,
      message: result ? `API key for ${provider} removed successfully` : `No API key found for ${provider}`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Execute a prompt with a specified LLM provider
router.post('/execute', async (req, res) => {
  const { provider, prompt, options = {}, userId = 'default' } = req.body;
  
  if (!provider || !prompt) {
    return res.status(400).json({
      success: false,
      error: 'Provider and prompt are required'
    });
  }
  
  try {
    // Get the service for the specified provider
    const service = llmServiceFactory.getService(provider);
    
    // Check if API key is configured
    if (!service.hasAPIKey(userId)) {
      return res.status(400).json({
        success: false,
        error: `API key for ${provider} is not configured`
      });
    }
    
    // Execute the prompt
    const result = await service.executePrompt(prompt, options, userId);
    
    res.json({
      success: true,
      result: {
        text: result.text,
        provider
      }
    });
  } catch (error) {
    console.error('Error executing prompt:', error);
    
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router; 