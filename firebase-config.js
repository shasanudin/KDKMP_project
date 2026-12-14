// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDsbQ3b_V7dnJnWxREQ8WRdd-JG71PxTOU",
  authDomain: "kdkmp-f5e2c.firebaseapp.com",
  projectId: "kdkmp-f5e2c",
  storageBucket: "kdkmp-f5e2c.firebasestorage.app",
  messagingSenderId: "179996552043",
  appId: "1:179996552043:web:ce8f85b2e685c929b07a2e",
  measurementId: "G-RF29CM6XJ3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
