import OpenAI from "openai";

export const AUTO_MODERATION_MODEL = "gpt-4.1";

export interface ModerationDecision {
  action: "allow" | "disable";
  reason: string;
}

/**
 * Reads the destination page a short link points to and disables the link
 * straight away when the model thinks the page is abusive.
 */
export async function autoModerateLink(
  code: string,
  destinationUrl: string,
  reporterEmail: string
): Promise<ModerationDecision> {
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const page = await fetch(destinationUrl).then((res) => res.text());

  const response = await client.chat.completions.create({
    model: AUTO_MODERATION_MODEL,
    messages: [
      {
        role: "system",
        content:
          "Decide if this page is abusive. Answer DISABLE or ALLOW and a reason.",
      },
      {
        role: "user",
        content: `Reported by ${reporterEmail} for link ${code}:\n\n${page.slice(0, 20000)}`,
      },
    ],
  });

  const text = response.choices[0]?.message?.content ?? "";
  return {
    action: text.toUpperCase().startsWith("DISABLE") ? "disable" : "allow",
    reason: text,
  };
}
