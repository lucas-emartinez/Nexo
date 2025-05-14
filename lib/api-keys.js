// API Key Manager for LLM providers
const crypto = require('crypto');

class APIKeyManager {
  constructor() {
    // In-memory storage (for development only)
    // In production, this should use a secure database
    this.apiKeys = {};
    
    // Encryption key - in production would be stored securely, not in code
    this.encryptionKey = process.env.ENCRYPTION_KEY || 'nexo-default-encryption-key';
  }

  /**
   * Save an API key for a provider
   * @param {string} provider - The provider name (e.g., 'openai', 'gemini', 'anthropic')
   * @param {string} apiKey - The API key to store
   * @param {string} userId - Optional user identifier for multi-user systems
   * @returns {boolean} - Success status
   */
  saveAPIKey(provider, apiKey, userId = 'default') {
    try {
      const encryptedKey = this.encrypt(apiKey);
      
      if (!this.apiKeys[userId]) {
        this.apiKeys[userId] = {};
      }
      
      this.apiKeys[userId][provider] = {
        encryptedKey,
        timestamp: Date.now()
      };
      
      return true;
    } catch (error) {
      console.error(`Error saving API key for ${provider}:`, error);
      return false;
    }
  }

  /**
   * Get an API key for a provider
   * @param {string} provider - The provider name
   * @param {string} userId - Optional user identifier
   * @returns {string|null} - The API key if found, null otherwise
   */
  getAPIKey(provider, userId = 'default') {
    try {
      if (!this.apiKeys[userId] || !this.apiKeys[userId][provider]) {
        return null;
      }
      
      const { encryptedKey } = this.apiKeys[userId][provider];
      return this.decrypt(encryptedKey);
    } catch (error) {
      console.error(`Error retrieving API key for ${provider}:`, error);
      return null;
    }
  }

  /**
   * Remove an API key
   * @param {string} provider - The provider name
   * @param {string} userId - Optional user identifier
   * @returns {boolean} - Success status
   */
  removeAPIKey(provider, userId = 'default') {
    try {
      if (!this.apiKeys[userId] || !this.apiKeys[userId][provider]) {
        return false;
      }
      
      delete this.apiKeys[userId][provider];
      return true;
    } catch (error) {
      console.error(`Error removing API key for ${provider}:`, error);
      return false;
    }
  }

  /**
   * List all providers with saved API keys
   * @param {string} userId - Optional user identifier
   * @returns {Array<string>} - List of provider names
   */
  listProviders(userId = 'default') {
    if (!this.apiKeys[userId]) {
      return [];
    }
    
    return Object.keys(this.apiKeys[userId]);
  }

  /**
   * Encrypt a string
   * @param {string} text - The text to encrypt
   * @returns {string} - The encrypted text
   * @private
   */
  encrypt(text) {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(
      'aes-256-cbc',
      Buffer.from(this.encryptionKey.padEnd(32).slice(0, 32)),
      iv
    );
    
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    return `${iv.toString('hex')}:${encrypted}`;
  }

  /**
   * Decrypt a string
   * @param {string} encryptedText - The text to decrypt
   * @returns {string} - The decrypted text
   * @private
   */
  decrypt(encryptedText) {
    const [ivHex, encrypted] = encryptedText.split(':');
    const iv = Buffer.from(ivHex, 'hex');
    const decipher = crypto.createDecipheriv(
      'aes-256-cbc',
      Buffer.from(this.encryptionKey.padEnd(32).slice(0, 32)),
      iv
    );
    
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  }
}

// Create a singleton instance
const apiKeyManager = new APIKeyManager();

module.exports = apiKeyManager; 