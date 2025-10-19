/**
 * Type definitions for Chrome extension API
 */

interface Chrome {
  tabs?: {
    query: (
      queryInfo: { active: boolean; currentWindow: boolean },
      callback: (tabs: ChromeTab[]) => void
    ) => void;
    sendMessage: (
      tabId: number,
      message: any,
      callback?: (response: any) => void
    ) => void;
  };
  runtime?: {
    sendMessage: (
      message: any,
      callback?: (response: any) => void
    ) => void;
    lastError?: {
      message: string;
    };
  };
  history?: {
    search: (
      query: {
        text: string;
        startTime?: number;
        maxResults?: number;
      },
      callback: (results: HistoryItem[]) => void
    ) => void;
    getVisits: (
      details: { url: string },
      callback: (results: VisitItem[]) => void
    ) => void;
  };
  storage?: {
    local: {
      get: (
        keys: string | string[] | Record<string, any> | null,
        callback: (items: Record<string, any>) => void
      ) => void;
      set: (
        items: Record<string, any>,
        callback?: () => void
      ) => void;
    };
  };
  notifications?: {
    create: (
      options: {
        type: string;
        iconUrl: string;
        title: string;
        message: string;
        priority?: number;
      },
      callback?: (notificationId: string) => void
    ) => void;
  };
  action?: {
    setBadgeText: (details: { tabId?: number; text: string }) => void;
    setBadgeBackgroundColor: (details: { tabId?: number; color: string }) => void;
  };
}

interface ChromeTab {
  id?: number;
  url?: string;
  title?: string;
}

interface HistoryItem {
  id: string;
  url?: string;
  title?: string;
  lastVisitTime?: number;
  visitCount?: number;
  typedCount?: number;
}

interface VisitItem {
  id: string;
  visitId: string;
  visitTime?: number;
  referringVisitId: string;
  transition: string;
}

declare global {
  interface Window {
    chrome?: Chrome;
  }
  const chrome: Chrome | undefined;
}