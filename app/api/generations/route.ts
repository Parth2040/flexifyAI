import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { getUserGenerations } from "@/lib/models/generation";

/**
 * GET /api/generations
 * Returns the signed-in user's generated images (newest first). Each entry has
 * an `imageUrl` that points at the auth-checked image route.
 */
export async function GET() {
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  }

  const generations = await getUserGenerations(user.id);
  return NextResponse.json({ generations });
}
