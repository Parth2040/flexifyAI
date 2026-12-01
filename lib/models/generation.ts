import { Binary, Collection, ObjectId } from "mongodb";
import { getMongoClient } from "@/lib/db";

/**
 * Generated images, one document per successful generation, owned by a user.
 *
 * The image bytes live in the document itself (as a compressed JPEG, a few
 * hundred KB — well under MongoDB's 16 MB document limit). They are never sent
 * in list queries; the browser loads each one through the auth-checked
 * GET /api/generations/[id]/image route, so images stay private to their owner.
 */
export interface GenerationDoc {
  _id?: ObjectId;
  userId: ObjectId;
  /** The user's own prompt (without the master prompt). */
  prompt: string;
  image: Binary;
  contentType: string;
  createdAt: Date;
}

/** What the client sees — metadata plus a URL to fetch the image from. */
export interface GenerationSummary {
  id: string;
  imageUrl: string;
  prompt: string;
  createdAt: Date;
}

const GENERATIONS_COLLECTION = "generations";

let indexEnsured = false;

async function getGenerationsCollection(): Promise<Collection<GenerationDoc>> {
  const client = await getMongoClient();
  const col = client.db().collection<GenerationDoc>(GENERATIONS_COLLECTION);
  if (!indexEnsured) {
    try {
      await col.createIndex({ userId: 1, createdAt: -1 });
    } catch {
      /* non-fatal */
    }
    indexEnsured = true;
  }
  return col;
}

function toObjectId(id: string): ObjectId | null {
  return ObjectId.isValid(id) ? new ObjectId(id) : null;
}

export function generationImageUrl(id: string): string {
  return `/api/generations/${id}/image`;
}

/** Save a generated image for a user. Returns the new generation's summary. */
export async function saveGeneration(entry: {
  userId: string;
  prompt: string;
  image: Buffer;
  contentType: string;
}): Promise<GenerationSummary> {
  const userId = toObjectId(entry.userId);
  if (!userId) throw new Error(`Invalid user id: ${entry.userId}`);
  const col = await getGenerationsCollection();
  const createdAt = new Date();
  const { insertedId } = await col.insertOne({
    userId,
    prompt: entry.prompt,
    image: new Binary(entry.image),
    contentType: entry.contentType,
    createdAt,
  });
  const id = insertedId.toString();
  return { id, imageUrl: generationImageUrl(id), prompt: entry.prompt, createdAt };
}

/** A user's generated images, newest first (metadata only — no image bytes). */
export async function getUserGenerations(
  userId: string,
  limit = 100
): Promise<GenerationSummary[]> {
  const _id = toObjectId(userId);
  if (!_id) return [];
  const col = await getGenerationsCollection();
  const docs = await col
    .find({ userId: _id }, { projection: { image: 0 } })
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray();
  return docs.map((d) => {
    const id = d._id!.toString();
    return { id, imageUrl: generationImageUrl(id), prompt: d.prompt, createdAt: d.createdAt };
  });
}

/** One generation's image bytes — only if it belongs to `userId`. */
export async function getGenerationImage(
  userId: string,
  generationId: string
): Promise<{ data: Buffer; contentType: string } | null> {
  const uid = toObjectId(userId);
  const gid = toObjectId(generationId);
  if (!uid || !gid) return null;
  const col = await getGenerationsCollection();
  const doc = await col.findOne(
    { _id: gid, userId: uid },
    { projection: { image: 1, contentType: 1 } }
  );
  if (!doc) return null;
  return { data: Buffer.from(doc.image.buffer), contentType: doc.contentType };
}
