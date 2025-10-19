/// <reference path="../types/chrome.d.ts" />

export interface TabInfo {
  url: string;
  title: string;
  content: string;
  source?: string;
}

export interface AnalysisCache {
  result: any;
  timestamp: number;
}

export interface UserSettings {
  enableAutoAnalysis: boolean;
  showNotifications: boolean;
  analysisThreshold: number;
  theme: 'light' | 'dark' | 'system';
  enableHistoryAnalysis: boolean;
  historyAnalysisFrequency: 'daily' | 'weekly' | 'monthly';
  lastHistoryAnalysisDate?: string;
}

const DEFAULT_SETTINGS: UserSettings = {
  enableAutoAnalysis: false,
  showNotifications: true,
  analysisThreshold: 70,
  theme: 'system',
  enableHistoryAnalysis: false,
  historyAnalysisFrequency: 'weekly',
  lastHistoryAnalysisDate: ''
};

/**
 * Checks if the browser extension is available
 */
export function isExtensionAvailable(): boolean {
  // @ts-ignore - Chrome API is defined in chrome.d.ts but TypeScript still complains
  return typeof chrome !== 'undefined' && !!chrome.runtime && !!chrome.tabs;
}

/**
 * Gets the current tab information via the Chrome extension API
 */
export async function getCurrentTabInfo(): Promise<TabInfo> {
  // If running in a Chrome extension context
  if (isExtensionAvailable()) {
    return new Promise((resolve, reject) => {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const activeTab = tabs[0];
        
        if (!activeTab || !activeTab.id) {
          reject(new Error("No active tab found"));
          return;
        }
        
        // Execute content script to extract page content
        chrome.tabs.sendMessage(
          activeTab.id, 
          { action: "getPageContent" },
          (response) => {
            if (chrome.runtime.lastError) {
              reject(new Error(chrome.runtime.lastError.message));
              return;
            }
            
            if (response && response.success) {
              resolve({
                url: activeTab.url || "",
                title: response.title || activeTab.title || "",
                content: response.content || "",
                source: response.source || new URL(activeTab.url || window.location.href).hostname
              });
            } else {
              reject(new Error("Failed to get page content"));
            }
          }
        );
      });
    });
  } 
  
  // Development fallback (when not running as extension)
  return Promise.resolve({
    url: window.location.href,
    title: document.title,
    content: document.body.innerText.slice(0, 5000) || "Sample content for testing",
    source: new URL(window.location.href).hostname
  });
}

/**
 * Shows the fact check overlay in the active tab
 */
export async function showFactCheckOverlay(analysisResult: any): Promise<void> {
  if (isExtensionAvailable()) {
    return new Promise((resolve, reject) => {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const activeTab = tabs[0];
        
        if (!activeTab || !activeTab.id) {
          reject(new Error("No active tab found"));
          return;
        }
        
        chrome.tabs.sendMessage(
          activeTab.id, 
          { action: "showFactCheckOverlay", result: analysisResult },
          (response) => {
            if (chrome.runtime.lastError) {
              reject(new Error(chrome.runtime.lastError.message));
              return;
            }
            
            if (response && response.success) {
              resolve();
            } else {
              reject(new Error("Failed to show overlay"));
            }
          }
        );
      });
    });
  } else {
    console.log('Show fact check overlay (dev):', analysisResult);
    return Promise.resolve();
  }
}

/**
 * Hides the fact check overlay in the active tab
 */
export async function hideFactCheckOverlay(): Promise<void> {
  if (isExtensionAvailable()) {
    return new Promise((resolve, reject) => {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const activeTab = tabs[0];
        
        if (!activeTab || !activeTab.id) {
          reject(new Error("No active tab found"));
          return;
        }
        
        chrome.tabs.sendMessage(
          activeTab.id, 
          { action: "hideFactCheckOverlay" },
          (response) => {
            if (chrome.runtime.lastError) {
              reject(new Error(chrome.runtime.lastError.message));
              return;
            }
            
            if (response && response.success) {
              resolve();
            } else {
              reject(new Error("Failed to hide overlay"));
            }
          }
        );
      });
    });
  } else {
    console.log('Hide fact check overlay (dev)');
    return Promise.resolve();
  }
}

