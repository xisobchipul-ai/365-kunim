
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import {
  getFirestore,
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyComoIXNVLa4xxVhni8xRdltGAJIN4m18Q",
  authDomain: "kunim-e5e77.firebaseapp.com",
  projectId: "kunim-e5e77",
  storageBucket: "kunim-e5e77.firebasestorage.app",
  messagingSenderId: "969325598410",
  appId: "1:969325598410:web:2755f28cefd5e37da9c633",
  measurementId: "G-E0WBKQE94F"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

window.firebaseServices = {
  auth,
  db,

  signInWithGoogle: () =>
    signInWithPopup(auth, provider),

  signOutFromGoogle: () =>
    signOut(auth),

  onAuthStateChanged: (callback) =>
    onAuthStateChanged(auth, callback),

  loadEntries: async (uid) => {
    const ref = collection(db, "users", uid, "entries");
    const snapshot = await getDocs(ref);

    const result = {};

    snapshot.forEach((item) => {
      result[item.id] = item.data();
    });

    return result;
  },

  saveEntry: async (uid, date, entry) => {
    const ref = doc(db, "users", uid, "entries", date);
    await setDoc(ref, entry);
  },

  deleteEntry: async (uid, date) => {
    const ref = doc(db, "users", uid, "entries", date);
    await deleteDoc(ref);
  }
};

console.log("365-kunim Firebase tayyor!");
