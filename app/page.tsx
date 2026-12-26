"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, CalendarDays, ChevronRight, Clock3, Heart, ImagePlus, PenLine, Plus, X } from "lucide-react";
import { AmbientMusicPlayer } from "../components/AmbientMusicPlayer";
import { ArchiveView } from "../components/ArchiveView";
import { DesignView } from "../components/DesignView";
import { GalleryView } from "../components/GalleryView";
import { MobileMenu } from "../components/MobileMenu";
import { RelationshipCounter } from "../components/RelationshipCounter";
import { SiteHeader } from "../components/SiteHeader";
import { LetterReaderModal } from "../components/LetterReaderModal";
import { themeClass } from "../lib/data";
import type { EventItem, LetterDraft, Memory, Section, ThemeName } from "../lib/types";

const STORAGE_KEY = "our-story.archive.v1";
const blankLetter: LetterDraft = { title: "", body: "", postscript: "", updatedAt: "" };

export default function Home() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [letters, setLetters] = useState<Record<string, LetterDraft>>({});
  const [activeEvent, setActiveEvent] = useState<EventItem | null>(null);
  const [mode, setMode] = useState<"gift" | "edit">("gift");
  const [opened, setOpened] = useState(false);
  const [section, setSection] = useState<Section>("home");
  const [showMenu, setShowMenu] = useState(false);
  const [showChapterModal, setShowChapterModal] = useState(false);
  const [showMemoryModal, setShowMemoryModal] = useState(false);
  const [musicUrl, setMusicUrl] = useState("");
  const [storageError, setStorageError] = useState("");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) return;
      const parsed = JSON.parse(saved) as { events?: EventItem[]; memories?: Memory[]; letters?: Record<string, LetterDraft>; musicUrl?: string };
      setEvents(parsed.events ?? []); setMemories((parsed.memories ?? []).map(memory => { const storedUrl = memory.storageUrl || memory.fileUrl; return storedUrl?.startsWith("blob:") ? { ...memory, fileUrl: undefined, storageUrl: undefined } : { ...memory, fileUrl: storedUrl, storageUrl: storedUrl }; })); setLetters(parsed.letters ?? {}); setMusicUrl(parsed.musicUrl ?? process.env.NEXT_PUBLIC_AMBIENT_MUSIC_URL ?? "");
      if (parsed.events?.[0]) setActiveEvent(parsed.events[0]);
    } catch { setStorageError("Your saved keepsakes could not be loaded. You can still create new ones."); }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ events, memories, letters, musicUrl })); setStorageError(""); }
    catch { setStorageError("Changes could not be saved on this device."); }
  }, [events, memories, letters, musicUrl]);

  const selectEvent = (event: EventItem) => { setActiveEvent(event); setOpened(false); setSection("home"); };
  const createChapter = (event: EventItem) => { setEvents(current => [event, ...current]); setActiveEvent(event); setOpened(true); setMode("edit"); setShowChapterModal(false); };
  const deleteChapter = (id: string) => { if (!window.confirm("Delete this chapter and its letter?")) return; setEvents(current => current.filter(event => event.id !== id)); setLetters(current => { const next = { ...current }; delete next[id]; return next; }); if (activeEvent?.id === id) { setActiveEvent(null); setOpened(false); setSection("archive"); } };
  const updateLetter = (patch: Partial<LetterDraft>) => { if (!activeEvent) return; setLetters(current => ({ ...current, [activeEvent.id]: { ...blankLetter, ...current[activeEvent.id], ...patch, updatedAt: new Date().toISOString() } })); };
  const updateTheme = (theme: ThemeName) => { if (!activeEvent) return; const updated = { ...activeEvent, theme }; setActiveEvent(updated); setEvents(current => current.map(event => event.id === updated.id ? updated : event)); };

  return <main className={`app-shell ${themeClass[activeEvent?.theme ?? "Soft Blush"]}`}>
    <MobileMenu open={showMenu} onClose={() => setShowMenu(false)} onNavigate={setSection}/>
    <SiteHeader section={section} mode={mode} onSectionChange={setSection} onModeToggle={() => setMode(current => current === "gift" ? "edit" : "gift")} onMenuOpen={() => setShowMenu(true)}/>
    {storageError && <div className="storage-warning">{storageError}</div>}
    <section className="page-wrap">
      {section === "home" && <HomeView activeEvent={activeEvent} mode={mode} opened={opened} letter={activeEvent ? letters[activeEvent.id] ?? blankLetter : blankLetter} musicUrl={musicUrl} onDraftChange={updateLetter} onEventChange={selectEvent} onOpen={() => setOpened(true)} onClose={() => setOpened(false)} onArchive={() => setSection("archive")} onAdd={() => setShowChapterModal(true)} onCreate={() => setShowChapterModal(true)}/>} 
      {section === "archive" && <ArchiveView events={events} editMode={mode === "edit"} onBack={() => setSection("home")} onSelect={selectEvent} onDelete={deleteChapter} onCreate={() => setShowChapterModal(true)}/>} 
      {section === "gallery" && <GalleryView memories={memories} editMode={mode === "edit"} onBack={() => setSection("home")} onAdd={() => setShowMemoryModal(true)} onUpdate={memory => setMemories(current => current.map(item => item.id === memory.id ? memory : item))} onDelete={id => { if (window.confirm("Delete this memory?")) setMemories(current => current.filter(item => item.id !== id)); }}/>} 
      {section === "design" && <DesignView activeEvent={activeEvent} onTheme={updateTheme} musicUrl={musicUrl} onMusicUrlChange={setMusicUrl}/>} 
    </section>
    {mode === "edit" && <motion.button className="edit-fab" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}><PenLine size={16}/> Edit mode is on</motion.button>}
    {opened && activeEvent && <LetterReaderModal event={activeEvent} letter={letters[activeEvent.id] ?? blankLetter} editMode={mode === "edit"} onClose={() => setOpened(false)} onChange={updateLetter}/>} 
    {showChapterModal && <ChapterModal onClose={() => setShowChapterModal(false)} onCreate={createChapter}/>} 
    {showMemoryModal && <MemoryModal onClose={() => setShowMemoryModal(false)} onCreate={memory => { setMemories(current => [memory, ...current]); setShowMemoryModal(false); }}/>} 
  </main>;
}

