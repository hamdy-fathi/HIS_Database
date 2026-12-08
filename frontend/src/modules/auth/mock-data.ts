import type { Staff } from "@/modules/auth/types";

type MockStaffAccount = Staff & { password: string };

// Mock only: the FastAPI backend will store hashed passwords, never plain text.
export const mockStaffAccounts: MockStaffAccount[] = [
  { id: 1, fullName: "Demo Staff", email: "staff@example.test", password: "password123" },
];

// Session token → staff id. Kept on globalThis so dev hot reloads don't log everyone out.
const globalStore = globalThis as typeof globalThis & { mockSessions?: Map<string, number> };
export const mockSessions = (globalStore.mockSessions ??= new Map<string, number>());
