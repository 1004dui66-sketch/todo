import type {
  CreateTodoInput,
  Todo,
  TodoRepository,
} from "@/features/todos/todo.types";
import { initializeFirebaseApp } from "@/lib/firebase/client";
import { isValidTodoTitle, sortByCreatedAt } from "@/features/todos/todo.model";
import { getAuth } from "firebase/auth";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  orderBy,
  query,
  updateDoc,
  where,
  type QueryDocumentSnapshot,
} from "firebase/firestore";

export const createFirebaseTodoRepository = (): TodoRepository => {
  const app = initializeFirebaseApp();
  const auth = getAuth(app);
  const firestore = getFirestore(app);
  const todosCollection = collection(firestore, "todos");
  const getRequiredUserId = (): string => {
    const userId = auth.currentUser?.uid;
    if (!userId) {
      throw new Error("Authentication is required.");
    }

    return userId;
  };

  const mapDocToTodo = (snapshot: QueryDocumentSnapshot): Todo => {
    const data = snapshot.data();

    return {
      id: snapshot.id,
      title: typeof data.title === "string" ? data.title : "",
      completed: data.completed === true,
      createdAt:
        typeof data.createdAt === "number" ? data.createdAt : Date.now(),
    };
  };

  return {
    list: async (): Promise<Todo[]> => {
      const userId = getRequiredUserId();
      const snapshots = await getDocs(
        query(
          todosCollection,
          where("userId", "==", userId),
          orderBy("createdAt"),
        ),
      );
      return sortByCreatedAt(snapshots.docs.map(mapDocToTodo));
    },
    create: async (input: CreateTodoInput): Promise<Todo> => {
      const normalizedTitle = input.title.trim();
      if (!isValidTodoTitle(normalizedTitle)) {
        throw new Error("Todo title must not be empty.");
      }

      const createdAt = Date.now();
      const createdRef = await addDoc(todosCollection, {
        title: normalizedTitle,
        completed: false,
        createdAt,
        userId: getRequiredUserId(),
      });

      return {
        id: createdRef.id,
        title: normalizedTitle,
        completed: false,
        createdAt,
      };
    },
    toggle: async (id: string): Promise<Todo | null> => {
      const todoRef = doc(firestore, "todos", id);
      const current = await getDoc(todoRef);
      if (!current.exists()) {
        return null;
      }

      const todo = mapDocToTodo(current);
      const userId = getRequiredUserId();
      if (current.data().userId !== userId) {
        return null;
      }
      const updated = { ...todo, completed: !todo.completed };
      await updateDoc(todoRef, { completed: updated.completed });

      return updated;
    },
    remove: async (id: string): Promise<void> => {
      const userId = getRequiredUserId();
      const todoRef = doc(firestore, "todos", id);
      const current = await getDoc(todoRef);
      if (!current.exists()) {
        return;
      }

      if (current.data().userId !== userId) {
        return;
      }

      await deleteDoc(todoRef);
    },
  };
};
