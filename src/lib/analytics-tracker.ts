import { analyticsAPI } from './api-client';

export type AnalyticsEventType = 'view' | 'click' | 'search_appearance' | 'lead';

export const analyticsTracker = {
  /**
   * Log an analytics event to the backend database
   */
  async logEvent(institutionId: string, eventType: AnalyticsEventType, source: string = 'direct') {
    try {
      await analyticsAPI.logEvent({
        institutionId,
        eventType,
        source,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Failed to log analytics event:', error);
    }
  },

  /**
   * Track multiple search appearances at once
   */
  async logSearchAppearances(institutionIds: string[], query: string) {
    try {
      const timestamp = new Date().toISOString();
      
      // Batch log to backend
      await analyticsAPI.logEvent({
        eventType: 'search_appearance',
        institutionIds,
        query,
        source: 'search',
        timestamp
      });
    } catch (error) {
      console.error('Failed to log search appearances:', error);
    }
  }
};
