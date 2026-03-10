import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, GithubAuthProvider } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDGXa3Nyfh6-oUkE5N12WkSKypjsOeqXFo",
  authDomain: "devswapfb.firebaseapp.com",
  projectId: "devswapfb",
  storageBucket: "devswapfb.firebasestorage.app",
  messagingSenderId: "640008751444",
  appId: "1:640008751444:web:83d3a225dd2fd3e4c1a0c1"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export { signInWithEmailAndPassword, createUserWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, GithubAuthProvider };
