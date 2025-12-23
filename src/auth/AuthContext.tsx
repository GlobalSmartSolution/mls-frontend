// src/auth/AuthContext.tsx
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import {
  onAuthStateChanged,
  User as FirebaseUser,
  signInWithEmailAndPassword,
  signOut,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import {
  doc,
  onSnapshot,
  setDoc,
  serverTimestamp,
  collection,
  updateDoc,
} from "firebase/firestore";

import { auth, db } from "./firebase";
import { Role } from "./RequireRole";

export interface AppUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  role: Role;
  tenantId?: string | null;
  planId?: string | null;
  profile?: Record<string, any>;
  raw: FirebaseUser;
}

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: false,
  login: async () => {
    throw new Error(
      "AuthProvider not configured: login() called without provider"
    );
  },
  register: async () => {
    throw new Error(
      "AuthProvider not configured: register() called without provider"
    );
  },
  logout: async () => {
    // no-op
  },
});

export const useAuth = (): AuthContextValue => useContext(AuthContext);

interface AuthProviderProps {
  children: ReactNode;
}

function extractRole(data: Record<string, any> | undefined): Role {
  if (!data) return "USER";

  const rawRole = data.role as string | undefined;
  if (!rawRole) return "USER";

  const normalised = rawRole.toUpperCase();

  if (
    normalised === "ADMIN" ||
    normalised === "OWNER" ||
    normalised === "MEMBER"
  ) {
    return normalised as Role;
  }

  return "USER";
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  // ✅ prevents creating multiple tenants if the snapshot runs more than once quickly
  const assigningTenantRef = React.useRef(false);

  useEffect(() => {
    let unsubscribeProfile: (() => void) | undefined;

    if (!auth) {
      setUser(null);
      setLoading(false);
      return;
    }

    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
      if (!firebaseUser) {
        if (unsubscribeProfile) {
          unsubscribeProfile();
          unsubscribeProfile = undefined;
        }
        setUser(null);
        setLoading(false);
        return;
      }

      setLoading(true);

      if (!db) {
        const fallbackUser: AppUser = {
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
          role: "USER",
          tenantId: null,
          planId: null,
          profile: undefined,
          raw: firebaseUser,
        };
        setUser(fallbackUser);
        setLoading(false);
        return;
      }

      const userRef = doc(db, "users", firebaseUser.uid);

      unsubscribeProfile = onSnapshot(
        userRef,
        (snap) => {
          const data =
            (snap.exists()
              ? (snap.data() as Record<string, any>)
              : undefined) || {};

          const role = extractRole(data);
          const tenantIdFromDb = (data.tenantId as string | undefined) ?? null;
          const planId = (data.planId as string | undefined) ?? null;

          // ✅ If tenantId is missing, create it ONCE and immediately use it
          if (!tenantIdFromDb && !assigningTenantRef.current) {
            assigningTenantRef.current = true;

            (async () => {
              try {
                const tenantRef = doc(collection(db, "tenants"));
                const newTenantId = tenantRef.id;

                await setDoc(tenantRef, {
                  createdAt: serverTimestamp(),
                  ownerUid: firebaseUser.uid,
                  name: "My Workspace",
                  planId: null,
                  status: "active",
                });

                await updateDoc(userRef, {
                  tenantId: newTenantId,
                });

                // ✅ Optimistic local update so AnalyticsRouteTracker can start immediately
                setUser((prev) => {
                  const base: AppUser =
                    prev && prev.uid === firebaseUser.uid
                      ? prev
                      : {
                          uid: firebaseUser.uid,
                          email: firebaseUser.email,
                          displayName: firebaseUser.displayName,
                          role,
                          tenantId: null,
                          planId,
                          profile: data,
                          raw: firebaseUser,
                        };

                  return { ...base, tenantId: newTenantId };
                });
              } catch (e) {
                console.error("Failed to auto-assign tenantId:", e);
              } finally {
                assigningTenantRef.current = false;
              }
            })();
          }

          const appUser: AppUser = {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            role,
            tenantId: tenantIdFromDb,
            planId,
            profile: data,
            raw: firebaseUser,
          };

          setUser(appUser);
          setLoading(false);
        },
        (error) => {
          console.error("Error loading Firestore user profile:", error);

          const fallbackUser: AppUser = {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            role: "USER",
            tenantId: null,
            planId: null,
            profile: undefined,
            raw: firebaseUser,
          };

          setUser(fallbackUser);
          setLoading(false);
        }
      );
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeProfile) {
        unsubscribeProfile();
      }
    };
  }, []);

  const login = async (email: string, password: string) => {
    if (!auth) {
      throw new Error("Firebase Auth is not configured (missing env vars).");
    }

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } finally {
      setLoading(false);
    }
  };

  const register = async (email: string, password: string) => {
    if (!auth) {
      throw new Error("Firebase Auth is not configured (missing env vars).");
    }
    if (!db) {
      throw new Error("Firestore is not configured (missing env vars).");
    }

    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      const firebaseUser = cred.user;

      const tenantRef = doc(collection(db, "tenants"));
      const tenantId = tenantRef.id;

      await setDoc(tenantRef, {
        createdAt: serverTimestamp(),
        ownerUid: firebaseUser.uid,
        name: "My Workspace",
        planId: null,
        status: "active",
      });

      const userRef = doc(db, "users", firebaseUser.uid);

      await setDoc(
        userRef,
        {
          createdAt: serverTimestamp(),
          uid: firebaseUser.uid,
          email: firebaseUser.email ?? email,
          role: "OWNER",
          tenantId,
          planId: null,
        },
        { merge: true }
      );
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    if (!auth) return;

    setLoading(true);
    try {
      await signOut(auth);
    } finally {
      setLoading(false);
    }
  };

  const value: AuthContextValue = {
    user,
    loading,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
