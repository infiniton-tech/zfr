import mongoose from "mongoose";
import fs from "fs";
import path from "path";
import { PHASE_PRODUCTION_BUILD } from "next/constants";

if (!process.env.MONGODB_URI) {
  try {
    const envLocalPath = path.resolve(process.cwd(), ".env.local");
    if (fs.existsSync(envLocalPath)) {
      const content = fs.readFileSync(envLocalPath, "utf8");
      for (const line of content.split("\n")) {
        const match = line.match(/^\s*([^#=]+)\s*=\s*(.*)\s*$/);
        if (match) {
          const key = match[1].trim();
          let value = match[2].trim();
          if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
            value = value.slice(1, -1);
          }
          process.env[key] = value;
        }
      }
    }
  } catch (e) {
    console.warn("Failed to load .env.local in db.ts:", e);
  }
}

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/zfr-ecommerce";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongoose: MongooseCache | undefined;
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

export async function connectDB(): Promise<typeof mongoose> {
  if (cached!.conn) {
    return cached!.conn;
  }

  // Preview builds have no database. Waiting 30s per attempt on a localhost that
  // is not there can exceed the build's 60s page limit, so fail at once.
  if (!process.env.MONGODB_URI && process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD) {
    throw new Error("MONGODB_URI is not set for this build");
  }

  if (!cached!.promise) {
    const opts = {
      bufferCommands: false,
    };
    cached!.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      console.log("MongoDB connected successfully");
      return mongoose;
    });
  }

  try {
    cached!.conn = await cached!.promise;
  } catch (error) {
    // Let the next request retry instead of reusing the failed attempt
    cached!.promise = null;
    throw error;
  }
  return cached!.conn;
}
