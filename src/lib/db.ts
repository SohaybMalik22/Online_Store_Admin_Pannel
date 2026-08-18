import { MongoClient, type Db } from "mongodb";

/**
 * One client per process, reused across hot reloads. Next's dev server
 * re-evaluates modules on every change, so without the global stash you leak a
 * connection pool per edit and Atlas M0 (500 connection cap) starts refusing.
 */
const globalForMongo = globalThis as unknown as {
  _mongoClient?: MongoClient;
  _mongoClientPromise?: Promise<MongoClient>;
};

function uri() {
  const value = process.env.MONGODB_URI;
  if (!value) throw new Error("MONGODB_URI is not set — copy .env.local.example");
  return value;
}

export function getClientPromise(): Promise<MongoClient> {
  if (!globalForMongo._mongoClientPromise) {
    const client = new MongoClient(uri(), {
      // M0 is small; a wide pool buys nothing and burns the connection cap.
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 8000,
    });
    globalForMongo._mongoClient = client;
    globalForMongo._mongoClientPromise = client.connect();
  }
  return globalForMongo._mongoClientPromise;
}

export async function getDb(): Promise<Db> {
  const client = await getClientPromise();
  return client.db(process.env.MONGODB_DB || "sonia_zari");
}
