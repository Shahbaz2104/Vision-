import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, isMockFirebase } from '../services/firebase';
import { UserProfile } from '../types';

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const MOCK_USER_KEY = 'sehatsathi_mock_user';
const MOCK_USERS_KEY = 'sehatsathi_mock_registered_users';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isMockFirebase && auth) {
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        try {
          if (firebaseUser) {
            const docRef = doc(db, 'users', firebaseUser.uid);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
              setUser(docSnap.data() as UserProfile);
            } else {
              const fallbackProfile: UserProfile = {
                uid: firebaseUser.uid,
                email: firebaseUser.email || '',
                displayName: firebaseUser.displayName || 'Health User',
              };
              await setDoc(docRef, fallbackProfile);
              setUser(fallbackProfile);
            }
          } else {
            setUser(null);
          }
        } catch {
          setUser(null);
        } finally {
          setLoading(false);
        }
      });
      return unsubscribe;
    } else {
      const loadMockUser = async () => {
        try {
          const storedUser = await AsyncStorage.getItem(MOCK_USER_KEY);
          if (storedUser) {
            setUser(JSON.parse(storedUser));
          }
        } finally {
          setLoading(false);
        }
      };
      loadMockUser();
    }
  }, []);

  const signIn = async (email: string, password: string) => {
    setLoading(true);
    try {
      if (!isMockFirebase && auth) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const storedUsersStr = await AsyncStorage.getItem(MOCK_USERS_KEY);
        const registeredUsers: Record<string, { password: string; profile: UserProfile }> = 
          storedUsersStr ? JSON.parse(storedUsersStr) : {};

        const userKey = email.toLowerCase().trim();
        if (registeredUsers[userKey] && registeredUsers[userKey].password === password) {
          const profile = registeredUsers[userKey].profile;
          await AsyncStorage.setItem(MOCK_USER_KEY, JSON.stringify(profile));
          setUser(profile);
        } else {
          throw new Error('Invalid email or password');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const register = async (email: string, password: string, name: string) => {
    setLoading(true);
    try {
      if (!isMockFirebase && auth && db) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const newProfile: UserProfile = {
          uid: userCredential.user.uid,
          email,
          displayName: name,
          age: '',
          bloodGroup: '',
          emergencyContact: '',
        };
        await setDoc(doc(db, 'users', userCredential.user.uid), newProfile);
        setUser(newProfile);
      } else {
        const uid = 'mock-uid-' + Math.random().toString(36).substr(2, 9);
        const newProfile: UserProfile = {
          uid,
          email,
          displayName: name,
          age: '',
          bloodGroup: '',
          emergencyContact: '',
        };

        const storedUsersStr = await AsyncStorage.getItem(MOCK_USERS_KEY);
        const registeredUsers = storedUsersStr ? JSON.parse(storedUsersStr) : {};
        const userKey = email.toLowerCase().trim();

        if (registeredUsers[userKey]) {
          throw new Error('Email is already registered!');
        }

        registeredUsers[userKey] = { password, profile: newProfile };
        await AsyncStorage.setItem(MOCK_USERS_KEY, JSON.stringify(registeredUsers));
        await AsyncStorage.setItem(MOCK_USER_KEY, JSON.stringify(newProfile));
        setUser(newProfile);
      }
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      if (!isMockFirebase && auth) {
        await signOut(auth);
      } else {
        await AsyncStorage.removeItem(MOCK_USER_KEY);
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user) return;
    setLoading(true);
    try {
      const updatedUser = { ...user, ...updates };
      if (!isMockFirebase && db) {
        const userRef = doc(db, 'users', user.uid);
        await updateDoc(userRef, updates);
      } else {
        await AsyncStorage.setItem(MOCK_USER_KEY, JSON.stringify(updatedUser));
        
        const storedUsersStr = await AsyncStorage.getItem(MOCK_USERS_KEY);
        if (storedUsersStr) {
          const registeredUsers = JSON.parse(storedUsersStr);
          const userKey = user.email.toLowerCase().trim();
          if (registeredUsers[userKey]) {
            registeredUsers[userKey].profile = updatedUser;
            await AsyncStorage.setItem(MOCK_USERS_KEY, JSON.stringify(registeredUsers));
          }
        }
      }
      setUser(updatedUser);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};