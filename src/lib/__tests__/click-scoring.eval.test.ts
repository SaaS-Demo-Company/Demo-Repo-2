import { describe, expect, it } from "bun:test";
import { scoreClick, summariseClicks, type ClickSignal } from "../click-scoring";

const BROWSER =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15";

const human: ClickSignal = {
  ipAddress: "83.251.10.4",
  userAgent: BROWSER,
  referrerDomain: "news.example",
  clicksFromIpLastMinute: 1,
};
const crawler: ClickSignal = {
  ipAddress: "34.90.12.7",
  userAgent: "python-requests/2.32",
  referrerDomain: null,
  clicksFromIpLastMinute: 80,
};

describe("click-bot-scorer eval suite", () => {
  it("scores an ordinary browser click as human", () => {
    const result = scoreClick(human);
    expect(result.likelyBot).toBe(false);
    expect(result.score).toBeLessThan(0.1);
  });

  it("scores scripted traffic as a bot and says why", () => {
    const result = scoreClick(crawler);
    expect(result.likelyBot).toBe(true);
    expect(result.reasons).toContain("ua_automation_token");
  });

  it("does not flag a person for a missing referrer or a cloud address alone", () => {
    expect(scoreClick({ ...human, referrerDomain: null }).likelyBot).toBe(false);
    expect(scoreClick({ ...human, ipAddress: "52.1.2.3" }).likelyBot).toBe(false);
    expect(
      scoreClick({ ...human, ipAddress: "52.1.2.3", referrerDomain: null }).likelyBot
    ).toBe(false);
  });

  it("keeps flagged clicks for audit instead of dropping them", () => {
    const summary = summariseClicks([human, crawler, human]);
    expect(summary.humanClicks).toBe(2);
    expect(summary.botClicks).toBe(1);
    expect(summary.flagged[0].ipAddress).toBe(crawler.ipAddress);
  });

  it("counts everything as human when scoring is switched off", () => {
    const summary = summariseClicks([human, crawler], { enabled: false });
    expect(summary.humanClicks).toBe(2);
    expect(summary.scoringEnabled).toBe(false);
  });
});
