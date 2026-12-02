"use client";

import { useState } from "react";
import { urlShortener } from "@/lib/shortener";
import { LINK_SAFETY_DISCLOSURE } from "@/lib/link-safety";

export default function Home() {
  const [url, setUrl] = useState("");
  const [shortenedUrl, setShortenedUrl] = useState("");
  const [error, setError] = useState("");

  const handleShorten = () => {
    if (!url.trim()) {
      setError("Please enter a URL");
      return;
    }

    try {
      setError("");
      const shortCode = urlShortener.shorten(url);
      const fullShortUrl = `${window.location.origin}/${shortCode}`;
      setShortenedUrl(fullShortUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to shorten URL");
      setShortenedUrl("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleShorten();
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex w-full max-w-3xl flex-col gap-6 py-32 px-16 bg-white dark:bg-black sm:items-start">
        <h1 className="text-4xl font-bold">URL Shortener</h1>

        <p
          className="text-xs text-zinc-600 dark:text-zinc-400"
          data-testid="ai-disclosure"
        >
          {LINK_SAFETY_DISCLOSURE}
        </p>

        <div className="flex w-full flex-col gap-4 sm:flex-row">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Enter your URL"
            className="flex-1 rounded-lg border border-zinc-300 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-900"
          />
          <button
            onClick={handleShorten}
            className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            Shorten
          </button>
        </div>

        {error && (
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        )}

        {shortenedUrl && (
          <div className="w-full rounded-lg border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Shortened URL
            </p>
            <a
              href={shortenedUrl}
              className="mt-1 block break-all text-sm font-mono text-blue-600 hover:underline dark:text-blue-400"
            >
              {shortenedUrl}
            </a>
          </div>
        )}
      </main>
    </div>
  );
}
