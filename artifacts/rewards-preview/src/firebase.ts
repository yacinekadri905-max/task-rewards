import { initializeApp } from "firebase/app";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  type User,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp,
  runTransaction,
  onSnapshot,
  increment,
  type Unsubscribe,
} from "firebase/firestore";

// ─── Init ─────────────────────────────────────────────────────────────────────

const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
};

const app  = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db   = getFirestore(app);

export const ADMIN_EMAIL      = import.meta.env.VITE_ADMIN_EMAIL as string;
export const POINTS_PER_DOLLAR = 1000;

// ─── User doc ─────────────────────────────────────────────────────────────────

export interface UserDoc {
  uid:    string;
  email:  string;
  points: number;
  createdAt: unknown;
}

export async function ensureUserDoc(user: User): Promise<UserDoc> {
  const ref  = doc(db, "users", user.uid);
  const snap = await getDoc(ref);
  if (snap.exists()) return snap.data() as UserDoc;

  const data: UserDoc = {
    uid:       user.uid,
    email:     user.email ?? "",
    points:    0,
    createdAt: serverTimestamp(),
  };
  await setDoc(ref, data);
  return data;
}

export function subscribeUserDoc(
  uid: string,
  cb: (d: UserDoc | null) => void,
): Unsubscribe {
  return onSnapshot(doc(db, "users", uid), (snap) =>
    cb(snap.exists() ? (snap.data() as UserDoc) : null),
  );
}

// ─── Google sign-in ───────────────────────────────────────────────────────────

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export async function signInWithGoogle(): Promise<void> {
  const result = await signInWithPopup(auth, googleProvider);
  await ensureUserDoc(result.user);
}

// ─── Auth helpers ─────────────────────────────────────────────────────────────

export async function register(email: string, password: string) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await ensureUserDoc(cred.user);
  return cred.user;
}

export async function signIn(email: string, password: string) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  await ensureUserDoc(cred.user);
  return cred.user;
}

export const signOut = () => fbSignOut(auth);

export { onAuthStateChanged };

// ─── Withdrawal types ─────────────────────────────────────────────────────────

export type WithdrawalStatus = "pending" | "approved" | "rejected";
export type WithdrawalMethod = "Binance" | "PayPal" | "Google Play";

export interface WithdrawalDoc {
  id:        string;
  userId:    string;
  email:     string;
  points:    number;
  usd:       number;
  method:    WithdrawalMethod;
  status:    WithdrawalStatus;
  createdAt: unknown;
}

// ─── Withdraw (atomic) ────────────────────────────────────────────────────────

export async function submitWithdrawal(
  user: User,
  points: number,
  method: WithdrawalMethod,
): Promise<void> {
  const userRef = doc(db, "users", user.uid);

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(userRef);
    if (!snap.exists()) throw new Error("User not found.");
    const current = (snap.data() as UserDoc).points;
    if (current < points) throw new Error("Insufficient points.");
    tx.update(userRef, { points: current - points });
  });

  await addDoc(collection(db, "withdrawals"), {
    userId:    user.uid,
    email:     user.email ?? "",
    points,
    usd:       +(points / POINTS_PER_DOLLAR).toFixed(2),
    method,
    status:    "pending" as WithdrawalStatus,
    createdAt: serverTimestamp(),
  });
}

// ─── Admin: fetch all users ───────────────────────────────────────────────────

export async function fetchAllUsers(): Promise<UserDoc[]> {
  const snap = await getDocs(collection(db, "users"));
  return snap.docs.map((d) => d.data() as UserDoc);
}

// ─── Admin: fetch all withdrawals ─────────────────────────────────────────────

export async function fetchAllWithdrawals(): Promise<WithdrawalDoc[]> {
  const q    = query(collection(db, "withdrawals"), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as WithdrawalDoc));
}

// ─── Admin: add points to a user ─────────────────────────────────────────────

export async function adminAddPoints(
  uid: string,
  pts: number,
): Promise<number> {
  const ref = doc(db, "users", uid);
  await updateDoc(ref, { points: increment(pts) });
  const snap = await getDoc(ref);
  return (snap.data() as UserDoc).points;
}

// ─── Admin: update withdrawal status ─────────────────────────────────────────

export async function updateWithdrawalStatus(
  withdrawalId: string,
  status: WithdrawalStatus,
): Promise<void> {
  await updateDoc(doc(db, "withdrawals", withdrawalId), { status });
}

// ─── Config (offerwall URL) ───────────────────────────────────────────────────

export async function getOfferwallUrl(): Promise<string> {
  const snap = await getDoc(doc(db, "config", "offerwall"));
  return snap.exists() ? (snap.data()?.url ?? "") : "";
}

export async function setOfferwallUrl(url: string): Promise<void> {
  await setDoc(doc(db, "config", "offerwall"), { url });
}
