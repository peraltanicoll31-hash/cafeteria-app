// firebaseConfig.js
import { initializeApp } from "firebase/app";
import { initializeAuth, getReactNativePersistence, getAuth } from "firebase/auth";
import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCS9j9daWjtocJjRxBqBBxZxChJxWi4Q70",
  authDomain: "cafeteria-app-94b8c.firebaseapp.com",
  projectId: "cafeteria-app-94b8c",
  storageBucket: "cafeteria-app-94b8c.appspot.com",
  messagingSenderId: "930511873506",
  appId: "1:930511873506:web:059e4874a5bd119f3885bb"
};

// Inicia Firebase App
const app = initializeApp(firebaseConfig);

// Inicia Auth con persistencia en AsyncStorage
let auth;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(ReactNativeAsyncStorage),
  });
} catch (e) {
  auth = getAuth(app);
}

export { auth };
export const db = getFirestore(app);
