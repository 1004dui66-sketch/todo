import { describe, expect, it } from "vitest";

import { isValidTodoTitle, matchesFilter } from "@/features/todos/todo.model";
import type { Todo } from "@/features/todos/todo.types";

const baseTodo: Todo = {
  id: "1",
  title: "테스트",
  completed: false,
  createdAt: 1,
};

describe("todo.model", () => {
  it("공백만 입력된 제목은 유효하지 않다", () => {
    expect(isValidTodoTitle("   ")).toBe(false);
  });

  it("active 필터는 미완료 항목만 포함한다", () => {
    expect(matchesFilter(baseTodo, "active")).toBe(true);
    expect(matchesFilter({ ...baseTodo, completed: true }, "active")).toBe(false);
  });
});
