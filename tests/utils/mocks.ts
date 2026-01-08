/**
 * Mock factories for testing
 * 
 * These mocks simulate magnolia-orchestration APIs for unit testing
 * without requiring the actual framework to be linked.
 */

// Note: This type will be available once magnolia-orchestration is linked
// import type { Session } from 'magnolia-orchestration/src/memory/session.js';

/**
 * Mock Session interface (matches magnolia-orchestration Session interface)
 */
export interface MockSession {
  storeLongTerm: (key: string, value: unknown) => Promise<void>;
  retrieveLongTerm: (key: string) => Promise<unknown>;
  storeEpisodic: (event: string, data: unknown) => Promise<void>;
  retrieveEpisodic: (query: string, limit?: number) => Promise<Array<{ event: string; data: unknown; timestamp: Date }>>;
  workingMemory: {
    set: (key: string, value: unknown) => void;
    get: (key: string) => unknown;
    has: (key: string) => boolean;
    delete: (key: string) => boolean;
    clear: () => void;
  };
}

/**
 * Create a mock memory session
 */
export function createMockSession(): MockSession {
  const longTermMemory = new Map<string, unknown>();
  const episodicMemory: Array<{ event: string; data: unknown; timestamp: Date }> = [];
  const workingMemory = new Map<string, unknown>();

  return {
    storeLongTerm: async (key: string, value: unknown) => {
      longTermMemory.set(key, value);
    },
    retrieveLongTerm: async (key: string) => {
      return longTermMemory.get(key);
    },
    storeEpisodic: async (event: string, data: unknown) => {
      episodicMemory.push({
        event,
        data,
        timestamp: new Date()
      });
    },
    retrieveEpisodic: async (query: string, limit?: number) => {
      const results = episodicMemory
        .filter(item => item.event.includes(query))
        .slice(0, limit);
      return results;
    },
    workingMemory: {
      set: (key: string, value: unknown) => {
        workingMemory.set(key, value);
      },
      get: (key: string) => {
        return workingMemory.get(key);
      },
      has: (key: string) => {
        return workingMemory.has(key);
      },
      delete: (key: string) => {
        return workingMemory.delete(key);
      },
      clear: () => {
        workingMemory.clear();
      }
    }
  } as MockSession;
}

/**
 * Create mock learning system response
 */
export function createMockLearningResponse(shouldApply = false) {
  return {
    shouldApply,
    patterns: [],
    mistakes: [],
    consultedPatternIds: []
  };
}

