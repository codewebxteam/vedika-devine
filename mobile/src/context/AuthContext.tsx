import React, { createContext, useContext, useEffect, useState } from "react";
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  Address,
  UserProfile,
  ensureUserDocumentInFirestore,
  saveUserAddress,
  deleteUserAddress,
  setDefaultAddress,
  updateUserProfileData,
} from "@vedika/backend";
import { auth, db } from "../config/firebase";

export type { Address, UserProfile };

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isDealer: boolean;
  isAdmin: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (email: string, pass: string, name: string, phone: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateProfileData: (data: { displayName?: string; phoneNumber?: string }) => Promise<void>;
  addOrUpdateAddress: (address: Address) => Promise<Address[]>;
  removeAddress: (addressId: string) => Promise<Address[]>;
  makeAddressDefault: (addressId: string) => Promise<Address[]>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

const AUTH_STORAGE_KEY = "@vedika_auth_profile";

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const persistProfileState = async (next: UserProfile | null) => {
    setProfile(next);
    try {
      if (next) {
        await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(next));
      } else {
        await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch (e) {
      console.warn("Could not cache auth profile:", e);
    }
  };

  const fetchProfile = async (
    uid: string,
    firebaseUser?: User
  ): Promise<UserProfile | null> => {
    try {
      const snap = await getDoc(doc(db, "users", uid));
      if (snap.exists()) {
        const data = { uid, ...(snap.data() as Omit<UserProfile, "uid">) } as UserProfile;
        await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(data));
        return data;
      }
      if (firebaseUser) {
        const ensured = (await ensureUserDocumentInFirestore(
          firebaseUser
        )) as UserProfile;
        await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(ensured));
        return ensured;
      }
    } catch (e) {
      console.warn("Could not fetch remote profile:", e);
      // Fallback to cached profile belonging to the same user
      const cached = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as UserProfile;
        if (parsed?.uid === uid) return parsed;
      }
    }
    return null;
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        // Hydrate cached profile immediately for same UID before remote refresh finishes
        try {
          const cached = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
          if (cached) {
            const parsed = JSON.parse(cached) as UserProfile;
            if (parsed?.uid === currentUser.uid) {
              setProfile(parsed);
            }
          }
        } catch {
          // ignore cache parse errors
        }
        const p = await fetchProfile(currentUser.uid, currentUser);
        await persistProfileState(p);
      } else {
        await persistProfileState(null);
      }
      setLoading(false);
    });

    return () => unsub();
  }, []);

  const login = async (email: string, pass: string) => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), pass);
    const p = await fetchProfile(cred.user.uid, cred.user);
    await persistProfileState(p);
  };

  const register = async (email: string, pass: string, name: string, phone: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), pass);
    await updateProfile(cred.user, { displayName: name.trim() });

    const newProfile = (await ensureUserDocumentInFirestore(
      cred.user,
      name.trim(),
      phone.trim()
    )) as UserProfile;

    await persistProfileState(newProfile);
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
    await persistProfileState(null);
  };

  const refreshProfile = async () => {
    if (user) {
      const p = await fetchProfile(user.uid, user);
      await persistProfileState(p);
    }
  };

  const updateProfileData = async (data: { displayName?: string; phoneNumber?: string }) => {
    if (!user) return;
    const updated = await updateUserProfileData(user.uid, data);
    await persistProfileState(updated);
  };

  const patchAddressesLocally = async (addresses: Address[], phoneHint?: string) => {
    const cleanPhone = String(phoneHint || "").replace(/[^0-9]/g, "").slice(-10);
    setProfile((prev) => {
      const base: UserProfile = prev || {
        uid: user!.uid,
        email: user?.email || null,
        displayName: user?.displayName || null,
        phoneNumber: null,
        role: "customer",
      };
      const next: UserProfile = {
        ...base,
        addresses,
        phoneNumber:
          base.phoneNumber || (cleanPhone.length === 10 ? cleanPhone : base.phoneNumber),
      };
      AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  };

  const addOrUpdateAddress = async (address: Address): Promise<Address[]> => {
    if (!user) return [];
    const updatedAddresses = await saveUserAddress(user.uid, address);
    await patchAddressesLocally(updatedAddresses, address.phone);
    return updatedAddresses;
  };

  const removeAddress = async (addressId: string): Promise<Address[]> => {
    if (!user) return [];
    const updatedAddresses = await deleteUserAddress(user.uid, addressId);
    await patchAddressesLocally(updatedAddresses);
    return updatedAddresses;
  };

  const makeAddressDefault = async (addressId: string): Promise<Address[]> => {
    if (!user) return [];
    const updatedAddresses = await setDefaultAddress(user.uid, addressId);
    await patchAddressesLocally(updatedAddresses);
    return updatedAddresses;
  };

  const isDealer = profile?.role === "dealer";
  const isAdmin = profile?.role === "admin";

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isDealer,
        isAdmin,
        login,
        register,
        logout,
        refreshProfile,
        updateProfileData,
        addOrUpdateAddress,
        removeAddress,
        makeAddressDefault,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
