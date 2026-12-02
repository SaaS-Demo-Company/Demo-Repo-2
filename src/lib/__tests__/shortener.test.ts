import { describe, expect, it } from "bun:test";
import {
  decodeBase62,
  encodeBase62,
  isValidUrl,
  UrlShortener,
} from "../shortener";

describe("UrlShortener", () => {
  it("encodes and decodes base62 round-trips", () => {
    for (const n of [0, 1, 61, 62, 3844, 123456]) {
      expect(decodeBase62(encodeBase62(n))).toBe(n);
    }
  });

  it("normalizes and shortens URLs idempotently", () => {
    const shortener = new UrlShortener();
    const code1 = shortener.shorten("  example.com/docs  ");
    const code2 = shortener.shorten("https://example.com/docs");
    expect(code1).toBe(code2);
    expect(shortener.expand(code1)).toBe("https://example.com/docs");
  });

  it("rejects non-http(s) URLs", () => {
    const shortener = new UrlShortener();
    expect(isValidUrl("javascript:alert(1)")).toBe(false);
    expect(() => shortener.shorten("https://")).toThrow("Invalid URL format");
  });

  it("returns null for unknown or invalid short codes", () => {
    const shortener = new UrlShortener();
    expect(shortener.expand("unknown")).toBeNull();
    expect(shortener.expand("bad!code")).toBeNull();
  });
});
