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
  }

  /**
   * Analyze the last 5 messages for urgency
   */
  async checkUrgency(messages) {
    const urgentKeywords = ['error', 'urgent', 'fail', 'stop', 'help', 'critical'];
    const text = messages.map(m => m.text.toLowerCase()).join(' ');
    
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
