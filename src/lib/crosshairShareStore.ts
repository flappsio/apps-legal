import { initializeApp } from "firebase/app";
import { getAuth, signInAnonymously, type User } from "firebase/auth";
import { doc, getDoc, getFirestore, serverTimestamp, writeBatch } from "firebase/firestore/lite";

// Public configuration for the same Firebase Web app used by Crossio.
export const CROSSIO_FIREBASE_WEB_CONFIG = {
  apiKey: "AIzaSyDlBgrIF1jpsKbdriZKAgyG_Dgu2p04IPI",
  appId: "1:890278450235:web:84f4c858a6e1e1e644f81e",
  authDomain: "crosshairvalo.firebaseapp.com",
  projectId: "crosshairvalo",
} as const;

const app = initializeApp(CROSSIO_FIREBASE_WEB_CONFIG, "crossio-share");
const auth = getAuth(app);
const db = getFirestore(app);
const collection = "crosshair_share_links";
let signIn: Promise<User> | undefined;
let nextShareAt = 0;

function withTimeout<T>(request: Promise<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Crosshair share request timed out")), 5000);
    void request.then(resolve, reject).finally(() => clearTimeout(timer));
  });
}

async function getUser(): Promise<User> {
  await withTimeout(auth.authStateReady());
  if (auth.currentUser) return auth.currentUser;
  signIn ??= signInAnonymously(auth).then(({ user }) => user).finally(() => { signIn = undefined; });
  return withTimeout(signIn);
}

export async function isShortLinkSharingEnabled(): Promise<boolean> {
  const settings = await withTimeout(getDoc(doc(db, "Config", "ConfigParams")));
  return settings.data()?.crosshairShortLinksEnabled !== false;
}

export async function saveSharePayload(encoding: "z" | "d", payload: string): Promise<string> {
  const user = await getUser();
  // Firestore permits a new link five seconds after the last creation.
  const delay = nextShareAt - performance.now();
  if (delay > 0) await new Promise(resolve => setTimeout(resolve, delay));

  const bytes = crypto.getRandomValues(new Uint8Array(9));
  const code = btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_");
  const batch = writeBatch(db);
  batch.set(doc(db, collection, code), { encoding, payload, createdAt: serverTimestamp() });
  batch.set(doc(db, "crosshair_share_limits", user.uid), { code, createdAt: serverTimestamp() });
  await withTimeout(batch.commit());
  nextShareAt = performance.now() + 5000;
  return code;
}

export async function loadSharePayload(code: string): Promise<URLSearchParams> {
  await getUser();
  const result = await withTimeout(getDoc(doc(db, collection, code)));
  const data = result.data();
  if (!data || (data.encoding !== "z" && data.encoding !== "d") || typeof data.payload !== "string" || !data.payload) {
    throw new Error("Crosshair share link is unavailable");
  }
  return new URLSearchParams({ [data.encoding]: data.payload });
}
