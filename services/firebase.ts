import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/database';

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAOr0zJA73AsrCIdJpvdwZPz0nqbbOs7zA",
  authDomain: "halogen-welder-457810-e1.firebaseapp.com",
  projectId: "halogen-welder-457810-e1",
  storageBucket: "halogen-welder-457810-e1.firebasestorage.app",
  messagingSenderId: "995799762402",
  appId: "1:995799762402:web:efaea9b00a8378f40de5bb",
  measurementId: "G-ZEWPNWHTBK",
  databaseURL: "https://halogen-welder-457810-e1-default-rtdb.firebaseio.com"
};

// Initialize Firebase, checking if it's already been initialized.
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

export const db = firebase.database();
export const auth = firebase.auth();

/**
 * A promise that resolves when Firebase Auth has initialized and
 * we have a user (either authenticated or anonymous).
 */
export const authReady = new Promise<void>((resolve) => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
        if (user) {
            // We have a user, auth is ready.
            unsubscribe();
            resolve();
        }
        // If user is null, signInAnonymously() will trigger this listener again when it completes.
    });
});

// Sign in anonymously to satisfy database rules
auth.signInAnonymously().catch((error) => {
    console.error("Firebase anonymous sign-in failed:", error.code, error.message);
    alert("Could not connect to the backend service. Some features may not be available.");
});
