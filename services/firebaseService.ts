
import { initializeApp } from 'firebase/app';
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

// Function to initialize and get the Firestore instance.
// This ensures initialization happens only once and only when needed.
function getDb() {
  if (!db && isFirebaseConfigured) {
    initializeApp(firebaseConfig);
    db = getFirestore();
  }
  return db;
}

// We'll use a single document to store the entire state of our app
// This is simple and effective for this app's scale.
// The document reference is now retrieved via a function to ensure db is initialized.
const getAppStateDocRef = () => {
    const firestore = getDb();
    if (!firestore) {
        // This case is handled by the UI showing the setup screen,
        // but it's good practice to have a safeguard.
        throw new Error("Firebase is not configured. Cannot get document reference.");
    }
    return doc(firestore, 'movieNight', 'appState');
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
  if (!isFirebaseConfigured) return; // Early exit if not configured.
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
  if (!isFirebaseConfigured) {
      // If firebase is not configured, do nothing and return a no-op unsubscribe function.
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
