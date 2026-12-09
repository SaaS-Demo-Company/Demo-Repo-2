import { answerSupportQuestion } from "@/lib/support-assistant";

const MAX_QUESTION_LENGTH = 2000;

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const question =
    typeof body === "object" && body !== null && "question" in body
      ? (body as { question: unknown }).question
      : undefined;

  if (typeof question !== "string" || !question.trim()) {
    return Response.json({ error: "Ask a question first." }, { status: 400 });
  }
  if (question.length > MAX_QUESTION_LENGTH) {
    return Response.json(
      { error: "That question is too long. Please shorten it." },
      { status: 400 }
    );
  }

  try {
    return Response.json(await answerSupportQuestion(question));
  } catch (error) {
    console.error("support_assistant_failed", error);
    return Response.json(
      { error: "The assistant is unavailable right now. Please try again." },
      { status: 502 }
    );
  }
}
