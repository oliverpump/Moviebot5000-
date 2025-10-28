import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, doc, onSnapshot, setDoc, Unsubscribe, Firestore } from 'firebase/firestore';
import { firebaseConfig, isFirebaseConfigured } from '../firebaseConfig';
import type { WatchedMovie, Suggestion, Movie } from '../types';

export interface AppData {
  users: string[];
  watchedMovies: WatchedMovie[];
  suggestions: Suggestion[];
  topPicks: Movie[];
  possibilities: Movie[];
  vetoed: Movie[];
}

let db: Firestore | null = null;

// This initialization pattern is robust for environments with hot-reloading.
// It ensures the default app is initialized, then gets the firestore service
// from that default app, which can resolve "service not available" errors.
if (isFirebaseConfigured) {
  try {
    if (getApps().length === 0) {
      // Initialize the default app if it hasn't been initialized yet.
      initializeApp(firebaseConfig);
    }
    // Get the Firestore service for the default app.
    db = getFirestore();
  } catch (error) {
    console.error("Failed to initialize Firebase:", error);
    // db will remain null, and functions will gracefully handle this.
  }
}


// We'll use a single document to store the entire state of our app
// This is simple and effective for this app's scale.
const getAppStateDocRef = () => {
    if (!db) {
        // This case is handled by the UI showing the setup screen,
        // but it's good practice to have a safeguard.
        throw new Error("Firebase is not configured or failed to initialize. Cannot get document reference.");
    }
    return doc(db, 'movieNight', 'appState');
}

// The default state for a new movie night document
const defaultState: AppData = {
  users: ['Alice', 'Bob'],
  watchedMovies: [],
  suggestions: [],
  topPicks: [],
  possibilities: [],
  vetoed: [],
};

// Function to write the entire state to Firestore
// We pass the full state to ensure consistency.
export const updateStateInFirebase = async (newState: Partial<AppData>) => {
  if (!db) {
    console.error("Firebase not initialized. Cannot update state.");
    // We throw an error so the calling function can handle it, e.g., by showing a UI message.
    throw new Error("Firebase service is not available. Check your configuration and network connection.");
  }
  try {
    // Using setDoc with merge: true is like an "upsert" - it creates or updates.
    await setDoc(getAppStateDocRef(), newState, { merge: true });
  } catch (error) {
    console.error("Error updating state in Firebase:", error);
    throw error;
  }
};


// Function to listen for real-time updates
export const onAppStateChange = (callback: (data: AppData) => void): Unsubscribe => {
  if (!db) {
      // If firebase is not configured or init failed, do nothing and return a no-op unsubscribe function.
      return () => {};
  }
  
  try {
    const docRef = getAppStateDocRef();

    return onSnapshot(docRef, async (docSnap) => {
      if (docSnap.exists()) {
        callback(docSnap.data() as AppData);
      } else {
        // Document doesn't exist, so let's create it with the default state
        console.log("No app state found in Firestore. Initializing with default state.");
        await setDoc(docRef, defaultState);
        callback(defaultState);
      }
    }, (error) => {
      console.error("Error listening to app state:", error);
    });
  } catch(error) {
    console.error("Could not set up Firebase listener:", error);
    return () => {};
  }
};
