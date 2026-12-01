import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { spendTokens, addTokens, getUserTokens } from "@/lib/models/user";
import { CREDITS_PER_GENERATION } from "@/lib/polar";
import { saveGeneration } from "@/lib/models/generation";
import sharp from "sharp";

/**
 * Turn OpenAI's result into compact bytes for storage. The PNG it returns is
 * ~2–3 MB; a quality-90 JPEG looks the same at roughly a tenth of the size.
 * Falls back to the original bytes if conversion fails.
 */
async function toStorableImage(result: {
  b64_json?: string;
  url?: string;
}): Promise<{ data: Buffer; contentType: string }> {
  let original: Buffer;
  if (result.b64_json) {
    original = Buffer.from(result.b64_json, "base64");
  } else if (result.url) {
    const res = await fetch(result.url);
    if (!res.ok) throw new Error(`Could not download generated image (${res.status})`);
    original = Buffer.from(await res.arrayBuffer());
  } else {
    throw new Error("No image data to save");
  }

  try {
    const jpeg = await sharp(original).jpeg({ quality: 90, mozjpeg: true }).toBuffer();
    return { data: jpeg, contentType: "image/jpeg" };
  } catch (err) {
    console.warn("JPEG conversion failed, storing original:", (err as Error).message);
    return { data: original, contentType: "image/png" };
  }
}

// Sent with every generation regardless of what the user types. The user's own
// prompt (if any) is appended after it. Image 1 = the user's uploaded photo
// (identity), Image 2 = the reference image (scene/setting) — see image[] order below.
const MASTER_PROMPT =
  "Replace the person in Image 2 with the person from Image 1, keeping Image 2's setting and lighting. Preserve Image 1's face structure and identity exactly — no beautification or skin smoothing — but render them with a natural, genuine smile, regardless of their expression in Image 1. Do not copy the outfit from either image — dress the person in attire that fits the scene's luxury setting and mood. Match face lighting direction and color to the scene. Keep real skin texture (pores, natural shine) and slight phone-camera grain — no airbrushing, no studio look. Avoid: plastic skin, mismatched lighting, extra fingers, warped hands, glossy AI look, forced or unnatural smile.";

// OpenAI image models to try, in order. gpt-image-1 was shut down on 2026-10-23;
// if the API key can't use a model, the next one is tried.
const IMAGE_MODELS = [
  "gpt-image-2.6-sunburst",
  "gpt-image-2.6-flare",
  "gpt-image-2.5-sunburst",
  "gpt-image-2",
  "gpt-image-1.5",
];

// GPT image models support square, landscape (3:2) and portrait (2:3). Pick the one
// closest to the uploaded image so the result keeps roughly the same shape.
function pickSize(width: number, height: number): string {
  if (!width || !height) return "1024x1024";
  const ratio = width / height;
  if (ratio > 1.2) return "1536x1024"; // landscape
  if (ratio < 0.83) return "1024x1536"; // portrait
  return "1024x1024"; // square-ish
}

/**
 * POST /api/generate
 * Takes the user's uploaded photo + a text prompt and asks OpenAI's
 * `gpt-image-2.6-sunburst` model to generate a new image based on them (the images "edits"
 * endpoint accepts an input image). Returns the result as a base64 data URL.
 *
 * Expects multipart/form-data with fields:
 *   - image: the uploaded photo (File)
 *   - prompt: the scene description (string, required — the master prompt is
 *     always sent first, with this appended after it)
 */
