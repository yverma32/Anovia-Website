import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import { auth, db } from '../firebase/config';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import type { User } from '../../types';

/**
 * Register a new user with email and password
 */
export const registerUser = async (
  email: string,
  password: string,
  displayName: string
): Promise<User> => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;

    // Create user object
    const user: User = {
      uid: firebaseUser.uid,
      email: firebaseUser.email || '',
      displayName,
      role: 'customer',
      createdAt: new Date(),
    };

    // Run profile update and Firestore write in parallel
    await Promise.all([
      updateProfile(firebaseUser, { displayName }),
      setDoc(doc(db, 'users', firebaseUser.uid), user),
    ]);

    return user;
  } catch (error) {
    console.error('Registration error:', error);
    throw error;
  }
};

/**
 * Sign in with email and password
 */
export const loginUser = async (email: string, password: string): Promise<User> => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;

    // Get user data from Firestore
    const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));

    if (!userDoc.exists()) {
      throw new Error('User profile not found');
    }

    return userDoc.data() as User;
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
};

/**
 * Sign in with Google
 */
export const signInWithGoogle = async (): Promise<User> => {
  try {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    const firebaseUser = result.user;

    // Check if user exists in Firestore
    const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));

    if (!userDoc.exists()) {
      // Create new user document
      const user: User = {
        uid: firebaseUser.uid,
        email: firebaseUser.email || '',
        displayName: firebaseUser.displayName || '',
        photoURL: firebaseUser.photoURL || '',
        role: 'customer',
        createdAt: new Date(),
      };

      await setDoc(doc(db, 'users', firebaseUser.uid), user);
      return user;
    }

    return userDoc.data() as User;
  } catch (error) {
    console.error('Google sign-in error:', error);
    throw error;
  }
};

/**
 * Sign out the current user
 */
export const signOutUser = async (): Promise<void> => {
  try {
    await firebaseSignOut(auth);
  } catch (error) {
    console.error('Sign out error:', error);
    throw error;
  }
};

/**
 * Listen to auth state changes and fetch user data.
 * Skips Firestore fetch if the store already has this user
 * (i.e. when signup/login already set the user directly).
 */
export const onAuthChange = (callback: (user: User | null, skipIfKnown?: boolean) => void): (() => void) => {
  return onAuthStateChanged(auth, async (firebaseUser) => {
    if (firebaseUser) {
      // Quick path: build a basic user from Firebase Auth data immediately
      // This avoids a Firestore round-trip on every page load / auth action
      const basicUser: User = {
        uid: firebaseUser.uid,
        email: firebaseUser.email || '',
        displayName: firebaseUser.displayName || '',
        photoURL: firebaseUser.photoURL || '',
        role: 'customer',
        createdAt: new Date(),
      };

      // Set user immediately so the UI is unblocked
      callback(basicUser);

      // Then fetch the full Firestore profile in the background
      // (needed for role checks, extra fields, etc.)
      try {
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (userDoc.exists()) {
          callback(userDoc.data() as User);
        }
      } catch (error) {
        console.error('Error fetching user profile:', error);
        // basicUser is already set, so the user isn't stuck
      }
    } else {
      callback(null);
    }
  });
};

/**
 * Get the current user
 */
export const getCurrentUser = () => {
  return auth.currentUser;
};

/**
 * Get current user's custom claims/role
 */
export const getUserRole = async (uid: string): Promise<string> => {
  try {
    const userDoc = await getDoc(doc(db, 'users', uid));
    if (userDoc.exists()) {
      return userDoc.data().role || 'customer';
    }
    return 'customer';
  } catch (error) {
    console.error('Error fetching user role:', error);
    return 'customer';
  }
};
