import { initializeApp, getApps, getApp } from "firebase/app";
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  User as FirebaseUser
} from "firebase/auth";
import { getFirestore, collection, doc, getDoc, setDoc, updateDoc, getDocs, onSnapshot } from "firebase/firestore";
import appletConfig from "../../firebase-applet-config.json";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: appletConfig.apiKey,
  authDomain: "enhanced-entity-9c9s2.firebaseapp.com",
  projectId: "enhanced-entity-9c9s2",
  storageBucket: appletConfig.storageBucket || "enhanced-entity-9c9s2.firebasestorage.app",
  messagingSenderId: appletConfig.messagingSenderId || "188558204349",
  appId: appletConfig.appId,
};

// Initialize Firebase and Auth
export const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();

// Initialize Firestore Database
export const db = (appletConfig as any).firestoreDatabaseId
  ? getFirestore(app, (appletConfig as any).firestoreDatabaseId)
  : getFirestore(app);

// Sign in function
export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, provider);
    console.log("Successfully signed in:", result.user.displayName);
    return result;
  } catch (error) {
    console.error("Authentication failed:", error);
    throw error;
  }
};

// Sign out function
export const logOut = async () => {
  await signOut(auth);
};

// Monitoring authentication state
onAuthStateChanged(auth, (user) => {
  if (user) {
    // User is signed in
    console.log("User UID:", user.uid);
    console.log("User Email:", user.email);
  } else {
    // User is signed out
    console.log("No user signed in.");
  }
});

// Re-export helpers
export {
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  getDocs,
  onSnapshot
};
export type { FirebaseUser };
