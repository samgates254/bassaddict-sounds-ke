"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { changePrivateRecord } from "@/lib/garage-actions";
import { useFavorites } from "@/context/favorites-context";

export function FavoriteButton({ slug }: { slug: string }) {
  const { favorites, setFavorites } = useFavorites();
  const record = favorites?.find(f => f.product === slug);
  const [guest, setGuest] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (favorites !== undefined) return;
    function update() {
      try {
        const stored: unknown = JSON.parse(localStorage.getItem("bassaddict_favorites") || "[]");
        setGuest(Array.isArray(stored) && stored.includes(slug));
      } catch { setGuest(false); }
    }
    update();
    window.addEventListener("bassaddict-favorites", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("bassaddict-favorites", update);
      window.removeEventListener("storage", update);
    };
  }, [slug, favorites]);

  async function toggle() {
    setBusy(true);
    try {
      if (favorites !== undefined) {
        const result = await changePrivateRecord("favorites", record ? "DELETE" : "POST", { product: slug }, record?.id);
        if (!result.ok) { setMessage(result.error || "Unable to update favorites."); return; }
        if (record) {
          setFavorites(old => old?.filter(f => f.id !== record.id));
          setMessage("Favorite removed.");
        } else if (result.record) {
          const added = result.record;
          setFavorites(old => [added, ...(old || []).filter(f => f.product !== slug)]);
          setMessage("Favorite saved to your account.");
        }
      } else {
        const stored: unknown = JSON.parse(localStorage.getItem("bassaddict_favorites") || "[]");
        const list: string[] = Array.isArray(stored) ? stored.filter((s): s is string => typeof s === "string") : [];
        const active = list.includes(slug);
        const next = active ? list.filter(s => s !== slug) : [...new Set([...list, slug])];
        localStorage.setItem("bassaddict_favorites", JSON.stringify(next));
        window.dispatchEvent(new Event("bassaddict-favorites"));
        setMessage(active ? "Favorite removed." : "Saved on this device.");
      }
    } catch { setMessage("Unable to update favorites."); }
    finally { setBusy(false); }
  }

  const active = favorites !== undefined ? Boolean(record) : guest;
  return <>
    <button type="button" className="audio-outline" aria-label={active ? "Remove favorite" : "Add to favorites"}
      aria-pressed={active} disabled={busy} onClick={toggle}><Heart size={16} fill={active ? "currentColor" : "none"}/></button>
    <span className="sr-only" role="status">{message}</span>
  </>;
}
