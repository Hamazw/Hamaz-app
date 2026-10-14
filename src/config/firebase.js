// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAyuVyIUPKjzGPWtFRfkjiF8i6IO8SnfaM",
  authDomain: "hamaz-app.firebaseapp.com",
  projectId: "hamaz-app",
  storageBucket: "hamaz-app.firebasestorage.app",
  messagingSenderId: "907172681801",
  appId: "1:907172681801:web:a228700a8d647310c30798",
  measurementId: "G-THDPFV3GHB"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app); // initialize firestore database
export const storage = getStorage(app);
export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.apiKey !== "");
export default app