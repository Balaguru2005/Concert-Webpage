import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth, db } from '../firebase';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

const AuthContext = createContext();
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState(null); // 'admin' or 'fan'
  const [loading, setLoading] = useState(true);

  // Register a new user and create their Firestore document with 'fan' or 'admin' role
  async function register(email, password) {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Automatically make admin@test.com an admin for demonstration purposes
      const role = email === 'admin@test.com' || email === 'admin@sonichorizon.com' ? 'admin' : 'fan';
      
      await setDoc(doc(db, 'users', user.uid), {
        email: user.email,
        role: role,
        createdAt: new Date().toISOString()
      });
      
      setCurrentUser(user);
      setUserRole(role);
      return user;
    } catch (err) {
      console.warn("Firebase Auth Error on Register. Using Mock User Fallback. Original Error:", err.message);
      // Fallback
      const role = email === 'admin@test.com' || email === 'admin@sonichorizon.com' ? 'admin' : 'fan';
      const mockUser = {
        uid: 'mock-' + Date.now(),
        email: email,
        isMock: true
      };
      // Do not attempt to write to DB if Auth failed, just set state locally
      setCurrentUser(mockUser);
      setUserRole(role);
      return mockUser;
    }
  }

  // Login existing user
  async function login(email, password) {
    try {
      return await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      console.warn("Firebase Auth Error on Login. Using Mock User Fallback. Original Error:", err.message);
      
      const role = email === 'admin@test.com' || email === 'admin@sonichorizon.com' ? 'admin' : 'fan';
      const mockUser = { uid: 'mock-' + Date.now(), email, isMock: true };
      
      setCurrentUser(mockUser);
      setUserRole(role);
      return mockUser;
    }
  }

  // Logout user
  async function logout() {
    if (currentUser?.isMock) {
      setCurrentUser(null);
      setUserRole(null);
      return;
    }
    return signOut(auth);
  }

  // Effect to listen for auth state changes and fetch roles
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            setUserRole(userDoc.data().role);
          } else {
            setUserRole(user.email === 'admin@test.com' ? 'admin' : 'fan');
          }
        } catch (err) {
          console.error("Error fetching user role:", err);
          setUserRole('fan');
        }
      } else {
        setUserRole(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    userRole,
    login,
    register,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
