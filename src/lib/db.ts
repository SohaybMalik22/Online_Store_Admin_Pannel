import { MongoClient, type Db } from "mongodb";

/**
 * One client per process, reused across hot reloads. Next's dev server
 * re-evaluates modules on every change, so without the global stash you leak a
 * connection pool per edit and Atlas M0 (500 connection cap) starts refusing.
 *
 * The URI is stashed alongside it: editing MONGODB_URI in .env.local makes Next
 * reload the env but does not restart the process, so a cache keyed only on
 * "have we connected" would keep using the old cluster and fail with a
 * confusing DNS error against a host you already replaced.
 */
const globalForMongo = globalThis as unknown as {
  _mongoClient?: MongoClient;
  _mongoClientPromise?: Promise<MongoClient>;
  _mongoUri?: string;
};

function uri(): string {
  const value = process.env.MONGODB_URI;
  if (!value) throw new Error("MONGODB_URI is not set — copy .env.local.example");
  return value;
}

export function getClientPromise(): Promise<MongoClient> {
  const current = uri();

  if (globalForMongo._mongoClientPromise && globalForMongo._mongoUri === current) {
    return globalForMongo._mongoClientPromise;
  }

  // URI changed (or first call) — drop the stale pool before opening a new one.
  if (globalForMongo._mongoClient) {
    void globalForMongo._mongoClient.close().catch(() => {});
  }

  const client = new MongoClient(current, {
    // M0 is small; a wide pool buys nothing and burns the connection cap.
    maxPoolSize: 5,
    serverSelectionTimeoutMS: 8000,
  });
  globalForMongo._mongoClient = client;
  globalForMongo._mongoUri = current;
  globalForMongo._mongoClientPromise = client.connect().catch((err) => {
    // Don't cache a rejected promise, or every later request reuses the failure
    // even after the config is fixed.
    globalForMongo._mongoClientPromise = undefined;
    globalForMongo._mongoUri = undefined;
    throw err;
  });
  return globalForMongo._mongoClientPromise;
}

export async function getDb(): Promise<Db> {
  const client = await getClientPromise();
  return client.db(process.env.MONGODB_DB || "sonia_zari");
}
