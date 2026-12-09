import { generateLinkPreview } from "@/lib/link-preview";

export async function POST(request: Request) {
  let url: unknown;
  try {
    ({ url } = await request.json());
  } catch {
    return Response.json({ error: "Send a JSON body with a url." }, { status: 400 });
  }
  if (typeof url !== "string" || url.length > 2048) {
    return Response.json({ error: "Send the link you want a preview for." }, { status: 400 });
  }

  try {
    return Response.json(await generateLinkPreview(url));
  } catch {
    return Response.json(
      { error: "We could not create a preview for this link. Please try again." },
      { status: 502 }
    );
  }
}
