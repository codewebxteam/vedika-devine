import { initializeApp, getApps, getApp } from "firebase/app";
import { Auth, getAuth, initializeAuth } from "firebase/auth";
import * as FirebaseAuthModule from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getFirestore } from "firebase/firestore";

// Firebase configuration for Vedika Divine Mobile App
export const firebaseConfig = {
  apiKey: "AIzaSyCW7-cbbrupiDYIv5gDzBX5z_euoxtVx7w",
  authDomain: "vedika-e-com.firebaseapp.com",
  projectId: "vedika-e-com",
  storageBucket: "vedika-e-com.firebasestorage.app",
  messagingSenderId: "756690714604",
  appId: "1:756690714604:web:b68b253087d22ef8fe4ac9",
  measurementId: "G-C00R2CN4SQ",
};

// Initialize Firebase App safely
export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

let resolvedAuth: Auth;
try {
  const getRNPersistence = (FirebaseAuthModule as any).getReactNativePersistence;
  if (typeof getRNPersistence === "function") {
    resolvedAuth = initializeAuth(app, {
      persistence: getRNPersistence(AsyncStorage),
    });
  } else {
    resolvedAuth = getAuth(app);
  }
} catch {
  // Already initialized on fast refresh / HMR
  resolvedAuth = getAuth(app);
}

export const auth = resolvedAuth;
export const db = getFirestore(app);
