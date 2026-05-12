import { TodoApp } from "@/features/todos/components/todo-app";

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-50 py-10 text-zinc-900">
      <main className="mx-auto w-full max-w-2xl px-4">
        <TodoApp />
      </main>
    </div>
  );
}
