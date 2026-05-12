import {
  createTodo,
  isValidTodoTitle,
  sortByCreatedAt,
} from "@/features/todos/todo.model";
import type {
  CreateTodoInput,
  Todo,
  TodoRepository,
} from "@/features/todos/todo.types";

const STORAGE_KEY = "todos:v1";

const parseTodos = (raw: string | null): Todo[] => {
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw) as unknown;

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(
      (item): item is Todo =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as Todo).id === "string" &&
        typeof (item as Todo).title === "string" &&
        typeof (item as Todo).completed === "boolean" &&
        typeof (item as Todo).createdAt === "number",
    );
  } catch {
    return [];
  }
};

const readTodos = (): Todo[] => {
  if (typeof window === "undefined") {
    return [];
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  return sortByCreatedAt(parseTodos(raw));
};

const writeTodos = (todos: Todo[]): void => {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
};

export const createLocalStorageTodoRepository = (): TodoRepository => {
  const list = async (): Promise<Todo[]> => readTodos();

  const create = async (input: CreateTodoInput): Promise<Todo> => {
    if (!isValidTodoTitle(input.title)) {
      throw new Error("Todo title must not be empty.");
    }

    const next = createTodo(input.title);
    const current = readTodos();
    writeTodos(sortByCreatedAt([...current, next]));

    return next;
  };

  const toggle = async (id: string): Promise<Todo | null> => {
    const current = readTodos();
    let updated: Todo | null = null;

    const next = current.map((todo) => {
      if (todo.id !== id) {
        return todo;
      }

      updated = { ...todo, completed: !todo.completed };
      return updated;
    });

    writeTodos(next);
    return updated;
  };

  const remove = async (id: string): Promise<void> => {
    const current = readTodos();
    const next = current.filter((todo) => todo.id !== id);
    writeTodos(next);
  };

  return { list, create, toggle, remove };
};

export const localStorageTodoStorageKey = STORAGE_KEY;
