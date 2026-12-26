"use client";

import { useEffect, useRef, useState } from "react";
import { Music2, Pause, Play, Volume2 } from "lucide-react";

export function AmbientMusicPlayer({ sourceUrl }: { sourceUrl: string }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.42);
  const [error, setError] = useState("");

  useEffect(() => { if (audioRef.current) audioRef.current.volume = volume; }, [volume]);
  useEffect(() => { setPlaying(false); setError(""); if (audioRef.current) { audioRef.current.pause(); audioRef.current.load(); } }, [sourceUrl]);

  const toggle = async () => {
    if (!sourceUrl || !audioRef.current) { setError("Add a licensed audio URL in Design first."); return; }
    try { if (audioRef.current.paused) { await audioRef.current.play(); setPlaying(true); } else { audioRef.current.pause(); setPlaying(false); } }
    catch { setError("This audio source could not be played."); setPlaying(false); }
  };

  return <div className="ambient-player"><audio ref={audioRef} src={sourceUrl || undefined} loop onEnded={() => setPlaying(false)} onError={() => sourceUrl && setError("This audio source could not be loaded.")}/><span className="ambient-icon"><Music2 size={15}/></span><div className="ambient-copy"><b>{playing ? "Playing your little song" : "Our little song"}</b><small>{error || (sourceUrl ? "Soft background music" : "Add a licensed source in Design")}</small></div><button className="ambient-play" onClick={toggle} aria-label={playing ? "Pause music" : "Play music"}>{playing ? <Pause size={13} fill="currentColor"/> : <Play size={13} fill="currentColor"/>}</button><label className="volume-control" aria-label="Volume"><Volume2 size={13}/><input type="range" min="0" max="1" step="0.01" value={volume} onChange={event => setVolume(Number(event.target.value))}/></label></div>;
}