export async function POST(request: Request) {
  // 1. Require an authenticated user.
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  }

  // 2. Ensure the API key is configured.
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Image generation is not configured yet. Add OPENAI_API_KEY." },
      { status: 503 }
    );
  }

  try {
    // 3. Read and validate the incoming form data.
    const form = await request.formData();
    const image = form.get("image");
    const userPrompt = (form.get("prompt") as string | null)?.trim();

    if (!(image instanceof File) || image.size === 0) {
      return NextResponse.json({ error: "Please upload a photo." }, { status: 400 });
    }
    if (!userPrompt) {
      return NextResponse.json(
        { error: "Please describe the scene you want." },
        { status: 400 }
      );
    }
    const prompt = [MASTER_PROMPT, userPrompt].filter(Boolean).join("\n\n");

    // 4. Spend credits FIRST (atomic). If the user can't afford a generation we
    //    never call OpenAI — the client shows a fixed blurred teaser instead.
    const newBalance = await spendTokens(session.id, CREDITS_PER_GENERATION);
    if (newBalance === null) {
      const tokens = await getUserTokens(session.id);
      return NextResponse.json(
        {
          error: `You need at least ${CREDITS_PER_GENERATION} credits to generate.`,
          insufficientCredits: true,
          tokens,
        },
        { status: 402 }
      );
    }

    // 5. Generate. If anything fails, refund the credits we just spent.
    try {
      // Match the output aspect ratio to the upload, at medium quality.
      const width = Number(form.get("width")) || 0;
      const height = Number(form.get("height")) || 0;

      // Optional extra reference images (e.g. a specific car to match).
      const referenceImages = form
        .getAll("referenceImages")
        .filter((f): f is File => f instanceof File && f.size > 0);

      const callOpenAI = (model: string) => {
        const openaiForm = new FormData();
        openaiForm.append("model", model);
        // Input images go in `image[]`: the user's photo first, then any references.
        openaiForm.append("image[]", image, image.name || "self.png");
        referenceImages.forEach((ref, i) =>
          openaiForm.append("image[]", ref, ref.name || `ref-${i}.png`)
        );
        openaiForm.append("prompt", prompt);
        openaiForm.append("size", pickSize(width, height));
        openaiForm.append("quality", "medium");
        openaiForm.append("n", "1");

        return fetch("https://api.openai.com/v1/images/edits", {
          method: "POST",
          headers: { Authorization: `Bearer ${apiKey}` },
          body: openaiForm,
        });
      };

      // Try each model until one is available to this API key.
      let openaiRes: Response | null = null;
      let message = "Image generation failed. Please try again.";
      for (const model of IMAGE_MODELS) {
        openaiRes = await callOpenAI(model);
        if (openaiRes.ok) break;

        const detail = await openaiRes.text();
        console.error(`OpenAI image generation failed (${model}):`, detail);
        let code = "";
        try {
          const parsed = JSON.parse(detail);
          if (parsed?.error?.message) message = parsed.error.message;
          code = parsed?.error?.code ?? "";
        } catch {
          /* keep default message */
        }
        const modelUnavailable =
          code === "model_not_found" ||
          /does not exist|do not have access|must be verified/i.test(message);
        if (!modelUnavailable) break;
      }

      if (!openaiRes?.ok) {
        throw new Error(message);
      }

      const data = (await openaiRes.json()) as {
        data?: { b64_json?: string; url?: string }[];
      };
      const result = data.data?.[0];
      const imageData = result?.b64_json
        ? `data:image/png;base64,${result.b64_json}`
        : result?.url;

      if (!imageData) throw new Error("No image was returned. Please try again.");

      // Save it to the user's history so it survives a refresh. The user has
      // already paid, so if saving fails we still return the image itself.
      try {
        const { data: bytes, contentType } = await toStorableImage(result ?? {});
        const saved = await saveGeneration({
          userId: session.id,
          prompt: userPrompt,
          image: bytes,
          contentType,
        });
        return NextResponse.json({
          image: saved.imageUrl,
          generation: saved,
          unlocked: true,
          tokens: newBalance,
        });
      } catch (saveError) {
        console.error("Failed to save generated image:", saveError);
        return NextResponse.json({ image: imageData, unlocked: true, tokens: newBalance });
      }
    } catch (genError) {
      // Refund the credits since the generation didn't succeed.
      const tokens = await addTokens(session.id, CREDITS_PER_GENERATION, "refund");
      return NextResponse.json(
        { error: (genError as Error).message || "Image generation failed.", tokens },
        { status: 502 }
      );
    }
  } catch (error) {
    console.error("Generate route error:", error);
    return NextResponse.json(
      { error: "Something went wrong while generating your image." },
      { status: 500 }
    );
  }
}
