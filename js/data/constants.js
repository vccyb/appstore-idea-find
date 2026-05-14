const API = {
  SEARCH_BASE: 'https://itunes.apple.com/search',
  LOOKUP_BASE: 'https://itunes.apple.com/lookup',
  RSS_BASE: 'https://itunes.apple.com/rss',
  REVIEW_RSS: 'https://itunes.apple.com/rss/customerreviews',
  CORS_PROXY: '', // Set to Cloudflare Worker URL when deployed
  TRANSLATE: 'https://api.mymemory.translated.net/get',
};

const CONFIG = {
  REQUEST_INTERVAL_MS: 3500,  // ~17 req/min, safely under 20 limit
  CACHE_TTL_MS: 24 * 60 * 60 * 1000,  // 24 hours
  MAX_SEARCH_RESULTS: 200,
  LOOKUP_BATCH_SIZE: 100,
  RSS_TOP_LIMIT: 200,
  DEFAULT_COUNTRY: 'us',
};

const THRESHOLDS = {
  RATING: {
    STRONG_OPPORTUNITY: 3.0,
    MODERATE_OPPORTUNITY: 3.5,
    COMPETITIVE: 4.0,
    SATURATED: 4.5,
  },
  STALENESS_DAYS: {
    FRESH: 30,
    MODERATE: 180,
    STALE: 365,
    VERY_STALE: 730,
  },
  SCORE: {
    HIGH: 70,
    MEDIUM: 40,
  },
};

const OPPORTUNITY_LABELS = {
  high: { text: '高机会', color: '#5db872', bg: '#eef6f0' },
  medium: { text: '中等机会', color: '#e8a55a', bg: '#fdf5ec' },
  low: { text: '竞争激烈', color: '#c64545', bg: '#faf0f0' },
  unknown: { text: '未扫描', color: '#8e8b82', bg: '#f5f0e8' },
};