type HomeViewProps = { activeEvent: EventItem | null; mode: "gift" | "edit"; opened: boolean; letter: LetterDraft; musicUrl: string; onDraftChange: (patch: Partial<LetterDraft>) => void; onEventChange: (event: EventItem) => void; onOpen: () => void; onClose: () => void; onArchive: () => void; onAdd: () => void; onCreate: () => void };

function HomeView({ activeEvent, mode, opened, letter, musicUrl, onDraftChange, onEventChange, onOpen, onClose, onArchive, onAdd, onCreate }: HomeViewProps) {
  if (!activeEvent) return <div className="empty-home"><span className="brand-mark"><Heart size={18} fill="currentColor"/></span><p className="eyebrow">YOUR PRIVATE KEEPSAKE</p><h1>Your story starts<br/><i>with one chapter.</i></h1><p>There is nothing here yet — and that is a beautiful place to begin.</p><button className="primary-button" onClick={onCreate}>Create your first chapter <Plus size={15}/></button><button className="text-link" onClick={onArchive}>Explore the empty archive <ChevronRight size={14}/></button></div>;
  return <>
    <motion.div className="hero-intro" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}><div><p className="eyebrow">{formatDate(activeEvent.eventDate)} <span>✦</span> {activeEvent.title.toUpperCase()}</p><h1>A letter for you<em>.</em></h1><p className="lede">A small corner of the internet, made just for us.</p></div><div className="relationship"><span className="tiny-heart">♥</span><div><span>together for</span><RelationshipCounter/></div></div></motion.div>
    <div className="event-strip"><div className="strip-label"><CalendarDays size={16}/> Our chapters</div><div className="event-pills">{[activeEvent].map(event => <button key={event.id} className="event-pill selected" onClick={() => onEventChange(event)}><span>{event.title}</span><small>Current chapter</small></button>)}</div><button className="add-button" onClick={onAdd}><Plus size={15}/> Add chapter</button></div>
    <div className="letter-layout"><aside className="side-note"><span className="side-number">01</span><span>THE<br/>MONTHSARY<br/>LETTER</span><div className="vertical-rule"></div><span className="side-date">{activeEvent.eventDate.replaceAll("-", ".")}</span></aside><div className={`letter-stage ${opened ? "is-open" : ""}`}><div className="envelope-scene"><motion.div className="envelope" initial={false} animate={{ opacity: opened ? .28 : 1, scale: opened ? .96 : 1 }}><div className="envelope-pocket"></div><motion.div className="envelope-flap" animate={{ rotateX: opened ? -178 : 0 }} transition={{ duration: .85, ease: [0.22, 1, 0.36, 1] }}></motion.div><motion.button className="wax-seal" onClick={onOpen} animate={{ scale: opened ? .7 : 1, opacity: opened ? 0 : 1, rotate: opened ? -12 : 0 }} transition={{ duration: .3 }} aria-label="Open sealed letter">♥</motion.button><span className="envelope-kicker">{letter.body ? "A letter, sealed with love" : "A fresh page, waiting for you"}</span><span className="envelope-title">For my favorite<br/><i>person.</i></span><span className="envelope-hint">{opened ? "Opened with love" : "Tap the seal to open"}</span></motion.div><AnimatePresence>{opened && <motion.article className="letter-paper" initial={{ opacity: 0, y: 150, scale: .97 }} animate={{ opacity: 1, y: -90, scale: 1 }} transition={{ delay: .42, duration: .75, ease: [0.22, 1, 0.36, 1] }}><div className="paper-header"><span>Our Story · {activeEvent.title}</span><button onClick={onClose} className="paper-close">close letter <X size={13}/></button></div>{mode === "edit" ? <><input className="letter-title-editor" value={letter.title} placeholder="Letter title" onChange={event => onDraftChange({ title: event.target.value })}/><textarea className="letter-editor" placeholder="Start writing what you want to remember..." value={letter.body} onChange={event => onDraftChange({ body: event.target.value })}/><input className="letter-ps-editor" value={letter.postscript} placeholder="P.S. (optional)" onChange={event => onDraftChange({ postscript: event.target.value })}/></> : <><h2>{letter.title || "For you, on our"}<br/><i>{activeEvent.title.toLowerCase()}.</i></h2><div className="letter-copy">{letter.body ? letter.body.split("\n").map((line, index) => line ? <p key={index}>{line}</p> : <br key={index}/>) : <p className="letter-placeholder">This letter is still waiting for its first words. Switch to Edit Mode to begin.</p>}{letter.postscript && <p className="postscript">P.S. {letter.postscript}</p>}</div></>}<div className="paper-footer"><span>{letter.updatedAt ? "Draft saved locally" : "With all my love, always"}</span><strong>R &amp; F</strong></div>{mode === "edit" && <span className="saved"><span></span> Saved on this device</span>}</motion.article>}</AnimatePresence></div></div><aside className="letter-aside"><div className="aside-card"><span className="mini-label">THIS CHAPTER</span><h3>{activeEvent.subtitle || "A new chapter in your story"}</h3><div className="line"></div><p>“The little things are the big things.”</p><span className="quote-mark">“</span></div><button className="text-link" onClick={onArchive}>Open the archive <ChevronRight size={14}/></button></aside></div>
    <div className="home-bottom"><div className="next-memory"><span className="mini-label">NEXT CHAPTER</span><div><b>Whenever you are ready</b><span>Your next little forever is waiting.</span></div><Clock3 size={17}/></div><AmbientMusicPlayer sourceUrl={musicUrl}/></div>
  </>;
}

