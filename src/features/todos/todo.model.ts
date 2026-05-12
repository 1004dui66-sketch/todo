import type { Todo, TodoFilter } from "@/features/todos/todo.types";

const normalizeTitle = (value: string): string => value.trim();

export const isValidTodoTitle = (value: string): boolean =>
  normalizeTitle(value).length > 0;

export const createTodo = (title: string): Todo => ({
  id: crypto.randomUUID(),
  title: normalizeTitle(title),
  completed: false,
  createdAt: Date.now(),
});

export const matchesFilter = (todo: Todo, filter: TodoFilter): boolean => {
  if (filter === "active") {
    return !todo.completed;
  }

  if (filter === "completed") {
    return todo.completed;
  }

  return true;
};

export const sortByCreatedAt = (todos: Todo[]): Todo[] =>
  [...todos].sort((a, b) => a.createdAt - b.createdAt);
