import { beforeEach, describe, expect, it, vi } from "vitest";

import { ensureAnonymousAuth } from "@/lib/firebase/auth";

const authMocks = vi.hoisted(() => ({
  authStateUser: { uid: "anonymous-1" },
  currentUser: null as null | { uid: string },
  signInAnonymouslyMock: vi.fn(),
}));

vi.mock("@/lib/firebase/client", () => ({
  initializeFirebaseApp: vi.fn(() => ({ app: true })),
}));

vi.mock("firebase/auth", () => ({
  getAuth: vi.fn(() => ({ currentUser: authMocks.currentUser })),
  signInAnonymously: authMocks.signInAnonymouslyMock,
  onAuthStateChanged: vi.fn((_auth, callback: (user: { uid: string } | null) => void) => {
    callback(authMocks.authStateUser);
    return vi.fn();
  }),
}));

describe("ensureAnonymousAuth", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    authMocks.currentUser = null;
    authMocks.authStateUser = { uid: "anonymous-1" };
  });

  it("이미 로그인된 사용자가 있으면 그대로 반환한다", async () => {
    authMocks.currentUser = { uid: "existing-user" };

    const user = await ensureAnonymousAuth();

    expect(user.uid).toBe("existing-user");
    expect(authMocks.signInAnonymouslyMock).not.toHaveBeenCalled();
  });

  it("로그인 상태가 없으면 익명 로그인을 수행한다", async () => {
    authMocks.signInAnonymouslyMock.mockResolvedValueOnce(undefined);

    const user = await ensureAnonymousAuth();

    expect(authMocks.signInAnonymouslyMock).toHaveBeenCalledTimes(1);
    expect(user.uid).toBe("anonymous-1");
  });
});
