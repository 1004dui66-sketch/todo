import { beforeEach, describe, expect, it } from "vitest";

import {
  createLocalStorageTodoRepository,
  localStorageTodoStorageKey,
} from "@/features/todos/repositories/local-storage-todo.repository";

type MemoryStorage = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  clear: () => void;
};

const createMemoryStorage = (): MemoryStorage => {
  const memory = new Map<string, string>();

  return {
    getItem: (key) => memory.get(key) ?? null,
    setItem: (key, value) => {
      memory.set(key, value);
    },
    clear: () => {
      memory.clear();
    },
  };
};

describe("localStorageTodoRepository", () => {
  const storage = createMemoryStorage();

  beforeEach(() => {
    Object.defineProperty(globalThis, "window", {
      value: { localStorage: storage },
      configurable: true,
    });
    storage.clear();
  });

  it("todo를 생성하면 localStorage에 저장된다", async () => {
    const repository = createLocalStorageTodoRepository();
    await repository.create({ title: "문서 정리" });

    const saved = storage.getItem(localStorageTodoStorageKey);
    expect(saved).toContain("문서 정리");
  });

  it("toggle 호출 시 completed가 반전된다", async () => {
    const repository = createLocalStorageTodoRepository();
    const created = await repository.create({ title: "테스트 작성" });
    const toggled = await repository.toggle(created.id);

    expect(toggled?.completed).toBe(true);
  });
});
