"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ChevronLeft, ChevronRight, ImagePlus, Pencil, Trash2, X } from "lucide-react";
import type { Memory } from "../lib/types";

export function GalleryView({ memories, editMode, onBack, onAdd, onUpdate, onDelete }: { memories: Memory[]; editMode: boolean; onBack: () => void; onAdd: () => void; onUpdate: (memory: Memory) => void; onDelete: (id: string) => void }) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Memory | null>(null);
  const [motionMode, setMotionMode] = useState<"carousel" | "filmstrip">("carousel");
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightbox, setLightbox] = useState<Memory | null>(null);
  const startEdit = (memory: Memory) => { setEditingId(memory.id); setDraft({ ...memory }); };
  const saveEdit = () => { if (draft?.title.trim()) onUpdate({ ...draft, title: draft.title.trim(), caption: draft.caption.trim() }); setEditingId(null); setDraft(null); };
  const move = (direction: number) => setActiveIndex(current => (current + direction + memories.length) % memories.length);
  const media = (memory: Memory) => <MemoryArtwork memory={memory}/>;
  return <motion.div className="content-view" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}><button className="back-link" onClick={onBack}><ArrowLeft size={14}/> Back to the letter</button><div className="view-heading"><div><p className="eyebrow">THE MEMORY GALLERY</p><h1>Little pieces<br/><i>of us.</i></h1></div><div className="gallery-toolbar"><button className={motionMode === "carousel" ? "selected-mode" : ""} onClick={() => setMotionMode("carousel")}>Carousel</button><button className={motionMode === "filmstrip" ? "selected-mode" : ""} onClick={() => setMotionMode("filmstrip")}>Film strip</button><button className="outline-button" onClick={onAdd}><ImagePlus size={15}/> Add memory</button></div></div>{memories.length === 0 ? <div className="empty-state"><ImagePlus size={22}/><h2>No memories yet.</h2><p>Upload a photo or video when you are ready to keep a moment here.</p><button className="primary-button" onClick={onAdd}>Add your first memory <ImagePlus size={15}/></button></div> : motionMode === "carousel" ? <div className="gallery-carousel"><button className="gallery-arrow" onClick={() => move(-1)} aria-label="Previous memory"><ChevronLeft/></button><motion.div key={memories[activeIndex].id} className="memory-card featured-memory" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} onClick={() => setLightbox(memories[activeIndex])}><div className="memory-art">{media(memories[activeIndex])}</div><div className="memory-meta"><small>{memories[activeIndex].date}</small><b>{memories[activeIndex].title}</b><p>{memories[activeIndex].caption}</p></div></motion.div><button className="gallery-arrow" onClick={() => move(1)} aria-label="Next memory"><ChevronRight/></button></div> : <div className="memory-grid filmstrip-grid">{memories.map((memory, index) => <motion.div whileHover={{ y: -7, rotate: index % 2 ? 1 : -1 }} key={memory.id} className={`memory-card ${memory.color}`} onClick={() => { setActiveIndex(index); setLightbox(memory); }}><div className="memory-art">{media(memory)}</div>{editingId === memory.id && draft ? <div className="memory-edit"><input value={draft.title} onChange={event => setDraft({ ...draft, title: event.target.value })}/><textarea value={draft.caption} onChange={event => setDraft({ ...draft, caption: event.target.value })}/><button className="primary-button" onClick={saveEdit}>Save</button></div> : <div className="memory-meta"><small>{memory.date}</small><b>{memory.title}</b><p>{memory.caption}</p>{editMode && <div className="memory-actions"><button onClick={event => { event.stopPropagation(); startEdit(memory); }}><Pencil size={13}/> Edit</button><button onClick={event => { event.stopPropagation(); onDelete(memory.id); }}><Trash2 size={13}/> Delete</button></div>}</div>}</motion.div>)}</div>}{lightbox && <div className="lightbox" onClick={() => setLightbox(null)}><div className="lightbox-inner" onClick={event => event.stopPropagation()}><button className="lightbox-close" onClick={() => setLightbox(null)}><X/></button><div className="lightbox-media">{media(lightbox)}</div><p>{lightbox.caption}</p></div></div>}</motion.div>;
}

function MemoryArtwork({ memory }: { memory: Memory }) {
  const [failed, setFailed] = useState(false);
  const candidate = memory.storageUrl || memory.fileUrl;
  const source = candidate?.startsWith("blob:") ? undefined : candidate;
  if (!source || failed) return <span className="memory-placeholder"><span>{memory.title.trim().charAt(0).toUpperCase() || "♥"}</span><small>memory kept here</small></span>;
  if (memory.mediaType === "video") return <video src={source} controls aria-label={memory.title} onError={() => setFailed(true)}/>;
  return <img src={source} alt={memory.caption || memory.title} onError={() => setFailed(true)}/>;
}
