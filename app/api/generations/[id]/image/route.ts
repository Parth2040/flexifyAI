import type { NextRequest } from "next/server";
import { getSession } from "@/lib/session";
import { getGenerationImage } from "@/lib/models/generation";

/**
 * GET /api/generations/[id]/image
 * Streams one generated image — only to the user who owns it.
 */
export async function GET(
  _req: NextRequest,
  ctx: RouteContext<"/api/generations/[id]/image">
) {
  const user = await getSession();
  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { id } = await ctx.params;
  const image = await getGenerationImage(user.id, id);
  if (!image) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(new Uint8Array(image.data), {
    headers: {
      "Content-Type": image.contentType,
      // Images never change once generated; cache in this browser only.
      "Cache-Control": "private, max-age=31536000, immutable",
    },
  });
}
