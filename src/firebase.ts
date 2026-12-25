import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// This web config is meant to be public. Firestore rules protect the data.
const app = initializeApp({
  apiKey: "AIzaSyBj3yHBjJHOboGKq6fMBQT2-VsBzBK2HxU",
  authDomain: "nutrifact-35c98.firebaseapp.com",
  projectId: "nutrifact-35c98",
  storageBucket: "nutrifact-35c98.firebasestorage.app",
  messagingSenderId: "387316583593",
  appId: "1:387316583593:web:f80fcac65018cd078cedb8",
});

export const db = getFirestore(app);
