import { getAuth, onAuthStateChanged, signInAnonymously, type User } from "firebase/auth";

import { initializeFirebaseApp } from "@/lib/firebase/client";

const waitForAuthState = (): Promise<User | null> =>
  new Promise((resolve) => {
    const app = initializeFirebaseApp();
    const auth = getAuth(app);
    let unsubscribe = (): void => {};
    unsubscribe = onAuthStateChanged(auth, (user) => {
      unsubscribe();
      resolve(user);
    });
  });

export const ensureAnonymousAuth = async (): Promise<User> => {
  const app = initializeFirebaseApp();
  const auth = getAuth(app);
  const currentUser = auth.currentUser;
  if (currentUser) {
    return currentUser;
  }

  await signInAnonymously(auth);
  const signedInUser = await waitForAuthState();
  if (!signedInUser) {
    throw new Error("Anonymous sign-in failed.");
  }

  return signedInUser;
};
