"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ImagePlus, Pencil, Trash2 } from "lucide-react";
import type { Memory } from "../lib/types";

export function GalleryView({ memories, editMode, onBack, onAdd, onUpdate, onDelete }: { memories: Memory[]; editMode: boolean; onBack: () => void; onAdd: () => void; onUpdate: (memory: Memory) => void; onDelete: (id: string) => void }) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Memory | null>(null);
  const startEdit = (memory: Memory) => { setEditingId(memory.id); setDraft({ ...memory }); };
  const saveEdit = () => { if (draft?.title.trim()) onUpdate({ ...draft, title: draft.title.trim(), caption: draft.caption.trim() }); setEditingId(null); setDraft(null); };
  return <motion.div className="content-view" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}><button className="back-link" onClick={onBack}><ArrowLeft size={14}/> Back to the letter</button><div className="view-heading"><div><p className="eyebrow">THE MEMORY GALLERY</p><h1>Little pieces<br/><i>of us.</i></h1></div><button className="outline-button" onClick={onAdd}><ImagePlus size={15}/> Add memory</button></div>{memories.length === 0 ? <div className="empty-state"><ImagePlus size={22}/><h2>No memories yet.</h2><p>Upload a photo or video when you are ready to keep a moment here.</p><button className="primary-button" onClick={onAdd}>Add your first memory <ImagePlus size={15}/></button></div> : <div className="memory-grid">{memories.map(memory => <motion.div whileHover={{ y: -5, rotate: 0 }} key={memory.id} className={`memory-card ${memory.color}`}><div className="memory-art">{memory.fileUrl && memory.mediaType === "video" ? <video src={memory.fileUrl} controls aria-label={memory.title}/> : memory.fileUrl ? <img src={memory.fileUrl} alt={memory.caption || memory.title}/> : <span>{memory.emoji}</span>}</div>{editingId === memory.id && draft ? <div className="memory-edit"><input value={draft.title} onChange={event => setDraft({ ...draft, title: event.target.value })} aria-label="Memory title"/><textarea value={draft.caption} onChange={event => setDraft({ ...draft, caption: event.target.value })} aria-label="Memory caption"/><button className="primary-button" onClick={saveEdit}>Save</button></div> : <div className="memory-meta"><small>{memory.date}</small><b>{memory.title}</b><p>{memory.caption}</p>{editMode && <div className="memory-actions"><button onClick={() => startEdit(memory)} aria-label={`Edit ${memory.title}`}><Pencil size={13}/> Edit</button><button onClick={() => onDelete(memory.id)} aria-label={`Delete ${memory.title}`}><Trash2 size={13}/> Delete</button></div>}</div>}</motion.div>)}</div>}</motion.div>;
}
