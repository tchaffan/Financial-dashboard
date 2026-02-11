/**
 * API Key Management
 * 
 * Secure storage and management of API keys and credentials
 */

export interface ApiKey {
  id: string;
  name: string;
  provider: 'coingecko' | 'coinmarketcap' | 'whale-alert' | 'custom';
  key: string;
  encrypted: boolean;
  createdAt: number;
  lastUsed?: number;
  isActive: boolean;
  permissions: string[];
  rateLimit?: {
    requests: number;
    period: number; // in milliseconds
  };
}

export interface ApiKeyUsage {
  keyId: string;
  timestamp: number;
  endpoint: string;
  success: boolean;
  responseTime?: number;
}

class ApiKeyManager {
  private keys: Map<string, ApiKey> = new Map();
  private usage: ApiKeyUsage[] = [];
  private encryptionKey: string | null = null;

  constructor() {
    this.loadFromStorage();
  }

  // Initialize encryption (in production, use a proper encryption library)
  private async initEncryption() {
    if (!this.encryptionKey) {
      // In a real implementation, this would use a secure key derivation function
      // For now, we'll use a simple approach
      this.encryptionKey = 'trading-platform-encryption-key';
    }
  }

  // Encrypt a value
  private async encrypt(value: string): Promise<string> {
    await this.initEncryption();
    
    // Simple XOR encryption for demonstration
    // In production, use AES-256-GCM or similar
    const key = this.encryptionKey!;
    let encrypted = '';
    for (let i = 0; i < value.length; i++) {
      encrypted += String.fromCharCode(
        value.charCodeAt(i) ^ key.charCodeAt(i % key.length)
      );
    }
    return btoa(encrypted);
  }

  // Decrypt a value
  private async decrypt(encrypted: string): Promise<string> {
    await this.initEncryption();
    
    const key = this.encryptionKey!;
    const decoded = atob(encrypted);
    let decrypted = '';
    for (let i = 0; i < decoded.length; i++) {
      decrypted += String.fromCharCode(
        decoded.charCodeAt(i) ^ key.charCodeAt(i % key.length)
      );
    }
    return decrypted;
  }

