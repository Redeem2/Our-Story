import { Heart, Menu } from "lucide-react";
import type { Section } from "../lib/types";

type SiteHeaderProps = { section: Section; mode: "gift" | "edit"; onSectionChange: (section: Section) => void; onModeToggle: () => void; onMenuOpen: () => void };

export function SiteHeader({ section, mode, onSectionChange, onModeToggle, onMenuOpen }: SiteHeaderProps) {
  return <header className="topbar"><button className="brand" onClick={() => onSectionChange("home")}><span className="brand-mark"><Heart size={15} fill="currentColor"/></span><span>Our Story</span></button><nav><button className={section === "home" ? "active" : ""} onClick={() => onSectionChange("home")}>The letter</button><button className={section === "archive" ? "active" : ""} onClick={() => onSectionChange("archive")}>Archive</button><button className={section === "gallery" ? "active" : ""} onClick={() => onSectionChange("gallery")}>Gallery</button></nav><div className="top-actions"><button className="mode-toggle" onClick={onModeToggle}><span className={mode === "gift" ? "dot gift" : "dot"}></span>{mode === "gift" ? "Gift mode" : "Edit mode"}</button><button className="icon-button menu-trigger" onClick={onMenuOpen} aria-label="Open menu"><Menu size={20}/></button></div></header>;
}