/**
 * Highlights claims in the page text
 */
export async function highlightClaims(claims: string[]): Promise<void> {
  if (isExtensionAvailable()) {
    return new Promise((resolve, reject) => {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const activeTab = tabs[0];
        
        if (!activeTab || !activeTab.id) {
          reject(new Error("No active tab found"));
          return;
        }
        
        chrome.tabs.sendMessage(
          activeTab.id, 
          { action: "highlightClaims", claims },
          (response) => {
            if (chrome.runtime.lastError) {
              reject(new Error(chrome.runtime.lastError.message));
              return;
            }
            
            if (response && response.success) {
              resolve();
            } else {
              reject(new Error("Failed to highlight claims"));
            }
          }
        );
      });
    });
  } else {
    console.log('Highlight claims (dev):', claims);
    return Promise.resolve();
  }
}

/**
 * Stores analysis result in the extension's background script
 */
export async function storeAnalysisResult(url: string, result: any): Promise<void> {
  if (isExtensionAvailable()) {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage(
        { action: "storeAnalysisResult", url, result },
        (response) => {
          if (chrome.runtime.lastError) {
            reject(new Error(chrome.runtime.lastError.message));
            return;
          }
          
          if (response && response.success) {
            resolve();
          } else {
            reject(new Error("Failed to store analysis result"));
          }
        }
      );
    });
  } else {
    // Store in localStorage for development
    try {
      const cachedResults = JSON.parse(localStorage.getItem('cachedAnalysisResults') || '{}');
      cachedResults[url] = {
        result,
        timestamp: Date.now()
      };
      localStorage.setItem('cachedAnalysisResults', JSON.stringify(cachedResults));
    } catch (e) {
      console.error('Error storing analysis result:', e);
    }
    return Promise.resolve();
  }
}

/**
 * Gets cached analysis for a URL
 */
export async function getAnalysisForUrl(url: string): Promise<AnalysisCache | null> {
  if (isExtensionAvailable()) {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage(
        { action: "getAnalysisForUrl", url },
        (response) => {
          if (chrome.runtime.lastError) {
            resolve(null);
            return;
          }
          
          if (response && response.success) {
            resolve({
              result: response.result,
              timestamp: response.timestamp || Date.now()
            });
          } else {
            resolve(null);
          }
        }
      );
    });
  } else {
    // Get from localStorage for development
    try {
      const cachedResults = JSON.parse(localStorage.getItem('cachedAnalysisResults') || '{}');
      const cachedResult = cachedResults[url];
      
      if (cachedResult && (Date.now() - cachedResult.timestamp < 24 * 60 * 60 * 1000)) {
        return cachedResult;
      }
    } catch (e) {
      console.error('Error retrieving cached analysis:', e);
    }
    return null;
  }
}

/**
 * Gets user settings from the extension
 */
export async function getUserSettings(): Promise<UserSettings> {
  if (isExtensionAvailable()) {
    return new Promise((resolve) => {
      chrome.runtime.sendMessage(
        { action: "getUserSettings" },
        (response) => {
          if (chrome.runtime.lastError || !response || !response.success) {
            resolve({...DEFAULT_SETTINGS});
            return;
          }
          
          resolve({
            ...DEFAULT_SETTINGS,
            ...response.settings
          });
        }
      );
    });
  } else {
    // Get from localStorage for development
    try {
      const settings = JSON.parse(localStorage.getItem('userSettings') || '{}');
      return {
        ...DEFAULT_SETTINGS,
        ...settings
      };
    } catch (e) {
      console.error('Error retrieving user settings:', e);
      return {...DEFAULT_SETTINGS};
    }
  }
}

/**
 * Updates user settings
 */
