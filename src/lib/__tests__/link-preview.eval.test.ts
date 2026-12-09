import { describe, expect, it } from "bun:test";
import { extractPageText, extractTitle, generateLinkPreview } from "../link-preview";

const PAGE =
  "<html><head><title> Quarterly  report </title><style>p{color:red}</style></head>" +
  "<body><script>track()</script><p>Revenue grew 12% in the third quarter.</p></body></html>";

describe("link-preview eval suite", () => {
  it("sends only readable text to the model", () => {
    const text = extractPageText(PAGE);
    expect(text).toContain("Revenue grew 12%");
    expect(text).not.toContain("track()");
    expect(text).not.toContain("color:red");
  });

  it("caps the page text sent to the model", () => {
    expect(extractPageText(`<p>${"a".repeat(10000)}</p>`).length).toBe(4000);
  });

  it("falls back to the page's own title without a provider key", async () => {
    const preview = await generateLinkPreview("https://example.com/report", {
      apiKey: "",
      fetchPage: async () => PAGE,
    });
    expect(preview.aiGenerated).toBe(false);
    expect(preview.title).toBe("Quarterly report");
    expect(extractTitle("<p>none</p>")).toBe("");
  });

  it("refuses links the safety screen blocks before fetching them", async () => {
    let fetched = false;
    const attempt = generateLinkPreview("https://phishing.test/steal", {
      apiKey: "",
      fetchPage: async () => {
        fetched = true;
        return PAGE;
      },
    });
    await expect(attempt).rejects.toThrow();
    expect(fetched).toBe(false);
  });
});
