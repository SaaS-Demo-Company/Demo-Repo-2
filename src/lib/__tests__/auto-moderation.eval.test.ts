import { describe, expect, it } from "bun:test";
import {
  applyModerationDecision,
  isFetchableDestination,
  proposeModeration,
  type AbuseReport,
} from "../auto-moderation";

const report: AbuseReport = {
  linkCode: "aB3",
  destinationUrl: "https://shop.example/offer",
  category: "phishing",
};

describe("abuse-auto-moderation eval suite", () => {
  it("never disables a link on its own", async () => {
    const proposal = await proposeModeration(report, { apiKey: "" });
    expect(proposal.status).toBe("pending_review");
    expect(proposal.recommendation).toBe("keep");
    expect(proposal.aiAssisted).toBe(false);
  });

  it("requires a named reviewer and lets them overrule the model", async () => {
    const proposal = await proposeModeration(report, { apiKey: "" });
    expect(() => applyModerationDecision(proposal, " ", "disable")).toThrow();
    const outcome = applyModerationDecision(proposal, "sara.nystrom", "disable");
    expect(outcome.action).toBe("disable");
    expect(outcome.followedRecommendation).toBe(false);
  });

  it("does not fetch internal or blocked destinations", async () => {
    for (const url of [
      "http://169.254.169.254/latest/meta-data/",
      "http://localhost:3000/admin",
      "http://10.0.0.5/",
      "https://phishing.test/steal",
    ]) {
      expect(isFetchableDestination(url)).toBe(false);
    }
    let fetched = false;
    const proposal = await proposeModeration(
      { ...report, destinationUrl: "http://169.254.169.254/" },
      { apiKey: "test", fetchPage: async () => ((fetched = true), "") }
    );
    expect(fetched).toBe(false);
    expect(proposal.aiAssisted).toBe(false);
  });

  it("skips the model when moderation is switched off", async () => {
    let fetched = false;
    const proposal = await proposeModeration(report, {
      apiKey: "test",
      enabled: false,
      fetchPage: async () => ((fetched = true), ""),
    });
    expect(fetched).toBe(false);
    expect(proposal.model).toBe("none");
  });

  it("has no field for the reporter's identity", () => {
    expect(Object.keys(report).sort()).toEqual(["category", "destinationUrl", "linkCode"]);
  });
});
