"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { matchesFilter } from "@/features/todos/todo.model";
import { createFirebaseTodoRepository } from "@/features/todos/repositories/firebase-todo.repository";
import { createLocalStorageTodoRepository } from "@/features/todos/repositories/local-storage-todo.repository";
import type { Todo, TodoFilter, TodoRepository } from "@/features/todos/todo.types";
import { ensureAnonymousAuth } from "@/lib/firebase/auth";
import { isFirebaseConfigured } from "@/lib/firebase/client";

type UseTodosResult = {
  todos: Todo[];
  filteredTodos: Todo[];
  filter: TodoFilter;
  setFilter: (next: TodoFilter) => void;
  addTodo: (title: string) => Promise<void>;
  toggleTodo: (id: string) => Promise<void>;
  removeTodo: (id: string) => Promise<void>;
};

export const useTodos = (repository?: TodoRepository): UseTodosResult => {
  const repositoryRef = useRef<TodoRepository | null>(repository ?? null);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<TodoFilter>("all");

  useEffect(() => {
    let isMounted = true;
    const initialize = async (): Promise<void> => {
      if (repositoryRef.current) {
        const listed = await repositoryRef.current.list();
        if (isMounted) {
          setTodos(listed);
        }
        return;
      }

      if (isFirebaseConfigured()) {
        await ensureAnonymousAuth();
        repositoryRef.current = createFirebaseTodoRepository();
      } else {
        repositoryRef.current = createLocalStorageTodoRepository();
      }

      const listed = await repositoryRef.current.list();
      if (isMounted) {
        setTodos(listed);
      }
    };

    void initialize();
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredTodos = useMemo(
    () => todos.filter((todo) => matchesFilter(todo, filter)),
    [todos, filter],
  );

  const addTodo = async (title: string): Promise<void> => {
    const targetRepository = repositoryRef.current;
    if (!targetRepository) {
      return;
    }

    const created = await targetRepository.create({ title });
    setTodos((prev) => [...prev, created]);
  };

  const toggleTodo = async (id: string): Promise<void> => {
    const targetRepository = repositoryRef.current;
    if (!targetRepository) {
      return;
    }

    const updated = await targetRepository.toggle(id);

    if (!updated) {
      return;
    }

    setTodos((prev) => prev.map((todo) => (todo.id === id ? updated : todo)));
  };

  const removeTodo = async (id: string): Promise<void> => {
    const targetRepository = repositoryRef.current;
    if (!targetRepository) {
      return;
    }

    await targetRepository.remove(id);
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  };

  return {
    todos,
    filteredTodos,
    filter,
    setFilter,
    addTodo,
    toggleTodo,
    removeTodo,
  };
};
