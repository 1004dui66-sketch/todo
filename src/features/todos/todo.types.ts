export type Todo = {
  id: string;
  title: string;
  completed: boolean;
  createdAt: number;
};

export type TodoFilter = "all" | "active" | "completed";

export type CreateTodoInput = {
  title: string;
};

export type TodoRepository = {
  list: () => Promise<Todo[]>;
  create: (input: CreateTodoInput) => Promise<Todo>;
  toggle: (id: string) => Promise<Todo | null>;
  remove: (id: string) => Promise<void>;
};
