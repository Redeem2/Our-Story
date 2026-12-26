import { AnimatePresence, motion } from "framer-motion";
import { Archive, Camera, ChevronRight, Mail, Palette, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Section } from "../lib/types";

type MobileMenuProps = { open: boolean; onClose: () => void; onNavigate: (section: Section) => void };
const links: Array<{ id: Section; label: string; icon: LucideIcon }> = [
  { id: "home", label: "The letter", icon: Mail }, { id: "archive", label: "Keepsake archive", icon: Archive },
  { id: "gallery", label: "Our gallery", icon: Camera }, { id: "design", label: "Design your keepsake", icon: Palette }
];

export function MobileMenu({ open, onClose, onNavigate }: MobileMenuProps) {
  return <AnimatePresence>{open && <motion.div className="mobile-menu" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}><button className="icon-button" onClick={onClose} aria-label="Close menu"><X size={20}/></button><p className="eyebrow">OUR STORY</p><h2>Every day is a page.</h2>{links.map(({ id, label, icon: Icon }) => <button className="menu-link" key={id} onClick={() => { onNavigate(id); onClose(); }}><Icon size={18}/>{label}<ChevronRight size={16}/></button>)}</motion.div>}</AnimatePresence>;
}
