import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDgEk8gY6MITbaueSRli0o2i3iBy7xPPOc",
  authDomain: "erms-5000f.firebaseapp.com",
  databaseURL: "https://erms-5000f-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "erms-5000f",
  storageBucket: "erms-5000f.firebasestorage.app",
  messagingSenderId: "454190239674",
  appId: "1:454190239674:web:085340ad5b0ba5f3225783",
  measurementId: "G-10EKJNEV9V"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

export { app, auth };
