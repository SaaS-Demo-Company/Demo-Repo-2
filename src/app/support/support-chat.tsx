"use client";

import { useState } from "react";

interface Exchange {
  question: string;
  answer: string;
  aiGenerated: boolean;
  sources: string[];
}

export function SupportChat() {
  const [question, setQuestion] = useState("");
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const ask = async () => {
    const asked = question.trim();
    if (!asked || pending) return;
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/support", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ question: asked }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }
      setExchanges((previous) => [...previous, { question: asked, ...data }]);
      setQuestion("");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <ul className="flex flex-col gap-4">
        {exchanges.map((exchange, index) => (
          <li key={index} className="flex flex-col gap-1 text-sm">
            <p className="font-medium">{exchange.question}</p>
            <p className="whitespace-pre-wrap">{exchange.answer}</p>
            {exchange.aiGenerated && (
              <p className="text-xs text-zinc-500" data-testid="ai-answer-label">
                AI-generated answer from: {exchange.sources.join(", ")}
              </p>
            )}
          </li>
        ))}
      </ul>

      <div className="flex gap-3">
        <input
          type="text"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          onKeyDown={(event) => event.key === "Enter" && ask()}
          placeholder="Ask about links, expiry or analytics"
          aria-label="Your question"
          className="flex-1 rounded-lg border border-zinc-300 px-4 py-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        />
        <button
          onClick={ask}
          disabled={pending}
          className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {pending ? "Asking" : "Ask"}
        </button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </>
  );
}
