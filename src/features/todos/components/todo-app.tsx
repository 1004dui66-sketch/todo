"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import { isValidTodoTitle } from "@/features/todos/todo.model";
import { useTodos } from "@/features/todos/hooks/use-todos";
import type { TodoFilter } from "@/features/todos/todo.types";

const filters: { key: TodoFilter; label: string }[] = [
  { key: "all", label: "전체" },
  { key: "active", label: "진행중" },
  { key: "completed", label: "완료" },
];

export const TodoApp = () => {
  const [title, setTitle] = useState<string>("");
  const { filteredTodos, filter, setFilter, addTodo, toggleTodo, removeTodo } =
    useTodos();

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isValidTodoTitle(title)) {
      return;
    }

    await addTodo(title);
    setTitle("");
  };

  return (
    <section className="rounded-xl bg-white p-5 shadow-sm">
      <h1 className="mb-4 text-2xl font-semibold">To-do List</h1>

      <form onSubmit={onSubmit} className="mb-4 flex gap-2">
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className="flex-1 rounded-md border border-zinc-300 px-3 py-2"
          placeholder="할 일을 입력하세요"
        />
        <button
          type="submit"
          className="rounded-md bg-zinc-900 px-3 py-2 text-white"
        >
          추가
        </button>
      </form>

      <div className="mb-4 flex gap-2">
        {filters.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setFilter(item.key)}
            className={`rounded-md px-3 py-1 text-sm ${
              filter === item.key
                ? "bg-zinc-900 text-white"
                : "bg-zinc-100 text-zinc-700"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <ul className="space-y-2">
        {filteredTodos.map((todo) => (
          <li
            key={todo.id}
            className="flex items-center justify-between rounded-md border border-zinc-200 p-3"
          >
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => void toggleTodo(todo.id)}
              />
              <span className={todo.completed ? "text-zinc-400 line-through" : ""}>
                {todo.title}
              </span>
            </label>
            <button
              type="button"
              onClick={() => void removeTodo(todo.id)}
              className="rounded-md px-2 py-1 text-sm text-red-600 hover:bg-red-50"
            >
              삭제
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
};
