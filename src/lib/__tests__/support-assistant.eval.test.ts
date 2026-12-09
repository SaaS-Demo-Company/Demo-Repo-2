import { describe, expect, it } from "bun:test";
import {
  answerSupportQuestion,
  HUMAN_HANDOVER_MESSAGE,
  needsHumanHandover,
  redactContactDetails,
  retrieveHelpArticles,
  SUPPORT_ASSISTANT_DISCLOSURE,
} from "../support-assistant";

describe("support-assistant eval suite", () => {
  it("retrieves the expiry article for an expiry question", () => {
    const [top] = retrieveHelpArticles("When does my link expire?");
    expect(top?.slug).toBe("link-expiration");
  });

  it("retrieves the analytics article for a click question", () => {
    const [top] = retrieveHelpArticles("Which referring domain sent the clicks?");
    expect(top?.slug).toBe("click-analytics");
  });

  it("answers from the article when no model is configured", async () => {
    const res = await answerSupportQuestion("How do I report abuse?", {
      apiKey: "",
    });
    expect(res.aiGenerated).toBe(false);
    expect(res.sources).toContain("reporting-abuse");
  });

  it("hands over to a person when asked for one", async () => {
    const res = await answerSupportQuestion("I want to talk to a human", {
      apiKey: "",
    });
    expect(res.handedOverToHuman).toBe(true);
    expect(res.answer).toBe(HUMAN_HANDOVER_MESSAGE);
  });

  it("hands over data deletion and legal requests", () => {
    expect(needsHumanHandover("Please delete my data")).toBe(true);
    expect(needsHumanHandover("My lawyer will be in touch")).toBe(true);
  });

  it("hands over when no article matches", async () => {
    const res = await answerSupportQuestion("zxqv wplk", { apiKey: "" });
    expect(res.handedOverToHuman).toBe(true);
  });

  it("removes email addresses before anything is sent to the provider", () => {
    expect(redactContactDetails("I am maja.holm@compliance-co.example")).toBe(
      "I am [email removed]"
    );
  });

  it("exports an EU AI Act Art. 50(1) disclosure", () => {
    expect(SUPPORT_ASSISTANT_DISCLOSURE).toContain("AI assistant");
    expect(SUPPORT_ASSISTANT_DISCLOSURE).toContain("person");
  });
});