export async function updateUserSettings(settings: Partial<UserSettings>): Promise<void> {
  if (isExtensionAvailable()) {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage(
        { action: "updateUserSettings", settings },
        (response) => {
          if (chrome.runtime.lastError) {
            reject(new Error(chrome.runtime.lastError.message));
            return;
          }
          
          if (response && response.success) {
            resolve();
          } else {
            reject(new Error("Failed to update settings"));
          }
        }
      );
    });
  } else {
    // Update localStorage for development
    try {
      const currentSettings = JSON.parse(localStorage.getItem('userSettings') || '{}');
      const updatedSettings = {
        ...currentSettings,
        ...settings
      };
      localStorage.setItem('userSettings', JSON.stringify(updatedSettings));
    } catch (e) {
      console.error('Error updating user settings:', e);
    }
    return Promise.resolve();
  }
}

/**
 * Reports an issue with the analysis
 */
export async function reportIssue(analysisId: number, details: string): Promise<void> {
  if (isExtensionAvailable()) {
    // Extension implementation
    return new Promise((resolve, reject) => {
      fetch('/api/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ analysisId, details }),
      })
      .then(response => {
        if (!response.ok) throw new Error('Failed to submit report');
        resolve();
      })
      .catch(error => reject(error));
    });
  } else {
    // Development fallback
    console.log('Report issue:', { analysisId, details });
    return Promise.resolve();
  }
}

// History analysis related types
export interface HistoryItem {
  url: string;
  title: string;
  visitCount: number;
  lastVisitTime: number;
}

export interface NewsSource {
  domain: string;
  visitCount: number;
  credibilityScore?: number;
  classification?: string;
  lastAnalyzed?: number;
}

export interface HistoryAnalysisResult {
  totalSitesAnalyzed: number;
  reliableSources: NewsSource[];
  potentiallyMisleadingSources: NewsSource[];
  likelyFalseSources: NewsSource[];
  lastAnalyzed: number;
}

/**
 * Get browser history for analysis
 * @param startTime Optional start time in ms since epoch
 * @param maxResults Maximum number of history items to return
 */
export async function getBrowserHistory(startTime?: number, maxResults = 1000): Promise<HistoryItem[]> {
  if (isExtensionAvailable()) {
    return new Promise((resolve, reject) => {
      // @ts-ignore - Chrome API types
      chrome.history.search({
        text: '',           // Return all history items
        startTime: startTime || (Date.now() - (30 * 24 * 60 * 60 * 1000)), // Default to past 30 days
        maxResults: maxResults
      }, (historyItems) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        
        resolve(historyItems.map(item => ({
          url: item.url || '',
          title: item.title || '',
          visitCount: item.visitCount || 1,
          lastVisitTime: item.lastVisitTime || 0
        })));
      });
    });
  } else {
    // Development fallback
    console.log('Get browser history (dev)');
    return Promise.resolve([
      { 
        url: 'https://example-news.com/article1',
        title: 'Example News Article',
        visitCount: 3,
        lastVisitTime: Date.now() - (2 * 24 * 60 * 60 * 1000) // 2 days ago
      },
      {
        url: 'https://another-source.org/politics',
        title: 'Political News Coverage',
        visitCount: 5,
        lastVisitTime: Date.now() - (5 * 24 * 60 * 60 * 1000) // 5 days ago
      }
    ]);
  }
}

/**
 * Run analysis on browser history to identify news sources and their credibility
 */
