/**
 * Request Deduplication Utility
 * Prevents duplicate API calls for the same resource
 */

const requestCache = new Map<string, Promise<any>>();

/**
 * Fetch with automatic deduplication
 * Multiple calls with the same key will share the same promise
 */
export async function fetchWithDedup<T>(
  key: string,
  fetcher: () => Promise<T>
): Promise<T> {
  // Return existing promise if available
  if (requestCache.has(key)) {
    return requestCache.get(key)!;
  }

  // Create new promise and cache it
  const promise = fetcher().finally(() => {
    // Clean up after completion
    requestCache.delete(key);
  });

  requestCache.set(key, promise);
  return promise;
}

/**
 * Clear all cached requests
 */
export function clearRequestCache(): void {
  requestCache.clear();
}

/**
 * Clear specific cached request
 */
export function clearCachedRequest(key: string): void {
  requestCache.delete(key);
}

/**
 * Get cache statistics
 */
export function getRequestCacheStats() {
  return {
    size: requestCache.size,
    keys: Array.from(requestCache.keys()),
  };
}
