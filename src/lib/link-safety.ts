import OpenAI from "openai";

export type SafetyVerdict = "safe" | "review_required" | "blocked";

export interface LinkSafetyResult {
  verdict: SafetyVerdict;
  reason: string;
  aiAssisted: boolean;
  requiresHumanReview: boolean;
  model: string;
}

const BLOCKED_HOSTS = new Set([
  "malware.test",
  "phishing.test",
  "evil.example",
]);

const SUSPICIOUS_PATTERNS = [
  /login[-.]verify/i,
  /account[-.]suspend/i,
  /free[-.]crypto/i,
];

export const LINK_SAFETY_MODEL = "gpt-4.1-mini";
export const LINK_SAFETY_DISCLOSURE =
  "Automated AI safety screening is used to classify destination URLs. Flagged URLs are queued for human review before activation.";

/**
 * Deterministic rule screen executed before any model call and used as
 * an offline fallback when OPENAI_API_KEY is not configured.
 */
export function screenUrlDeterministic(rawUrl: string): LinkSafetyResult {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return {
      verdict: "blocked",
      reason: "Invalid URL syntax",
      aiAssisted: false,
      requiresHumanReview: false,
      model: "deterministic-rules",
    };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return {
      verdict: "blocked",
      reason: `Disallowed protocol: ${parsed.protocol}`,
      aiAssisted: false,
      requiresHumanReview: false,
      model: "deterministic-rules",
    };
  }

  if (BLOCKED_HOSTS.has(parsed.hostname.toLowerCase())) {
    return {
      verdict: "blocked",
      reason: "Hostname matches denylist",
      aiAssisted: false,
      requiresHumanReview: false,
      model: "deterministic-rules",
    };
  }

  if (SUSPICIOUS_PATTERNS.some((pattern) => pattern.test(rawUrl))) {
    return {
      verdict: "review_required",
      reason: "URL matches heuristic phishing pattern; queued for human review",
      aiAssisted: false,
      requiresHumanReview: true,
      model: "deterministic-rules",
    };
  }

  return {
    verdict: "safe",
    reason: "Passed deterministic safety checks",
    aiAssisted: false,
    requiresHumanReview: false,
    model: "deterministic-rules",
  };
}

/**
 * Screens a destination URL for phishing/malware indicators using OpenAI
 * when OPENAI_API_KEY is available. High-risk verdicts require human review.
 */
export async function assessLinkSafety(
  rawUrl: string,
  options?: { apiKey?: string }
): Promise<LinkSafetyResult> {
  const baseline = screenUrlDeterministic(rawUrl);
  if (baseline.verdict !== "safe") {
    return baseline;
  }

  const apiKey = options?.apiKey ?? process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return baseline;
  }

  const client = new OpenAI({ apiKey });
  const response = await client.chat.completions.create({
    model: LINK_SAFETY_MODEL,
    temperature: 0,
    max_tokens: 60,
    messages: [
      {
        role: "system",
        content:
          "Classify the destination URL as SAFE or REVIEW_REQUIRED for phishing/malware risk. Reply with SAFE or REVIEW_REQUIRED followed by a short reason.",
      },
      {
        role: "user",
        content: rawUrl,
      },
    ],
  });

  const text = response.choices[0]?.message?.content?.trim() ?? "";
  const flagged = text.toUpperCase().startsWith("REVIEW_REQUIRED");

  return {
    verdict: flagged ? "review_required" : "safe",
    reason: text || "Classified by AI safety screen",
    aiAssisted: true,
    requiresHumanReview: flagged,
    model: LINK_SAFETY_MODEL,
  };
}
