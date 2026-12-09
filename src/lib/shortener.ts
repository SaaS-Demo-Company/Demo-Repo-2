// Base62 character set for URL shortening (0-9, a-z, A-Z)
const BASE62_CHARS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const BASE = 62;

/**
 * Encode a number to a base62 string
 */
function encodeBase62(num: number): string {
  if (num === 0) return BASE62_CHARS[0];
  
  let encoded = '';
  while (num > 0) {
    encoded = BASE62_CHARS[num % BASE] + encoded;
    num = Math.floor(num / BASE);
  }
  return encoded;
}

/**
 * Decode a base62 string back to a number
 */
function decodeBase62(str: string): number {
  let num = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str[i];
    const charIndex = BASE62_CHARS.indexOf(char);
    if (charIndex === -1) {
      throw new Error(`Invalid character in short code: ${char}`);
    }
    num = num * BASE + charIndex;
  }
  return num;
}

/**
 * Validate URL format
 */
function isValidUrl(url: string): boolean {
  try {
    const urlObj = new URL(url);
    return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * In-memory storage for URL mappings
 */
class UrlShortener {
  private urlToId: Map<string, number> = new Map();
  private idToUrl: Map<number, string> = new Map();
  private idToExpiry: Map<number, number> = new Map();
  private counter: number = 1;

  /**
   * Shorten a URL with an optional expiration timestamp
   * @param longUrl - The original URL to shorten
   * @param options - Optional expiration settings
   * @returns The short code for the URL
   */
  shorten(longUrl: string, options?: { expiresAt?: Date }): string {
    // Normalize URL (add protocol if missing)
    let normalizedUrl = longUrl.trim();
    if (!normalizedUrl.match(/^https?:\/\//)) {
      normalizedUrl = `https://${normalizedUrl}`;
    }

    if (!isValidUrl(normalizedUrl)) {
      throw new Error('Invalid URL format');
    }

    // Return existing short code if URL was already shortened
    if (this.urlToId.has(normalizedUrl)) {
      const existingId = this.urlToId.get(normalizedUrl)!;
      if (options?.expiresAt) {
        this.idToExpiry.set(existingId, options.expiresAt.getTime());
      }
      return encodeBase62(existingId);
    }

    // Create new mapping
    const id = this.counter++;
    this.urlToId.set(normalizedUrl, id);
    this.idToUrl.set(id, normalizedUrl);
    if (options?.expiresAt) {
      this.idToExpiry.set(id, options.expiresAt.getTime());
    }

    return encodeBase62(id);
  }

  /**
   * Expand a short code back to the original URL, returning null if expired
   * @param shortCode - The short code to expand
   * @param now - Optional reference time for expiration checks
   * @returns The original URL
   */
  expand(shortCode: string, now: Date = new Date()): string | null {
    try {
      const id = decodeBase62(shortCode);
      const expiresAtMs = this.idToExpiry.get(id);
      if (expiresAtMs !== undefined && now.getTime() >= expiresAtMs) {
        return null;
      }
      return this.idToUrl.get(id) || null;
    } catch {
      return null;
    }
  }

  /**
   * Get the full URL for a short code (alias for expand)
   */
  getLongUrl(shortCode: string): string | null {
    return this.expand(shortCode);
  }

  /**
   * Clear all stored URLs (useful for testing)
   */
  clear(): void {
    this.urlToId.clear();
    this.idToUrl.clear();
    this.idToExpiry.clear();
    this.counter = 1;
  }
}

// Export singleton instance for use across the application
export const urlShortener = new UrlShortener();

// Export utility functions for advanced use cases
export { encodeBase62, decodeBase62, isValidUrl, UrlShortener };