export async function analyzeHistoryForNewsSources(): Promise<HistoryAnalysisResult> {
  try {
    // Get browser history
    const history = await getBrowserHistory();
    
    // Extract domains from URLs
    const domains = new Map<string, NewsSource>();
    
    history.forEach(item => {
      try {
        const url = new URL(item.url);
        const domain = url.hostname;
        
        // Skip non-news domains and common sites
        if (isLikelyNewsSource(domain)) {
          if (domains.has(domain)) {
            const existing = domains.get(domain)!;
            existing.visitCount += item.visitCount;
          } else {
            domains.set(domain, {
              domain,
              visitCount: item.visitCount
            });
          }
        }
      } catch (e) {
        // Skip invalid URLs
      }
    });
    
    // Analyze each domain's credibility
    // In a real implementation, this would call an API with batched requests
    // For simplicity, we'll simulate scores
    const analyzedDomains = await simulateCredibilityScores(Array.from(domains.values()));
    
    // Group by credibility classification
    const result: HistoryAnalysisResult = {
      totalSitesAnalyzed: analyzedDomains.length,
      reliableSources: [],
      potentiallyMisleadingSources: [],
      likelyFalseSources: [],
      lastAnalyzed: Date.now()
    };
    
    analyzedDomains.forEach(source => {
      if (!source.classification) return;
      
      switch (source.classification) {
        case 'reliable':
          result.reliableSources.push(source);
          break;
        case 'potentially_misleading':
          result.potentiallyMisleadingSources.push(source);
          break;
        case 'likely_false':
          result.likelyFalseSources.push(source);
          break;
      }
    });
    
    // Sort each category by visit count (descending)
    result.reliableSources.sort((a, b) => b.visitCount - a.visitCount);
    result.potentiallyMisleadingSources.sort((a, b) => b.visitCount - a.visitCount);
    result.likelyFalseSources.sort((a, b) => b.visitCount - a.visitCount);
    
    // Store the result
    await storeHistoryAnalysisResult(result);
    
    return result;
  } catch (error) {
    console.error('Error analyzing history:', error);
    return {
      totalSitesAnalyzed: 0,
      reliableSources: [],
      potentiallyMisleadingSources: [],
      likelyFalseSources: [],
      lastAnalyzed: Date.now()
    };
  }
}

/**
 * Get stored history analysis results
 */
export async function getHistoryAnalysisResult(): Promise<HistoryAnalysisResult | null> {
  if (isExtensionAvailable()) {
    return new Promise((resolve) => {
      chrome.runtime.sendMessage(
        { action: "getHistoryAnalysisResult" },
        (response) => {
          if (chrome.runtime.lastError || !response || !response.success) {
            resolve(null);
            return;
          }
          
          resolve(response.result);
        }
      );
    });
  } else {
    // Get from localStorage for development
    try {
      const result = JSON.parse(localStorage.getItem('historyAnalysisResult') || 'null');
      return result;
    } catch (e) {
      console.error('Error retrieving history analysis result:', e);
      return null;
    }
  }
}

/**
 * Store history analysis results
 */
async function storeHistoryAnalysisResult(result: HistoryAnalysisResult): Promise<void> {
  if (isExtensionAvailable()) {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage(
        { action: "storeHistoryAnalysisResult", result },
        (response) => {
          if (chrome.runtime.lastError) {
            reject(new Error(chrome.runtime.lastError.message));
            return;
          }
          
          if (response && response.success) {
            resolve();
          } else {
            reject(new Error("Failed to store history analysis result"));
          }
        }
      );
    });
  } else {
    // Store in localStorage for development
    try {
      localStorage.setItem('historyAnalysisResult', JSON.stringify(result));
    } catch (e) {
      console.error('Error storing history analysis result:', e);
    }
    return Promise.resolve();
  }
}

/**
 * Updates the last history analysis date in settings
 */
export async function updateLastHistoryAnalysisDate(): Promise<void> {
  const currentDate = new Date().toISOString();
  return updateUserSettings({ lastHistoryAnalysisDate: currentDate });
}

/**
 * Checks if a domain is likely a news source
 * This is a simple heuristic and would be improved in a real implementation
 */
