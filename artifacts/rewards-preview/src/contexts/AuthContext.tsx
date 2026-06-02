import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { User } from "firebase/auth";
import {
  auth,
  onAuthStateChanged,
  subscribeUserDoc,
  ADMIN_EMAIL,
  type UserDoc,
} from "../firebase";

interface AuthState {
  user:      User | null;
  userDoc:   UserDoc | null;
  isAdmin:   boolean;
  loading:   boolean;
}

const Ctx = createContext<AuthState>({
  user: null, userDoc: null, isAdmin: false, loading: true,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user,    setUser]    = useState<User | null>(null);
  const [userDoc, setUserDoc] = useState<UserDoc | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubDoc: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (unsubDoc) { unsubDoc(); unsubDoc = null; }

      if (u) {
        unsubDoc = subscribeUserDoc(u.uid, (d) => {
          setUserDoc(d);
          setLoading(false);
        });
      } else {
        setUserDoc(null);
        setLoading(false);
      }
    });

    return () => {
      unsubAuth();
      if (unsubDoc) unsubDoc();
    };
  }, []);

  const isAdmin = user?.email === ADMIN_EMAIL;

  return (
    <Ctx.Provider value={{ user, userDoc, isAdmin, loading }}>
      {children}
    </Ctx.Provider>
  );
}

export const useAuth = () => useContext(Ctx);
