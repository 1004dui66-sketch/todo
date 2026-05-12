import { beforeEach, describe, expect, it, vi } from "vitest";

import { createFirebaseTodoRepository } from "@/features/todos/repositories/firebase-todo.repository";

const firestoreMocks = vi.hoisted(() => ({
  addDocMock: vi.fn(),
  getDocsMock: vi.fn(),
  getDocMock: vi.fn(),
  updateDocMock: vi.fn(),
  deleteDocMock: vi.fn(),
  collectionMock: vi.fn(() => "todos-collection"),
  docMock: vi.fn((_db, _name, id: string) => ({ id })),
  queryMock: vi.fn(() => "todos-query"),
  orderByMock: vi.fn(),
  whereMock: vi.fn(),
}));
const authMocks = vi.hoisted(() => ({
  getAuthMock: vi.fn(() => ({ currentUser: { uid: "user-1" } })),
}));

vi.mock("firebase/firestore", () => ({
  addDoc: firestoreMocks.addDocMock,
  collection: firestoreMocks.collectionMock,
  deleteDoc: firestoreMocks.deleteDocMock,
  doc: firestoreMocks.docMock,
  getDocs: firestoreMocks.getDocsMock,
  getDoc: firestoreMocks.getDocMock,
  getFirestore: vi.fn(() => ({ firestore: true })),
  orderBy: firestoreMocks.orderByMock,
  query: firestoreMocks.queryMock,
  updateDoc: firestoreMocks.updateDocMock,
  where: firestoreMocks.whereMock,
}));

vi.mock("firebase/auth", () => ({
  getAuth: authMocks.getAuthMock,
}));

vi.mock("@/lib/firebase/client", () => ({
  initializeFirebaseApp: vi.fn(() => ({ app: true })),
}));

describe("firebaseTodoRepository", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("todo를 생성하면 firebase 문서 id를 반환한다", async () => {
    firestoreMocks.addDocMock.mockResolvedValueOnce({ id: "firebase-id-1" });
    const repository = createFirebaseTodoRepository();

    const created = await repository.create({ title: "Firebase 연동" });

    expect(created.id).toBe("firebase-id-1");
    expect(created.title).toBe("Firebase 연동");
    expect(firestoreMocks.addDocMock).toHaveBeenCalledTimes(1);
  });

  it("list는 createdAt 기준 오름차순으로 반환한다", async () => {
    firestoreMocks.getDocsMock.mockResolvedValueOnce({
      docs: [
        {
          id: "2",
          data: () => ({ title: "b", completed: false, createdAt: 20 }),
        },
        {
          id: "1",
          data: () => ({ title: "a", completed: false, createdAt: 10 }),
        },
      ],
    });
    const repository = createFirebaseTodoRepository();

    const todos = await repository.list();

    expect(todos.map((todo) => todo.id)).toEqual(["1", "2"]);
    expect(firestoreMocks.whereMock).toHaveBeenCalledWith("userId", "==", "user-1");
    expect(firestoreMocks.orderByMock).toHaveBeenCalledWith("createdAt");
  });

  it("toggle은 완료 상태를 반전해서 저장한다", async () => {
    firestoreMocks.getDocMock.mockResolvedValueOnce({
      id: "1",
      exists: () => true,
      data: () => ({ title: "todo", completed: false, createdAt: 1, userId: "user-1" }),
    });
    const repository = createFirebaseTodoRepository();

    const updated = await repository.toggle("1");

    expect(updated?.completed).toBe(true);
    expect(firestoreMocks.updateDocMock).toHaveBeenCalledWith(
      { id: "1" },
      { completed: true },
    );
  });

  it("remove는 문서를 삭제한다", async () => {
    firestoreMocks.getDocMock.mockResolvedValueOnce({
      id: "1",
      exists: () => true,
      data: () => ({ title: "todo", completed: false, createdAt: 1, userId: "user-1" }),
    });
    firestoreMocks.deleteDocMock.mockResolvedValueOnce(undefined);
    const repository = createFirebaseTodoRepository();

    await repository.remove("1");

    expect(firestoreMocks.deleteDocMock).toHaveBeenCalledWith({ id: "1" });
  });
});
