const NodeCache = require('node-cache');
const logger = require('../config/logger');

/**
 * MessageStore Service
 * Provides in-memory caching for sent/received messages and Baileys retry counter tokens.
 * Solves the WhatsApp "Waiting for this message. This may take a while" E2EE decryption issue.
 */
class MessageStore {
  constructor() {
    // Retry counter cache for Baileys internal retry tracking (TTL 1 hour)
    this.msgRetryCounterCache = new NodeCache({
      stdTTL: 3600,
      checkperiod: 600,
      useClones: false,
    });

    // Message payload cache for re-encryption requests (TTL 24 hours)
    this.messageCache = new NodeCache({
      stdTTL: 86400,
      checkperiod: 3600,
      useClones: false,
    });

    logger.info('MessageStore initialized with NodeCache (TTL: 24h for messages, 1h for retry counter)');
  }

  /**
   * Normalize key to string ID
   * @private
   */
  _formatKey(key) {
    if (!key) return null;
    if (typeof key === 'string') return key;
    return key.id || null;
  }

  /**
   * Save message payload to store
   * @param {Object|string} key - WAMessageKey or message ID string
   * @param {Object} messageContent - WAMessageContent or WebMessageInfo
   * @returns {boolean}
   */
  saveMessage(key, messageContent) {
    try {
      const messageId = this._formatKey(key);
      if (!messageId || !messageContent) return false;

      // Extract raw message proto content if a full WebMessageInfo is passed
      const content = messageContent.message || messageContent;

      // Store by message ID
      this.messageCache.set(messageId, content);

      // Also index by composite key if remoteJid exists for robust lookup
      if (typeof key === 'object' && key.remoteJid && key.remoteJid !== messageId) {
        this.messageCache.set(`${key.remoteJid}:${messageId}`, content);
      }

      return true;
    } catch (error) {
      logger.warn('Failed to save message in store', { error: error.message });
      return false;
    }
  }

  /**
   * Get message payload for Baileys getMessage callback
   * @param {Object|string} key - WAMessageKey
   * @returns {Promise<Object|undefined>}
   */
  async getMessage(key) {
    try {
      if (!key) return undefined;
      const messageId = this._formatKey(key);
      if (!messageId) return undefined;

      // Lookup by message ID
      let msg = this.messageCache.get(messageId);

      // Fallback lookup by composite key
      if (!msg && typeof key === 'object' && key.remoteJid) {
        msg = this.messageCache.get(`${key.remoteJid}:${messageId}`);
      }

      if (msg) {
        logger.debug('Message found in messageStore for retry re-encryption', { messageId });
        return msg.message || msg;
      }

      logger.debug('Message not found in messageStore for retry', { messageId });
      return undefined;
    } catch (error) {
      logger.error('Error retrieving message from messageStore', { error: error.message });
      return undefined;
    }
  }

  /**
   * Get current cache stats for observability
   */
  getStats() {
    return {
      messages: {
        keysCount: this.messageCache.keys().length,
        stats: this.messageCache.getStats(),
      },
      retries: {
        keysCount: this.msgRetryCounterCache.keys().length,
        stats: this.msgRetryCounterCache.getStats(),
      },
    };
  }

  /**
   * Clear all cached data
   */
  clear() {
    this.messageCache.flushAll();
    this.msgRetryCounterCache.flushAll();
    logger.info('MessageStore cache flushed');
  }
}

module.exports = new MessageStore();
