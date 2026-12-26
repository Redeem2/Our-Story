"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import type { EventItem, LetterDraft } from "../lib/types";

type LetterReaderModalProps = { event: EventItem; letter: LetterDraft; editMode: boolean; onClose: () => void; onChange: (patch: Partial<LetterDraft>) => void };

export function LetterReaderModal({ event, letter, editMode, onClose, onChange }: LetterReaderModalProps) {
  useEffect(() => {
    const onKeyDown = (keyboardEvent: KeyboardEvent) => { if (keyboardEvent.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKeyDown); document.body.style.overflow = previousOverflow; };
  }, [onClose]);

  return <AnimatePresence><motion.div className="letter-reader-backdrop" role="dialog" aria-modal="true" aria-label={`${event.title} letter`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}><motion.div className="letter-reader-modal" initial={{ opacity: 0, y: 26, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 18, scale: .98 }} transition={{ duration: .35, ease: [0.22, 1, 0.36, 1] }} onClick={event => event.stopPropagation()}><button className="reader-close" onClick={onClose} aria-label="Close letter"><X size={19}/></button><div className="reader-kicker">Our Story · {event.title}</div>{editMode ? <input className="reader-title-input" value={letter.title} placeholder="Letter title" onChange={inputEvent => onChange({ title: inputEvent.target.value })}/> : <h2>{letter.title || "A letter for you"}</h2>}<div className="reader-date">{event.eventDate}</div>{editMode ? <textarea className="reader-body-input" value={letter.body} placeholder="Write the words you want to keep..." onChange={inputEvent => onChange({ body: inputEvent.target.value })}/> : <div className="reader-body">{letter.body ? letter.body.split("\n").map((line, index) => line ? <p key={index}>{line}</p> : <br key={index}/>) : <p className="reader-empty">This page is waiting for its first words. Switch to Edit Mode to begin.</p>}</div>}{editMode ? <input className="reader-ps-input" value={letter.postscript} placeholder="P.S. (optional)" onChange={inputEvent => onChange({ postscript: inputEvent.target.value })}/> : letter.postscript && <p className="reader-ps"><span>P.S.</span> {letter.postscript}</p>}<div className="reader-signature"><span>With all my love, always</span><strong>R &amp; F</strong></div>{editMode && <div className="reader-saved"><span></span> Saved on this device</div>}</motion.div></motion.div></AnimatePresence>;
}
