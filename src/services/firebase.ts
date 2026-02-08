// ============================================
// Firebase Configuration
// ============================================
// SETUP: Replace these values with your Firebase project config
// 1. Go to https://console.firebase.google.com
// 2. Create a new project called "RizzAI"
// 3. Add a Web app and copy the config
// 4. Enable Authentication (Google + Apple providers)
// 5. Enable Cloud Firestore
// ============================================

import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  OAuthProvider,
  signInWithCredential,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  collection,
  query,
  where,
  orderBy,
  getDocs,
  addDoc,
  deleteDoc,
  Timestamp,
} from 'firebase/firestore';
import { UserProfile, Generation } from '../types';

const firebaseConfig = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_PROJECT.firebaseapp.com',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_PROJECT.appspot.com',
  messagingSenderId: 'YOUR_SENDER_ID',
  appId: 'YOUR_APP_ID',
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// ---- Auth Functions ----

export const signInWithGoogle = async (idToken: string) => {
  const credential = GoogleAuthProvider.credential(idToken);
  const result = await signInWithCredential(auth, credential);
  await ensureUserProfile(result.user);
  return result.user;
};

export const signInWithApple = async (identityToken: string, nonce: string) => {
  const provider = new OAuthProvider('apple.com');
  const credential = provider.credential({
    idToken: identityToken,
    rawNonce: nonce,
  });
  const result = await signInWithCredential(auth, credential);
  await ensureUserProfile(result.user);
  return result.user;
};

export const signOut = async () => {
  await firebaseSignOut(auth);
};

// ---- User Profile ----

export const ensureUserProfile = async (user: any): Promise<UserProfile> => {
  const userRef = doc(db, 'users', user.uid);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    const profile: UserProfile = {
      uid: user.uid,
      email: user.email || '',
      displayName: user.displayName || null,
      photoURL: user.photoURL || null,
      isPro: false,
      dailyUsageCount: 0,
      lastUsageDate: new Date().toISOString().split('T')[0],
      createdAt: Date.now(),
    };
    await setDoc(userRef, profile);
    return profile;
  }

  return userSnap.data() as UserProfile;
};

export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  const userRef = doc(db, 'users', uid);
  const userSnap = await getDoc(userRef);
  return userSnap.exists() ? (userSnap.data() as UserProfile) : null;
};

export const updateUserProfile = async (uid: string, data: Partial<UserProfile>) => {
  const userRef = doc(db, 'users', uid);
  await updateDoc(userRef, data);
};

// ---- Generations (History) ----

export const saveGeneration = async (uid: string, generation: Omit<Generation, 'id'>): Promise<string> => {
  const genRef = collection(db, 'users', uid, 'generations');
  const docRef = await addDoc(genRef, generation);
  return docRef.id;
};

export const getGenerations = async (uid: string): Promise<Generation[]> => {
  const genRef = collection(db, 'users', uid, 'generations');
  const q = query(genRef, orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Generation[];
};

export const toggleGenerationFavorite = async (uid: string, generationId: string, isFavorite: boolean) => {
  const genRef = doc(db, 'users', uid, 'generations', generationId);
  await updateDoc(genRef, { isFavorite });
};

export const incrementDailyUsage = async (uid: string) => {
  const today = new Date().toISOString().split('T')[0];
  const userRef = doc(db, 'users', uid);
  const userSnap = await getDoc(userRef);

  if (userSnap.exists()) {
    const data = userSnap.data();
    if (data.lastUsageDate === today) {
      await updateDoc(userRef, {
        dailyUsageCount: (data.dailyUsageCount || 0) + 1,
      });
    } else {
      await updateDoc(userRef, {
        dailyUsageCount: 1,
        lastUsageDate: today,
      });
    }
  }
};
