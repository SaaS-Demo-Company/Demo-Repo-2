import { SUPPORT_ASSISTANT_DISCLOSURE } from "@/lib/support-assistant";
import { SupportChat } from "./support-chat";

export default function SupportPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-6 px-8 py-24">
      <h1 className="text-3xl font-bold">Support</h1>
      <p
        role="note"
        data-testid="ai-disclosure"
        className="rounded-lg border border-zinc-300 bg-zinc-50 p-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
      >
        {SUPPORT_ASSISTANT_DISCLOSURE}
      </p>
      <SupportChat />
    </main>
  );
}
