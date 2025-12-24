// Firebase Client SDK configuration
// ⚠️ Replace these values with your actual Firebase project config
// Find it at: Firebase Console → Project Settings → Your Apps → Web App

const firebaseConfig = {
  apiKey: "AIzaSyAONS5eJk9D-MjnAW1AcWk61qlH06PHyGI",
  authDomain: "clothing-invoice.firebaseapp.com",
  projectId: "clothing-invoice",
  storageBucket: "clothing-invoice.firebasestorage.app",
  messagingSenderId: "257392594570",
  appId: "1:257392594570:web:17e98adca887feef68a773"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
