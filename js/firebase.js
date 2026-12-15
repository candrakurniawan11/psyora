
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import { getDatabase } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

// KONFIGURASI FIREBASE PSYORA KELAS 16
const firebaseConfig = {
    apiKey: "AIzaSyANnZHNxcP70V1pHgWYfkRSsTcwM08uEM0",
    authDomain: "psyora-kel16.firebaseapp.com",
    databaseURL: "https://psyora-kel16-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "psyora-kel16",
    storageBucket: "psyora-kel16.firebasestorage.app",
    messagingSenderId: "1038401406253",
    appId: "1:1038401406253:web:2632b7e6006d320c743fa4"
};

// INISIALISASI FIREBASE
const app = initializeApp(firebaseConfig);

// FIREBASE AUTHENTICATION
export const auth = getAuth(app);

// FIREBASE REALTIME DATABASE
export const db = getDatabase(app);

console.log("PSYORA berhasil terhubung ke Firebase Kelas 16.");
