import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  deleteDoc,
  updateDoc,
  setDoc,
  serverTimestamp,
  orderBy,
  query,
} from "firebase/firestore";
import { db } from "./config";

// ─── Helpers ──────────────────────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function stripUndefined<T extends Record<string, any>>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined)
  ) as Partial<T>;
}

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ExperienceItem {
  company: string;
  role: string;
  period: string;
  description?: string;
}

export interface ProjectItem {
  title: string;
  year?: string;
  description?: string;
  link?: string;
}

export interface PortfolioData {
  name: string;
  bio: string;
  profileImage: string;
  email?: string;
  linkedin?: string;
  instagram?: string;
  role?: string;
  // Editable hero stats
  stat1Value?: string;   // e.g. "5+"
  stat1Label?: string;   // e.g. "Years Exp."
  stat2Value?: string;   // e.g. "∞"
  stat2Label?: string;   // e.g. "Projects"
  stat3Value?: string;   // e.g. "❤️"
  stat3Label?: string;   // e.g. "Passion"
  // Sections
  experience?: ExperienceItem[];
  projects?: ProjectItem[];
}

export interface PhotoData {
  id: string;
  imageURL: string;
  title: string;
  description?: string;
  link?: string;
  createdAt?: Date;
}

export interface VideoData {
  id: string;
  videoURL: string;
  thumbnail?: string;
  title: string;
  description?: string;
  createdAt?: Date;
}

// ─── Portfolio (About) ────────────────────────────────────────────────────────

export async function getPortfolio(): Promise<PortfolioData | null> {
  try {
    const snap = await getDoc(doc(db, "portfolio", "main"));
    if (!snap.exists()) return null;
    return snap.data() as PortfolioData;
  } catch (err) {
    console.error("getPortfolio error:", err);
    return null;
  }
}

export async function updatePortfolio(data: Partial<PortfolioData>): Promise<void> {
  await setDoc(doc(db, "portfolio", "main"), stripUndefined(data), { merge: true });
}

// ─── Photos ───────────────────────────────────────────────────────────────────

export async function getPhotos(): Promise<PhotoData[]> {
  try {
    const q = query(collection(db, "photos"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PhotoData, "id">) }));
  } catch (err) {
    console.error("getPhotos error:", err);
    return [];
  }
}

export async function addPhoto(data: Omit<PhotoData, "id" | "createdAt">): Promise<string> {
  const ref = await addDoc(collection(db, "photos"), {
    ...stripUndefined(data),
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updatePhoto(id: string, data: Partial<Omit<PhotoData, "id" | "createdAt">>): Promise<void> {
  await updateDoc(doc(db, "photos", id), stripUndefined(data));
}

export async function deletePhoto(id: string): Promise<void> {
  await deleteDoc(doc(db, "photos", id));
}

// ─── Videos ───────────────────────────────────────────────────────────────────

export async function getVideos(): Promise<VideoData[]> {
  try {
    const q = query(collection(db, "videos"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<VideoData, "id">) }));
  } catch (err) {
    console.error("getVideos error:", err);
    return [];
  }
}

export async function addVideo(data: Omit<VideoData, "id" | "createdAt">): Promise<string> {
  const ref = await addDoc(collection(db, "videos"), {
    ...stripUndefined(data),
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateVideo(id: string, data: Partial<Omit<VideoData, "id" | "createdAt">>): Promise<void> {
  await updateDoc(doc(db, "videos", id), stripUndefined(data));
}

export async function deleteVideo(id: string): Promise<void> {
  await deleteDoc(doc(db, "videos", id));
}