  // Add a new API key
  async addKey(keyData: Omit<ApiKey, 'id' | 'encrypted' | 'createdAt'>): Promise<string> {
    const id = `key-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const encryptedKey = await this.encrypt(keyData.key);
    
    const apiKey: ApiKey = {
      id,
      name: keyData.name,
      provider: keyData.provider,
      key: encryptedKey,
      encrypted: true,
      createdAt: Date.now(),
      isActive: keyData.isActive,
      permissions: keyData.permissions,
      rateLimit: keyData.rateLimit,
    };

    this.keys.set(id, apiKey);
    this.saveToStorage();
    
    return id;
  }

  // Get an API key (decrypted)
  async getKey(id: string): Promise<string | null> {
    const apiKey = this.keys.get(id);
    if (!apiKey || !apiKey.isActive) {
      return null;
    }

    try {
      const decryptedKey = await this.decrypt(apiKey.key);
      
      // Update last used
      apiKey.lastUsed = Date.now();
      this.saveToStorage();
      
      return decryptedKey;
    } catch (error) {
      console.error('Failed to decrypt API key', error);
      return null;
    }
  }

  // Get API key metadata (without the actual key)
  getKeyMetadata(id: string): ApiKey | null {
    const apiKey = this.keys.get(id);
    if (!apiKey) {
      return null;
    }

    // Return metadata without the actual key
    return {
      ...apiKey,
      key: '***',
    };
  }

  // Get all API keys (metadata only)
  getAllKeys(): ApiKey[] {
    return Array.from(this.keys.values()).map(key => ({
      ...key,
      key: '***',
    }));
  }

  // Get keys by provider
  getKeysByProvider(provider: ApiKey['provider']): ApiKey[] {
    return this.getAllKeys().filter(key => key.provider === provider);
  }

  // Get active keys
  getActiveKeys(): ApiKey[] {
    return this.getAllKeys().filter(key => key.isActive);
  }

  // Update an API key
  async updateKey(id: string, updates: Partial<Omit<ApiKey, 'id' | 'createdAt'>>): Promise<boolean> {
    const apiKey = this.keys.get(id);
    if (!apiKey) {
      return false;
    }

    if (updates.key) {
      updates.key = await this.encrypt(updates.key);
    }

    Object.assign(apiKey, updates);
    this.saveToStorage();
    
    return true;
  }

  // Delete an API key
  deleteKey(id: string): boolean {
    const deleted = this.keys.delete(id);
    if (deleted) {
      this.saveToStorage();
    }
    return deleted;
  }

  // Activate an API key
  activateKey(id: string): boolean {
    const apiKey = this.keys.get(id);
    if (!apiKey) {
      return false;
    }

    apiKey.isActive = true;
    this.saveToStorage();
    
    return true;
  }

  // Deactivate an API key
  deactivateKey(id: string): boolean {
    const apiKey = this.keys.get(id);
    if (!apiKey) {
      return false;
    }

    apiKey.isActive = false;
    this.saveToStorage();
    
    return true;
  }

  // Check rate limit
  checkRateLimit(id: string): boolean {
    const apiKey = this.keys.get(id);
    if (!apiKey || !apiKey.rateLimit) {
      return true;
    }

    const now = Date.now();
    const periodStart = now - apiKey.rateLimit.period;
    
    const recentUsage = this.usage.filter(
      u => u.keyId === id && u.timestamp > periodStart
    );

    return recentUsage.length < apiKey.rateLimit.requests;
  }

  // Record API key usage
  recordUsage(usage: Omit<ApiKeyUsage, 'timestamp'>) {
    this.usage.push({
      ...usage,
      timestamp: Date.now(),
    });

    // Clean up old usage records (keep last 1000)
    if (this.usage.length > 1000) {
      this.usage = this.usage.slice(-1000);
    }
  }

  // Get usage statistics
  getUsageStats(id: string, period: number = 24 * 60 * 60 * 1000): {
    total: number;
    successful: number;
    failed: number;
    avgResponseTime: number;
  } {
    const now = Date.now();
    const periodStart = now - period;
    
    const relevantUsage = this.usage.filter(
      u => u.keyId === id && u.timestamp > periodStart
    );

    const successful = relevantUsage.filter(u => u.success).length;
    const failed = relevantUsage.filter(u => !u.success).length;
    const responseTimes = relevantUsage
      .filter(u => u.responseTime !== undefined)
      .map(u => u.responseTime!);

    return {
      total: relevantUsage.length,
      successful,
      failed,
      avgResponseTime: responseTimes.length > 0
        ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length
        : 0,
    };
  }

  // Validate API key format
  validateKeyFormat(provider: ApiKey['provider'], key: string): boolean {
    const patterns: Record<ApiKey['provider'], RegExp> = {
      'coingecko': /^[a-zA-Z0-9\-_]{32,}$/,
      'coinmarketcap': /^[a-zA-Z0-9\-_]{32,}$/,
      'whale-alert': /^[a-zA-Z0-9\-_]{32,}$/,
      'custom': /^.{8,}$/,
    };

    return patterns[provider].test(key);
  }

  // Rotate API key
  async rotateKey(id: string, newKey: string): Promise<boolean> {
    const apiKey = this.keys.get(id);
    if (!apiKey) {
      return false;
    }

    if (!this.validateKeyFormat(apiKey.provider, newKey)) {
      return false;
    }

    apiKey.key = await this.encrypt(newKey);
    this.saveToStorage();
    
    return true;
  }

  // Save to localStorage
  private saveToStorage() {
    if (typeof window !== 'undefined') {
      const data = {
        keys: Array.from(this.keys.entries()),
        usage: this.usage,
      };
      localStorage.setItem('api-keys', JSON.stringify(data));
    }
  }

  // Load from localStorage
  private loadFromStorage() {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('api-keys');
      if (stored) {
        try {
          const data = JSON.parse(stored);
          this.keys = new Map(data.keys);
          this.usage = data.usage || [];
        } catch (e) {
          console.error('Failed to load API keys from storage', e);
        }
      }
    }
  }

  // Clear all data
  clearAll() {
    this.keys.clear();
    this.usage = [];
    if (typeof window !== 'undefined') {
      localStorage.removeItem('api-keys');
    }
  }

  // Export keys (for backup)
  exportKeys(): string {
    const data = {
      keys: Array.from(this.keys.entries()),
      exportedAt: Date.now(),
    };
    return JSON.stringify(data, null, 2);
  }

  // Import keys (from backup)
  importKeys(json: string): boolean {
    try {
      const data = JSON.parse(json);
      if (!data.keys || !Array.isArray(data.keys)) {
        return false;
      }

      this.keys = new Map(data.keys);
      this.saveToStorage();
      
      return true;
    } catch (e) {
      console.error('Failed to import API keys', e);
      return false;
    }
  }
}

// Singleton instance
let apiKeyManager: ApiKeyManager | null = null;

export function getApiKeyManager(): ApiKeyManager {
  if (!apiKeyManager) {
    apiKeyManager = new ApiKeyManager();
  }
  return apiKeyManager;
}

// React hook for API key management
export function useApiKeyManager() {
  const manager = getApiKeyManager();
  const [keys, setKeys] = useState<ApiKey[]>([]);

  useEffect(() => {
    setKeys(manager.getAllKeys());
  }, [manager]);

  return {
    keys,
    addKey: manager.addKey.bind(manager),
    getKey: manager.getKey.bind(manager),
    getKeyMetadata: manager.getKeyMetadata.bind(manager),
    updateKey: manager.updateKey.bind(manager),
    deleteKey: manager.deleteKey.bind(manager),
    activateKey: manager.activateKey.bind(manager),
    deactivateKey: manager.deactivateKey.bind(manager),
    rotateKey: manager.rotateKey.bind(manager),
    getUsageStats: manager.getUsageStats.bind(manager),
    clearAll: manager.clearAll.bind(manager),
  };
}

// Import React and useState, useEffect
import React, { useState, useEffect } from 'react';
