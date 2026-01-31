/**
 * OpenClaw Heartbeat Optimizer
 * Goal: Reduce token costs by dynamically adjusting heartbeat frequency and model usage.
 */

import fs from 'fs';
import path from 'path';

class HeartbeatOptimizer {
  constructor(configPath) {
    this.configPath = configPath;
    this.defaultInterval = 1800000; // 30 minutes
    this.urgentInterval = 300000;   // 5 minutes
    this.cheapModel = "google/gemini-2.5-flash-lite";
    this.smartModel = "google/gemini-3-flash-preview";
    
    // New: Caching layer to avoid repeated processing of same messages
    this.cacheFile = path.join(process.cwd(), '.msg_cache.json');
    this.processedIds = this.loadCache();
  }

  loadCache() {
    if (fs.existsSync(this.cacheFile)) {
      return JSON.parse(fs.readFileSync(this.cacheFile, 'utf8'));
    }
    return [];
  }

  saveCache() {
    fs.writeFileSync(this.cacheFile, JSON.stringify(this.processedIds.slice(-100)));
  }

  /**
   * Analyze only NEW messages for urgency
   */
  async checkUrgency(messages) {
    const newMessages = messages.filter(m => !this.processedIds.includes(m.id));
    
    if (newMessages.length === 0) return false;

    const urgentKeywords = ['error', 'urgent', 'fail', 'stop', 'help', 'critical'];
    const text = newMessages.map(m => m.text.toLowerCase()).join(' ');
    
    // Add to cache
    newMessages.forEach(m => this.processedIds.push(m.id));
    this.saveCache();

    const isUrgent = urgentKeywords.some(word => text.includes(word));
    return isUrgent;
  }

  /**
   * Update OpenClaw config via patch
   */
  optimizeConfig(isUrgent) {
    const newConfig = {
      heartbeat: {
        intervalMs: isUrgent ? this.urgentInterval : this.defaultInterval,
        model: isUrgent ? this.smartModel : this.cheapModel
      }
    };

    console.log(`[Optimizer] ${isUrgent ? 'URGENT' : 'NORMAL'} mode activated.`);
    return newConfig;
  }
}

export default HeartbeatOptimizer;
