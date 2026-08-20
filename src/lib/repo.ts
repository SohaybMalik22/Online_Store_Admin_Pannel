import { ObjectId, type Filter, type Sort } from "mongodb";
import { getDb } from "./db";

/**
 * Thin typed layer over the collections. Documents come back with `_id` as a
 * plain string so they can cross the server/client boundary — an ObjectId
 * cannot be serialized into a client component.
 */

export type Doc<T> = T & { _id: string; createdAt?: string; updatedAt?: string };

function serialize<T extends Record<string, unknown>>(doc: T): Doc<T> {
  const { _id, createdAt, updatedAt, ...rest } = doc as Record<string, unknown>;
  return {
    ...(rest as T),
    _id: String(_id),
    createdAt: createdAt instanceof Date ? createdAt.toISOString() : undefined,
    updatedAt: updatedAt instanceof Date ? updatedAt.toISOString() : undefined,
  } as Doc<T>;
}

export async function list<T extends Record<string, unknown>>(
  collection: string,
  sort: Sort = { order: 1 },
  filter: Filter<Record<string, unknown>> = {},
): Promise<Doc<T>[]> {
  const db = await getDb();
  const docs = await db.collection(collection).find(filter).sort(sort).toArray();
  return docs.map((d) => serialize(d as Record<string, unknown>)) as Doc<T>[];
}

export async function getOne<T extends Record<string, unknown>>(
  collection: string,
  filter: Filter<Record<string, unknown>>,
): Promise<Doc<T> | null> {
  const db = await getDb();
  const doc = await db.collection(collection).findOne(filter);
  return doc ? (serialize(doc as Record<string, unknown>) as Doc<T>) : null;
}

export async function getById<T extends Record<string, unknown>>(
  collection: string,
  id: string,
): Promise<Doc<T> | null> {
  if (!ObjectId.isValid(id)) return null;
  return getOne<T>(collection, { _id: new ObjectId(id) });
}

export async function insert(
  collection: string,
  doc: Record<string, unknown>,
): Promise<string> {
  const db = await getDb();
  const now = new Date();
  const res = await db
    .collection(collection)
    .insertOne({ ...doc, createdAt: now, updatedAt: now });
  return String(res.insertedId);
}

export async function update(
  collection: string,
  id: string,
  doc: Record<string, unknown>,
): Promise<boolean> {
  if (!ObjectId.isValid(id)) return false;
  const db = await getDb();
  const res = await db
    .collection(collection)
    .updateOne(
      { _id: new ObjectId(id) },
      { $set: { ...doc, updatedAt: new Date() } },
    );
  return res.matchedCount > 0;
}

/** Upsert the settings singleton, which is keyed by a fixed string _id. */
export async function saveSingleton(
  collection: string,
  key: Record<string, unknown>,
  doc: Record<string, unknown>,
): Promise<void> {
  const db = await getDb();
  const now = new Date();
  await db
    .collection(collection)
    .updateOne(
      key,
      { $set: { ...doc, updatedAt: now }, $setOnInsert: { createdAt: now } },
      { upsert: true },
    );
}

export async function remove(collection: string, id: string): Promise<boolean> {
  if (!ObjectId.isValid(id)) return false;
  const db = await getDb();
  const res = await db.collection(collection).deleteOne({ _id: new ObjectId(id) });
  return res.deletedCount > 0;
}

/** Persist a new manual ordering: ids arrive in the order they should display. */
export async function reorder(collection: string, ids: string[]): Promise<void> {
  const db = await getDb();
  const valid = ids.filter((id) => ObjectId.isValid(id));
  if (valid.length === 0) return;
  await db.collection(collection).bulkWrite(
    valid.map((id, i) => ({
      updateOne: {
        filter: { _id: new ObjectId(id) },
        update: { $set: { order: i, updatedAt: new Date() } },
      },
    })),
  );
}

export async function countWhere(
  collection: string,
  filter: Filter<Record<string, unknown>>,
): Promise<number> {
  const db = await getDb();
  return db.collection(collection).countDocuments(filter);
}

export async function slugTaken(
  collection: string,
  slug: string,
  exceptId?: string,
): Promise<boolean> {
  const db = await getDb();
  const filter: Filter<Record<string, unknown>> = { slug };
  if (exceptId && ObjectId.isValid(exceptId)) {
    filter._id = { $ne: new ObjectId(exceptId) };
  }
  return (await db.collection(collection).countDocuments(filter, { limit: 1 })) > 0;
}
