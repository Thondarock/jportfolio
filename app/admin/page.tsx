"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  User,
} from "firebase/auth";
import { auth } from "@/firebase/config";
import {
  getPortfolio,
  updatePortfolio,
  getPhotos,
  addPhoto,
  updatePhoto,
  deletePhoto,
  getVideos,
  addVideo,
  updateVideo,
  deleteVideo,
  PortfolioData,
  PhotoData,
  VideoData,
  ExperienceItem,
  ProjectItem,
} from "@/firebase/firestore";
import { uploadToCloudinary } from "@/firebase/storage";
import Image from "next/image";

// ─── Shared UI ────────────────────────────────────────────────────────────────

function Spinner() {
  return <div className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />;
}
function SpinnerDark() {
  return <div className="inline-block w-4 h-4 border-2 border-gray-300 border-t-gray-700 rounded-full animate-spin" />;
}

function Toast({ msg, type = "success", onClose }: { msg: string; type?: "success" | "error"; onClose: () => void }) {
  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-lg border text-sm font-medium ${
      type === "success" ? "bg-green-50 text-green-800 border-green-200" : "bg-red-50 text-red-800 border-red-200"
    }`}>
      <span>{type === "success" ? "✓" : "✕"}</span>
      <span className="flex-1">{msg}</span>
      <button onClick={onClose} className="text-xl leading-none opacity-50 hover:opacity-100">×</button>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2 flex-wrap">
        <label className="text-xs font-bold uppercase tracking-widest text-gray-500">{label}</label>
        {hint && <span className="text-xs text-gray-400">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

function ProgressBar({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
        <div className="bg-amber-500 h-2 rounded-full transition-all duration-200" style={{ width: `${value}%` }} />
      </div>
      <span className="text-xs font-bold text-amber-700 w-10 text-right">{value}%</span>
    </div>
  );
}

const inp = "w-full px-3 py-2.5 border border-gray-200 rounded-lg bg-white text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition";
const ta  = "w-full px-3 py-2.5 border border-gray-200 rounded-lg bg-white text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition resize-none";

// ─── Login ────────────────────────────────────────────────────────────────────

function LoginScreen({ onLogin }: { onLogin: (u: User) => void }) {
  const [email, setEmail] = useState(""); const [pw, setPw] = useState("");
  const [error, setError] = useState(""); const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(""); setLoading(true);
    try { const c = await signInWithEmailAndPassword(auth, email, pw); onLogin(c.user); }
    catch { setError("Invalid email or password."); }
    finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAF8F5] px-4">
      <div className="w-full max-w-sm">
        <div className="bg-white rounded-2xl border border-gray-200 p-10 shadow-md">
          <h1 className="font-serif text-3xl font-bold text-gray-900 mb-1">Admin Panel</h1>
          <p className="text-sm text-gray-500 mb-8">Sign in to manage your portfolio</p>
          <form onSubmit={submit} className="flex flex-col gap-5">
            <Field label="Email">
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required className={inp} />
            </Field>
            <Field label="Password">
              <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="••••••••" required className={inp} />
            </Field>
            {error && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</div>}
            <button type="submit" disabled={loading}
              className="flex items-center justify-center gap-2 w-full py-3 bg-gray-900 text-white text-sm font-bold rounded-lg hover:bg-gray-700 disabled:opacity-50 transition-colors mt-2">
              {loading && <Spinner />} Sign In
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

// ─── Bio Tab ──────────────────────────────────────────────────────────────────

const EMPTY_EXP: ExperienceItem = { company: "", role: "", period: "", description: "" };
const EMPTY_PRJ: ProjectItem    = { title: "", year: "", description: "", link: "" };

function BioTab() {
  const [data, setData] = useState<Partial<PortfolioData>>({});
  const [exp,  setExp]  = useState<ExperienceItem[]>([]);
  const [prj,  setPrj]  = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving,  setSaving]  = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const [section, setSection] = useState<"profile" | "experience" | "projects">("profile");

  useEffect(() => {
    getPortfolio().then((p) => {
      if (p) { setData(p); setExp(p.experience ?? []); setPrj(p.projects ?? []); }
      setLoading(false);
    });
  }, []);

  const set = (key: keyof PortfolioData) => (val: string) => setData((d) => ({ ...d, [key]: val }));

  async function save(e: React.FormEvent) {
    e.preventDefault(); setSaving(true);
    try {
      await updatePortfolio({ ...data, experience: exp, projects: prj });
      setToast({ msg: "Saved successfully!", type: "success" });
    } catch (err: unknown) {
      setToast({ msg: err instanceof Error ? err.message : "Save failed", type: "error" });
    } finally { setSaving(false); }
  }

  if (loading) return <div className="flex items-center gap-3 py-16 text-gray-500 text-sm"><SpinnerDark /> Loading…</div>;

  return (
    <form onSubmit={save} className="max-w-2xl space-y-8">
      <div>
        <h2 className="font-serif text-2xl font-bold text-gray-900">Profile & Bio</h2>
        <p className="text-sm text-gray-500 mt-1">Shown on the public About and Contact pages.</p>
      </div>

      {/* Sub-section tabs */}
      <div className="flex gap-2 flex-wrap">
        {(["profile", "experience", "projects"] as const).map((s) => (
          <button key={s} type="button" onClick={() => setSection(s)}
            className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all ${
              section === s ? "bg-gray-900 text-white border-gray-900" : "bg-white border-gray-200 text-gray-600 hover:border-gray-400"
            }`}>
            {s === "profile" ? "👤 Profile" : s === "experience" ? "💼 Experience" : "🚀 Projects"}
          </button>
        ))}
      </div>

      {/* ── Profile ── */}
      {section === "profile" && (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 gap-5">
            <Field label="Display Name">
              <input type="text" value={data.name ?? ""} onChange={(e) => set("name")(e.target.value)} placeholder="Your Name" className={inp} />
            </Field>
            <Field label="Role / Title">
              <input type="text" value={data.role ?? ""} onChange={(e) => set("role")(e.target.value)} placeholder="Creator / Developer" className={inp} />
            </Field>
          </div>
          <Field label="Short Bio">
            <textarea rows={4} value={data.bio ?? ""} onChange={(e) => set("bio")(e.target.value)} placeholder="A short paragraph about yourself…" className={ta} />
          </Field>
          <Field label="Profile Image URL">
            <input type="url" value={data.profileImage ?? ""} onChange={(e) => set("profileImage")(e.target.value)} placeholder="https://res.cloudinary.com/..." className={inp} />
            {data.profileImage && (
              <div className="mt-2 w-20 h-20 rounded-xl overflow-hidden border border-gray-200 relative">
                <Image src={data.profileImage} alt="Preview" fill className="object-cover" sizes="80px" />
              </div>
            )}
          </Field>
          <div className="bg-gray-50 rounded-xl border border-gray-200 p-5 space-y-4">
            <p className="text-xs font-bold uppercase tracking-widest text-gray-500">Contact & Social</p>
            {(["email", "linkedin", "instagram"] as Array<keyof PortfolioData>).map((f) => (
              <Field key={f} label={String(f)}>
                <input type={f === "email" ? "email" : "url"} value={(data[f] as string) ?? ""}
                  onChange={(e) => set(f)(e.target.value)} placeholder={f === "email" ? "you@example.com" : "https://"}
                  className={inp} />
              </Field>
            ))}
          </div>

          {/* ── Hero stats (editable) ── */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 space-y-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-amber-700">Hero Stats</p>
              <p className="text-xs text-gray-500 mt-1">These numbers appear on the About page below the bio.</p>
            </div>
            {([
              ["stat1Value", "stat1Label", "e.g. 5+", "Years Exp."] as const,
              ["stat2Value", "stat2Label", "e.g. ∞",  "Projects"]  as const,
              ["stat3Value", "stat3Label", "e.g. ❤️", "Passion"]   as const,
            ]).map(([valKey, lblKey, valPh, lblPh], i) => (
              <div key={i} className="grid grid-cols-2 gap-3">
                <Field label={`Stat ${i + 1} Value`}>
                  <input type="text" value={(data[valKey] as string) ?? ""}
                    onChange={(e) => set(valKey)(e.target.value)}
                    placeholder={valPh} className={inp} />
                </Field>
                <Field label="Label">
                  <input type="text" value={(data[lblKey] as string) ?? ""}
                    onChange={(e) => set(lblKey)(e.target.value)}
                    placeholder={lblPh} className={inp} />
                </Field>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Experience ── */}
      {section === "experience" && (
        <div className="space-y-4">
          <p className="text-sm text-gray-500">Add your work experience. Shown in ordering added.</p>
          {exp.map((item, i) => (
            <div key={i} className="bg-white border border-gray-200 rounded-xl p-5 space-y-4 relative">
              <button type="button" onClick={() => setExp((e) => e.filter((_, j) => j !== i))}
                className="absolute top-3 right-3 w-7 h-7 flex items-center justify-center rounded-full bg-red-50 text-red-400 hover:bg-red-100 hover:text-red-600 text-sm transition-colors">
                ×
              </button>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Company">
                  <input type="text" value={item.company} onChange={(e) => setExp((ex) => ex.map((x, j) => j === i ? { ...x, company: e.target.value } : x))}
                    placeholder="Acme Corp" className={inp} />
                </Field>
                <Field label="Role">
                  <input type="text" value={item.role} onChange={(e) => setExp((ex) => ex.map((x, j) => j === i ? { ...x, role: e.target.value } : x))}
                    placeholder="Lead Photographer" className={inp} />
                </Field>
              </div>
              <Field label="Period">
                <input type="text" value={item.period} onChange={(e) => setExp((ex) => ex.map((x, j) => j === i ? { ...x, period: e.target.value } : x))}
                  placeholder="Jan 2022 – Present" className={inp} />
              </Field>
              <Field label="Description" hint="(optional)">
                <textarea rows={3} value={item.description ?? ""}
                  onChange={(e) => setExp((ex) => ex.map((x, j) => j === i ? { ...x, description: e.target.value } : x))}
                  placeholder="What did you do here?" className={ta} />
              </Field>
            </div>
          ))}
          <button type="button" onClick={() => setExp((e) => [...e, { ...EMPTY_EXP }])}
            className="flex items-center gap-2 px-4 py-2.5 border-2 border-dashed border-gray-300 rounded-xl text-sm font-medium text-gray-500 hover:border-amber-400 hover:text-amber-600 w-full justify-center transition-all">
            + Add Experience
          </button>
        </div>
      )}

      {/* ── Projects ── */}
      {section === "projects" && (
        <div className="space-y-4">
          <p className="text-sm text-gray-500">Add notable projects or work samples.</p>
          {prj.map((item, i) => (
            <div key={i} className="bg-white border border-gray-200 rounded-xl p-5 space-y-4 relative">
              <button type="button" onClick={() => setPrj((p) => p.filter((_, j) => j !== i))}
                className="absolute top-3 right-3 w-7 h-7 flex items-center justify-center rounded-full bg-red-50 text-red-400 hover:bg-red-100 hover:text-red-600 text-sm transition-colors">
                ×
              </button>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Project Title">
                  <input type="text" value={item.title} onChange={(e) => setPrj((p) => p.map((x, j) => j === i ? { ...x, title: e.target.value } : x))}
                    placeholder="Project Name" className={inp} />
                </Field>
                <Field label="Year" hint="(optional)">
                  <input type="text" value={item.year ?? ""} onChange={(e) => setPrj((p) => p.map((x, j) => j === i ? { ...x, year: e.target.value } : x))}
                    placeholder="2024" className={inp} />
                </Field>
              </div>
              <Field label="Description" hint="(optional)">
                <textarea rows={3} value={item.description ?? ""}
                  onChange={(e) => setPrj((p) => p.map((x, j) => j === i ? { ...x, description: e.target.value } : x))}
                  placeholder="What was this project about?" className={ta} />
              </Field>
              <Field label="Project Link" hint="(optional)">
                <input type="url" value={item.link ?? ""} onChange={(e) => setPrj((p) => p.map((x, j) => j === i ? { ...x, link: e.target.value } : x))}
                  placeholder="https://example.com" className={inp} />
              </Field>
            </div>
          ))}
          <button type="button" onClick={() => setPrj((p) => [...p, { ...EMPTY_PRJ }])}
            className="flex items-center gap-2 px-4 py-2.5 border-2 border-dashed border-gray-300 rounded-xl text-sm font-medium text-gray-500 hover:border-amber-400 hover:text-amber-600 w-full justify-center transition-all">
            + Add Project
          </button>
        </div>
      )}

      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      <button type="submit" disabled={saving}
        className="flex items-center justify-center gap-2 px-10 py-3 bg-gray-900 text-white text-sm font-bold rounded-xl hover:bg-gray-700 disabled:opacity-50 transition-colors">
        {saving && <Spinner />} Save All Changes
      </button>
    </form>
  );
}

// ─── Photo Edit Modal ─────────────────────────────────────────────────────────

function PhotoEditModal({ photo, onClose, onSaved }: { photo: PhotoData; onClose: () => void; onSaved: () => void }) {
  const [title, setTitle] = useState(photo.title);
  const [description, setDescription] = useState(photo.description ?? "");
  const [link, setLink] = useState(photo.link ?? "");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault(); setSaving(true);
    try {
      await updatePhoto(photo.id, { title, description: description || undefined, link: link || undefined });
      setToast({ msg: "Photo updated!", type: "success" });
      setTimeout(() => { onSaved(); onClose(); }, 700);
    } catch { setToast({ msg: "Failed to save.", type: "error" }); }
    finally { setSaving(false); }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h3 className="font-serif text-xl font-bold text-gray-900">Edit Photo</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-2xl leading-none">×</button>
        </div>
        <div className="px-6 pt-4">
          <div className="relative w-full rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo.imageURL} alt={photo.title} className="w-full h-auto block max-h-48 object-contain" />
          </div>
        </div>
        <form onSubmit={save} className="px-6 py-5 space-y-4">
          <Field label="Title">
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required className={inp} />
          </Field>
          <Field label="Description" hint="(optional · **bold** *italic* - bullet)">
            <textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)}
              placeholder="Tell the story behind this photo…" className={ta} />
          </Field>
          <Field label="External Link" hint="(optional)">
            <input type="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://example.com" className={inp} />
          </Field>
          {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
          <div className="flex gap-3">
            <button type="submit" disabled={saving}
              className="flex items-center justify-center gap-2 flex-1 py-2.5 bg-gray-900 text-white text-sm font-bold rounded-lg hover:bg-gray-700 disabled:opacity-50 transition-colors">
              {saving && <Spinner />} Save Changes
            </button>
            <button type="button" onClick={onClose} className="px-5 py-2.5 border border-gray-200 text-gray-600 text-sm font-medium rounded-lg hover:bg-gray-50">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Video Edit Modal ─────────────────────────────────────────────────────────

function VideoEditModal({ video, onClose, onSaved }: { video: VideoData; onClose: () => void; onSaved: () => void }) {
  const [title, setTitle]       = useState(video.title);
  const [videoURL, setVideoURL] = useState(video.videoURL);
  const [thumbURL, setThumbURL] = useState(video.thumbnail ?? "");
  const [description, setDescription] = useState(video.description ?? "");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault(); setSaving(true);
    try {
      await updateVideo(video.id, {
        title,
        videoURL,
        thumbnail: thumbURL || undefined,
        description: description.trim() || undefined,
      });
      setToast({ msg: "Video updated!", type: "success" });
      setTimeout(() => { onSaved(); onClose(); }, 700);
    } catch { setToast({ msg: "Failed to save.", type: "error" }); }
    finally { setSaving(false); }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h3 className="font-serif text-xl font-bold text-gray-900">Edit Video</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-2xl leading-none">×</button>
        </div>
        <form onSubmit={save} className="px-6 py-5 space-y-4">
          <Field label="Title">
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required className={inp} />
          </Field>
          <Field label="Description" hint="(optional · **bold** *italic* - bullet)">
            <textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)}
              placeholder="Tell the story behind this video…" className={ta} />
          </Field>
          <Field label="Video URL">
            <input type="url" value={videoURL} onChange={(e) => setVideoURL(e.target.value)} required className={inp} />
          </Field>
          <Field label="Thumbnail URL" hint="(optional)">
            <input type="url" value={thumbURL} onChange={(e) => setThumbURL(e.target.value)} className={inp} />
          </Field>
          {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
          <div className="flex gap-3">
            <button type="submit" disabled={saving}
              className="flex items-center justify-center gap-2 flex-1 py-2.5 bg-gray-900 text-white text-sm font-bold rounded-lg hover:bg-gray-700 disabled:opacity-50 transition-colors">
              {saving && <Spinner />} Save Changes
            </button>
            <button type="button" onClick={onClose} className="px-5 py-2.5 border border-gray-200 text-gray-600 text-sm font-medium rounded-lg hover:bg-gray-50">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Photos Tab ───────────────────────────────────────────────────────────────

function PhotosTab() {
  const [photos, setPhotos] = useState<PhotoData[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [link, setLink] = useState("");
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const [editTarget, setEditTarget] = useState<PhotoData | null>(null);
  const [previewURL, setPreviewURL] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const refresh = useCallback(() => getPhotos().then(setPhotos).finally(() => setLoading(false)), []);
  useEffect(() => { refresh(); }, [refresh]);

  function onFileChange() {
    const f = fileRef.current?.files?.[0];
    if (f) setPreviewURL(URL.createObjectURL(f));
    else setPreviewURL(null);
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const file = fileRef.current?.files?.[0];
    if (!file) { setToast({ msg: "Please select an image.", type: "error" }); return; }
    if (!title.trim()) { setToast({ msg: "Please enter a title.", type: "error" }); return; }
    setUploading(true); setProgress(0);
    try {
      const { url: imageURL } = await uploadToCloudinary(file, "photos", setProgress);
      await addPhoto({ imageURL, title: title.trim(), description: description.trim() || undefined, link: link.trim() || undefined });
      setTitle(""); setDescription(""); setLink(""); setPreviewURL(null);
      if (fileRef.current) fileRef.current.value = "";
      await refresh();
      setToast({ msg: "Photo added!", type: "success" });
    } catch (err: unknown) {
      setToast({ msg: err instanceof Error ? err.message : "Upload failed", type: "error" });
    } finally { setUploading(false); setProgress(0); }
  }

  async function handleDelete(p: PhotoData) {
    if (!confirm(`Delete "${p.title}"?`)) return;
    try { await deletePhoto(p.id); await refresh(); setToast({ msg: "Deleted.", type: "success" }); }
    catch { setToast({ msg: "Delete failed.", type: "error" }); }
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="font-serif text-2xl font-bold text-gray-900 flex items-center gap-2">
          Photos
          <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-xs rounded-full font-mono">{photos.length}</span>
        </h2>
        <p className="text-sm text-gray-500 mt-1">Upload images with descriptions. External links are optional.</p>
      </div>

      {/* Add form */}
      <div className="mb-10 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-widest text-amber-600 mb-5">+ Add New Photo</p>
        <form onSubmit={handleAdd} className="space-y-5">
          {/* File picker */}
          <div className="flex gap-4 items-start">
            <div className="flex-1">
              <Field label="Image File *">
                <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:border-amber-400 hover:bg-amber-50/50 transition-all">
                  <input type="file" accept="image/*" ref={fileRef} onChange={onFileChange} className="hidden" />
                  <span className="text-3xl mb-1">📷</span>
                  <span className="text-xs text-gray-500 text-center">Click to choose<br />JPG, PNG, WEBP</span>
                </label>
              </Field>
            </div>
            {previewURL && (
              <div className="w-28 shrink-0">
                <div className="relative rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={previewURL} alt="Preview" className="w-full h-auto block max-h-28 object-contain" />
                  <button type="button"
                    onClick={() => { setPreviewURL(null); if (fileRef.current) fileRef.current.value = ""; }}
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/50 text-white text-xs flex items-center justify-center">
                    ×
                  </button>
                </div>
              </div>
            )}
          </div>

          <Field label="Title *">
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Golden Hour at the Marina" className={inp} />
          </Field>
          <Field label="Description" hint="(optional · **bold** *italic* - bullet)">
            <textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)}
              placeholder={"Tell the story behind this photo…\n\n**Camera**: Sony A7IV\n- Shot at golden hour"} className={ta} />
          </Field>
          <Field label="External Link" hint="(optional)">
            <input type="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://example.com" className={inp} />
          </Field>

          {uploading && <ProgressBar value={progress} />}
          {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

          <button type="submit" disabled={uploading}
            className="flex items-center justify-center gap-2 px-8 py-3 bg-gray-900 text-white text-sm font-bold rounded-xl hover:bg-gray-700 disabled:opacity-50 transition-colors w-full sm:w-auto">
            {uploading ? <><Spinner /> Uploading {progress}%…</> : <>📷 Add Photo</>}
          </button>
        </form>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex items-center gap-3 text-gray-500 text-sm py-4"><SpinnerDark /> Loading…</div>
      ) : photos.length === 0 ? (
        <div className="text-center py-16 text-gray-400 text-sm"><p className="text-4xl mb-3">🖼</p>No photos yet.</div>
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-5">
          {photos.map((p) => (
            <div key={p.id} className="mb-5 break-inside-avoid bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
              {/* Full natural aspect ratio image */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.imageURL} alt={p.title} className="w-full h-auto block" />
              <div className="p-4">
                <p className="font-serif font-bold text-gray-900 text-base leading-snug">{p.title}</p>
                {p.description && (
                  <p className="text-xs text-gray-500 mt-1.5 line-clamp-2 leading-relaxed">
                    {p.description.replace(/\*\*|##|\*/g, "")}
                  </p>
                )}
                {p.link && (
                  <a href={p.link} target="_blank" rel="noopener noreferrer"
                    className="inline-block mt-1 text-xs text-amber-600 hover:text-amber-800">
                    🔗 {p.link.replace(/^https?:\/\//, "").slice(0, 30)}
                  </a>
                )}
                <div className="flex gap-2 mt-3">
                  <button onClick={() => setEditTarget(p)}
                    className="flex-1 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-lg transition-colors">
                    ✏️ Edit
                  </button>
                  <button onClick={() => handleDelete(p)}
                    className="flex-1 py-2 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold rounded-lg transition-colors">
                    🗑 Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editTarget && <PhotoEditModal photo={editTarget} onClose={() => setEditTarget(null)} onSaved={refresh} />}
    </div>
  );
}

// ─── Videos Tab ───────────────────────────────────────────────────────────────

function VideosTab() {
  const [videos, setVideos] = useState<VideoData[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [title, setTitle]             = useState("");
  const [description, setDescription] = useState("");
  const [videoURL, setVideoURL]       = useState("");
  const [thumbURL, setThumbURL]       = useState("");
  const [useYT, setUseYT] = useState(true);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const [editTarget, setEditTarget] = useState<VideoData | null>(null);
  const videoFileRef = useRef<HTMLInputElement>(null);
  const thumbFileRef = useRef<HTMLInputElement>(null);

  const refresh = useCallback(() => getVideos().then(setVideos).finally(() => setLoading(false)), []);
  useEffect(() => { refresh(); }, [refresh]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) { setToast({ msg: "Please enter a title.", type: "error" }); return; }
    setUploading(true);
    try {
      let finalVideoURL = videoURL;
      let finalThumbURL = thumbURL;
      if (!useYT) {
        const vf = videoFileRef.current?.files?.[0];
        if (!vf) { setToast({ msg: "Please select a video file.", type: "error" }); setUploading(false); return; }
        ({ url: finalVideoURL } = await uploadToCloudinary(vf, "videos", setProgress));
        const tf = thumbFileRef.current?.files?.[0];
        if (tf) ({ url: finalThumbURL } = await uploadToCloudinary(tf, "thumbnails"));
      }
      await addVideo({
        title: title.trim(),
        videoURL: finalVideoURL,
        thumbnail: finalThumbURL || undefined,
        description: description.trim() || undefined,
      });
      setTitle(""); setDescription(""); setVideoURL(""); setThumbURL("");
      if (videoFileRef.current) videoFileRef.current.value = "";
      if (thumbFileRef.current) thumbFileRef.current.value = "";
      await refresh();
      setToast({ msg: "Video added!", type: "success" });
    } catch (err: unknown) {
      setToast({ msg: err instanceof Error ? err.message : "Upload failed", type: "error" });
    } finally { setUploading(false); setProgress(0); }
  }

  async function handleDelete(v: VideoData) {
    if (!confirm(`Delete "${v.title}"?`)) return;
    try { await deleteVideo(v.id); await refresh(); setToast({ msg: "Deleted.", type: "success" }); }
    catch { setToast({ msg: "Delete failed.", type: "error" }); }
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="font-serif text-2xl font-bold text-gray-900 flex items-center gap-2">
          Videos
          <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-xs rounded-full font-mono">{videos.length}</span>
        </h2>
        <p className="text-sm text-gray-500 mt-1">Add YouTube/Vimeo links or upload video files.</p>
      </div>

      {/* Add form */}
      <div className="mb-10 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-widest text-amber-600 mb-5">+ Add New Video</p>
        <form onSubmit={handleAdd} className="space-y-5">
          <Field label="Title *">
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Showreel 2024" className={inp} />
          </Field>
          <Field label="Description" hint="(optional · **bold** *italic* - bullet)">
            <textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)}
              placeholder={"Tell the story behind this video…\n\n**Director**: You\n- Shot on location"} className={ta} />
          </Field>
          <Field label="Source">
            <div className="flex gap-2">
              {[{ val: true, label: "🔗 YouTube / URL" }, { val: false, label: "📁 Upload File" }].map(({ val, label }) => (
                <button key={label} type="button" onClick={() => setUseYT(val)}
                  className={`px-4 py-2.5 rounded-lg border text-sm font-medium transition-all ${
                    useYT === val ? "bg-gray-900 text-white border-gray-900" : "bg-white text-gray-600 border-gray-200 hover:border-gray-400"
                  }`}>
                  {label}
                </button>
              ))}
            </div>
          </Field>

          {useYT ? (
            <>
              <Field label="Video URL *">
                <input type="url" value={videoURL} onChange={(e) => setVideoURL(e.target.value)} placeholder="https://youtube.com/watch?v=..." required className={inp} />
              </Field>
              <Field label="Thumbnail URL" hint="(optional)">
                <input type="url" value={thumbURL} onChange={(e) => setThumbURL(e.target.value)} placeholder="https://img.youtube.com/vi/ID/maxresdefault.jpg" className={inp} />
              </Field>
            </>
          ) : (
            <>
              <Field label="Video File *">
                <input type="file" accept="video/*" ref={videoFileRef} className="w-full text-sm text-gray-600 file:mr-3 file:px-4 file:py-2 file:rounded-lg file:border file:border-gray-200 file:bg-gray-50 file:text-sm file:font-medium file:cursor-pointer hover:file:bg-gray-100" />
              </Field>
              <Field label="Thumbnail Image" hint="(optional)">
                <input type="file" accept="image/*" ref={thumbFileRef} className="w-full text-sm text-gray-600 file:mr-3 file:px-4 file:py-2 file:rounded-lg file:border file:border-gray-200 file:bg-gray-50 file:text-sm file:font-medium file:cursor-pointer hover:file:bg-gray-100" />
              </Field>
            </>
          )}

          {uploading && <ProgressBar value={progress} />}
          {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

          <button type="submit" disabled={uploading}
            className="flex items-center justify-center gap-2 px-8 py-3 bg-gray-900 text-white text-sm font-bold rounded-xl hover:bg-gray-700 disabled:opacity-50 transition-colors w-full sm:w-auto">
            {uploading ? <><Spinner /> Uploading {progress}%…</> : <>🎬 Add Video</>}
          </button>
        </form>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex items-center gap-3 text-gray-500 text-sm py-4"><SpinnerDark /> Loading…</div>
      ) : videos.length === 0 ? (
        <div className="text-center py-16 text-gray-400 text-sm"><p className="text-4xl mb-3">🎬</p>No videos yet.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {videos.map((v) => (
            <div key={v.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
              <div className="aspect-video relative bg-gray-100 overflow-hidden">
                {v.thumbnail ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={v.thumbnail} alt={v.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300 text-5xl">🎬</div>
                )}
              </div>
              <div className="p-4">
                <p className="font-serif font-bold text-gray-900 text-base truncate">{v.title}</p>
                {v.description ? (
                  <p className="text-xs text-gray-500 mt-1.5 line-clamp-2 leading-relaxed">
                    {v.description.replace(/\*\*|##|\*/g, "")}
                  </p>
                ) : (
                  <p className="text-xs text-gray-400 mt-1 truncate">{v.videoURL}</p>
                )}
                <div className="flex gap-2 mt-3">
                  <button onClick={() => setEditTarget(v)}
                    className="flex-1 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-lg transition-colors">
                    ✏️ Edit
                  </button>
                  <button onClick={() => handleDelete(v)}
                    className="flex-1 py-2 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold rounded-lg transition-colors">
                    🗑 Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editTarget && <VideoEditModal video={editTarget} onClose={() => setEditTarget(null)} onSaved={refresh} />}
    </div>
  );
}

// ─── Admin Shell ─────────────────────────────────────────────────────────────

type Tab = "bio" | "photos" | "videos";

export default function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [tab, setTab] = useState<Tab>("bio");

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => { setUser(u); setChecking(false); });
  }, []);

  if (checking) return <div className="min-h-screen flex items-center justify-center bg-[#FAF8F5]"><SpinnerDark /></div>;
  if (!user) return <LoginScreen onLogin={setUser} />;

  const tabs: { id: Tab; label: string; emoji: string }[] = [
    { id: "bio",    label: "Profile",  emoji: "👤" },
    { id: "photos", label: "Photos",   emoji: "📷" },
    { id: "videos", label: "Videos",   emoji: "🎬" },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F5] font-sans">
      {/* Top bar */}
      <nav className="fixed top-0 w-full z-40 bg-white/95 backdrop-blur border-b border-gray-200">
        <div className="flex items-center justify-between h-14 px-6 max-w-screen-xl mx-auto">
          <div className="flex items-center gap-2">
            <span className="font-serif font-bold text-gray-900">Portfolio</span>
            <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-xs font-bold rounded">Admin</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden sm:block text-xs text-gray-500">{user.email}</span>
            <button onClick={() => signOut(auth)}
              className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors">
              Sign Out
            </button>
          </div>
        </div>
      </nav>

      <div className="flex pt-14 min-h-screen">
        {/* Sidebar */}
        <aside className="hidden md:flex flex-col w-52 shrink-0 border-r border-gray-200 bg-white pt-8 px-3 gap-1">
          {tabs.map(({ id, label, emoji }) => (
            <button key={id} onClick={() => setTab(id)}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-left transition-all ${
                tab === id ? "bg-amber-50 text-amber-800 font-semibold" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}>
              <span>{emoji}</span>{label}
            </button>
          ))}
          <div className="mt-auto pb-6 pt-4 border-t border-gray-100">
            <a href="/" target="_blank" className="flex items-center gap-2 px-3 py-2 text-xs text-gray-500 hover:text-amber-700 transition-colors">
              🌐 View Live Site
            </a>
          </div>
        </aside>

        {/* Mobile bottom tabs */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 flex bg-white border-t border-gray-200">
          {tabs.map(({ id, label, emoji }) => (
            <button key={id} onClick={() => setTab(id)}
              className={`flex-1 flex flex-col items-center py-3 gap-0.5 text-xs font-medium transition-colors ${
                tab === id ? "text-amber-700" : "text-gray-500"
              }`}>
              <span className="text-lg">{emoji}</span>{label}
            </button>
          ))}
        </div>

        <main className="flex-1 px-6 py-8 pb-24 md:pb-8 overflow-y-auto">
          <div className="max-w-4xl mx-auto">
            {tab === "bio"    && <BioTab />}
            {tab === "photos" && <PhotosTab />}
            {tab === "videos" && <VideosTab />}
          </div>
        </main>
      </div>
    </div>
  );
}