function ChapterModal({ onClose, onCreate }: { onClose: () => void; onCreate: (event: EventItem) => void }) {
  const [title, setTitle] = useState(""); const [date, setDate] = useState(""); const [subtitle, setSubtitle] = useState(""); const [error, setError] = useState("");
  const submit = () => { if (!title.trim() || !date) { setError("Please add a title and date before saving."); return; } onCreate({ id: crypto.randomUUID(), title: title.trim(), eventDate: date, subtitle: subtitle.trim(), theme: "Soft Blush", accent: "#c87979" }); };
  return <ModalShell title="Add a moment worth keeping." eyebrow="NEW CHAPTER" onClose={onClose}><input autoFocus placeholder="Chapter title" value={title} onChange={event => setTitle(event.target.value)}/><input placeholder="Date" type="date" value={date} onChange={event => setDate(event.target.value)}/><input placeholder="A short subtitle (optional)" value={subtitle} onChange={event => setSubtitle(event.target.value)}/>{error && <p className="form-error">{error}</p>}<button className="primary-button" onClick={submit}>Save chapter <Heart size={15} fill="currentColor"/></button></ModalShell>;
}

function MemoryModal({ onClose, onCreate }: { onClose: () => void; onCreate: (memory: Memory) => void }) {
  const [title, setTitle] = useState(""); const [caption, setCaption] = useState(""); const [file, setFile] = useState<File | null>(null); const [error, setError] = useState(""); const [saving, setSaving] = useState(false);
  const submit = async () => { if (!title.trim()) { setError("Please add a title for this memory."); return; } if (file && !["image/jpeg", "image/png", "image/webp", "video/mp4", "video/webm"].includes(file.type)) { setError("Please choose a JPG, PNG, WebP, MP4, or WebM file."); return; } if (file && file.size > 25 * 1024 * 1024) { setError("Please keep uploads under 25 MB."); return; } setSaving(true); try { const fileUrl = file ? await readFileAsDataUrl(file) : undefined; onCreate({ id: crypto.randomUUID(), date: new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }), title: title.trim(), caption: caption.trim(), color: "rose", emoji: "♥", fileUrl, storageUrl: fileUrl, mediaType: file?.type.startsWith("video/") ? "video" : "image", tags: [] }); } catch { setError("This file could not be read. Please try another image."); } finally { setSaving(false); } };
  return <ModalShell title="Keep a little moment." eyebrow="NEW MEMORY" onClose={onClose}><input autoFocus placeholder="Memory title" value={title} onChange={event => setTitle(event.target.value)}/><input placeholder="Caption (optional)" value={caption} onChange={event => setCaption(event.target.value)}/><label className="upload-field"><ImagePlus size={16}/><span>{file ? file.name : "Choose a photo or video"}</span><input type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" onChange={event => setFile(event.target.files?.[0] ?? null)}/></label>{error && <p className="form-error">{error}</p>}<button className="primary-button" onClick={submit} disabled={saving}>{saving ? "Saving memory..." : "Save memory"} <ImagePlus size={15}/></button></ModalShell>;
}

function readFileAsDataUrl(file: File) { return new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Invalid file")); reader.onerror = () => reject(reader.error ?? new Error("Unable to read file")); reader.readAsDataURL(file); }); }

function ModalShell({ eyebrow, title, onClose, children }: { eyebrow: string; title: string; onClose: () => void; children: React.ReactNode }) { return <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={onClose}><motion.div className="modal" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} onClick={event => event.stopPropagation()}><button className="icon-button modal-close" onClick={onClose} aria-label="Close"><X size={18}/></button><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{children}</motion.div></motion.div>; }

function formatDate(date: string) { return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }).toUpperCase(); }
