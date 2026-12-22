import { seedDatabase } from "@/mocks/seed";
import { isMockMode } from "@/mocks/mode";
import type { MockDatabase, UserRow } from "@/mocks/tables";

// The shared in-memory database behind every module in mock mode. It lives in the server's memory,
// so a change made on one screen shows on all of them, and everything resets when the server stops.
// On globalThis: Next.js loads pages, actions and route handlers separately, and they must share it.
const globalStore = globalThis as typeof globalThis & { hisMockDatabase?: MockDatabase };

// The api.ts of each Phase 2 module reads and writes through this until its endpoints exist.
export function getMockDatabase(): MockDatabase {
  if (!isMockMode) {
    throw new Error("This screen has no backend endpoint yet. Start the app with `npm run mock` to use made-up data.");
  }
  globalStore.hisMockDatabase ??= seedDatabase(new Date());
  return globalStore.hisMockDatabase;
}

export function getNextId(rows: { id: number }[]): number {
  return rows.reduce((highest, row) => Math.max(highest, row.id), 0) + 1;
}

// A foreign key always points at a user, so a missing one is a bug, not a case to handle.
export function findUser(userId: number): UserRow {
  const user = getMockDatabase().users.find((row) => row.id === userId);
  if (!user) throw new Error(`No user ${userId} in the mock database`);
  return user;
}

// Keeps an uploaded file and returns the key it is served under (/mock-files/<key>).
export async function storeMockFile(file: File): Promise<string> {
  const key = `${crypto.randomUUID()}.${file.name.split(".").at(-1)?.toLowerCase() ?? "bin"}`;
  getMockDatabase().stored_files.set(key, { bytes: new Uint8Array(await file.arrayBuffer()), mimeType: file.type });
  return key;
}

export function getMockFileUrl(key: string | null): string | null {
  return key ? `/mock-files/${key}` : null;
}
