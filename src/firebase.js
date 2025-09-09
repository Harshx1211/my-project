// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCGeYwFX0ZJm_RM3l56hbEJeef3ZhY4ncI",
  authDomain: "smart-x-timetable.firebaseapp.com",
  projectId: "smart-x-timetable",
  storageBucket: "smart-x-timetable.firebasestorage.app",
  messagingSenderId: "207485894566",
  appId: "1:207485894566:web:65842576d4abb012e31967"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
