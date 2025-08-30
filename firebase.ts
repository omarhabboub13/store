// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyB3b8fxqSAufV5Wd4iPIU08Z58e-ChN76A",
  authDomain: "store-6fbfe.firebaseapp.com",
  projectId: "store-6fbfe",
  storageBucket: "store-6fbfe.firebasestorage.app",
  messagingSenderId: "265982706514",
  appId: "1:265982706514:web:4953ea5f7c0a0b4f80308b",
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