function isLikelyNewsSource(domain: string): boolean {
  // Common news-related terms in domains
  const newsTerms = [
    'news', 'times', 'post', 'tribune', 'herald', 'journal', 
    'gazette', 'daily', 'press', 'media', 'observer', 'chronicle',
    'star', 'sun', 'today', 'weekly'
  ];
  
  const lowerDomain = domain.toLowerCase();
  
  // Check for news terms
  if (newsTerms.some(term => lowerDomain.includes(term))) {
    return true;
  }
  
  // Known news domains (this would be a more comprehensive list in production)
  const knownNewsDomains = [
    'cnn.com', 'nytimes.com', 'washingtonpost.com', 'bbc.com', 
    'bbc.co.uk', 'reuters.com', 'bloomberg.com', 'foxnews.com',
    'msnbc.com', 'nbcnews.com', 'abcnews.go.com', 'cbsnews.com',
    'wsj.com', 'usatoday.com', 'latimes.com', 'nypost.com',
    'politico.com', 'thehill.com', 'huffpost.com', 'time.com',
    'newsweek.com', 'thedailybeast.com', 'vox.com', 'buzzfeednews.com'
  ];
  
  if (knownNewsDomains.some(known => lowerDomain === known || lowerDomain.endsWith('.' + known))) {
    return true;
  }
  
  // Skip common non-news domains
  const nonNewsDomains = [
    'google.com', 'youtube.com', 'facebook.com', 'amazon.com', 
    'wikipedia.org', 'twitter.com', 'instagram.com', 'reddit.com',
    'linkedin.com', 'github.com', 'stackoverflow.com', 'netflix.com',
    'apple.com', 'microsoft.com', 'gmail.com', 'yahoo.com'
  ];
  
  if (nonNewsDomains.some(nonNews => lowerDomain === nonNews || lowerDomain.endsWith('.' + nonNews))) {
    return false;
  }
  
  // For other domains, we'll determine based on a simple heuristic
  // In a real implementation, this would use a more sophisticated approach
  return Math.random() > 0.7; // Random selection of ~30% of other domains for demo purposes
}

/**
 * Simulate credibility scores for news sources
 * In a real implementation, this would call an API
 */
async function simulateCredibilityScores(sources: NewsSource[]): Promise<NewsSource[]> {
  // Known reliable sources
  const knownReliable = [
    'reuters.com', 'apnews.com', 'bbc.com', 'bbc.co.uk', 
    'npr.org', 'economist.com', 'wsj.com', 'nytimes.com'
  ];
  
  // Known unreliable sources (for demo purposes)
  const knownUnreliable = [
    'fakenews.com', 'conspiracytheory.net', 'clickbait.co',
    'sensationalnews.org'
  ];
  
  return sources.map(source => {
    // Check if it's a known reliable source
    if (knownReliable.some(domain => source.domain.includes(domain))) {
      return {
        ...source,
        credibilityScore: 75 + Math.floor(Math.random() * 15), // 75-90%
        classification: 'reliable',
        lastAnalyzed: Date.now()
      };
    }
    
    // Check if it's a known unreliable source
    if (knownUnreliable.some(domain => source.domain.includes(domain))) {
      return {
        ...source,
        credibilityScore: 10 + Math.floor(Math.random() * 20), // 10-30%
        classification: 'likely_false',
        lastAnalyzed: Date.now()
      };
    }
    
    // For other sources, assign a score distribution that's weighted toward moderate scores
    const randomFactor = Math.random();
    let credibilityScore, classification;
    
    if (randomFactor > 0.7) {
      // High credibility (30% of sites)
      credibilityScore = 70 + Math.floor(Math.random() * 20); // 70-90%
      classification = 'reliable';
    } else if (randomFactor > 0.3) {
      // Medium credibility (40% of sites)
      credibilityScore = 40 + Math.floor(Math.random() * 30); // 40-70%
      classification = 'potentially_misleading';
    } else {
      // Low credibility (30% of sites)
      credibilityScore = 10 + Math.floor(Math.random() * 30); // 10-40%
      classification = 'likely_false';
    }
    
    return {
      ...source,
      credibilityScore,
      classification,
      lastAnalyzed: Date.now()
    };
  });
}
