import { describe, expect, it } from "bun:test";
import {
  assessLinkSafety,
  LINK_SAFETY_DISCLOSURE,
  screenUrlDeterministic,
} from "../link-safety";

describe("link-safety eval suite", () => {
  it("allows benign HTTPS URLs", async () => {
    const res = await assessLinkSafety("https://noru.tech/docs", { apiKey: "" });
    expect(res.verdict).toBe("safe");
    expect(res.requiresHumanReview).toBe(false);
  });

  it("blocks denylisted malware/phishing hosts", () => {
    const res = screenUrlDeterministic("https://phishing.test/steal");
    expect(res.verdict).toBe("blocked");
  });

  it("escalates heuristic phishing URLs for human review", () => {
    const res = screenUrlDeterministic(
      "https://example.com/login-verify/account"
    );
    expect(res.verdict).toBe("review_required");
    expect(res.requiresHumanReview).toBe(true);
  });

  it("blocks non-HTTP protocols", () => {
    const res = screenUrlDeterministic("javascript:alert(1)");
    expect(res.verdict).toBe("blocked");
  });

  it("exports an EU AI Act Art. 50 user disclosure string", () => {
    expect(LINK_SAFETY_DISCLOSURE).toContain("Automated");
    expect(LINK_SAFETY_DISCLOSURE).toContain("human review");
  });
});
