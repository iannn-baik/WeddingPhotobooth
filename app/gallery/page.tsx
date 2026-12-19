"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "../../lib/supabase/client";
import { ButtonLink } from "../../components/Button";
import { Reveal } from "../../components/Reveal";
import { Lightbox } from "../../components/Lightbox";

type Photo = { id: string; guest_name: string; image_path: string; created_at: string };

export default function GalleryPage() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<{ url: string; name: string } | null>(null);
  const loadPhotos = useCallback(async () => {
    const supabase = createClient();
    const { data, error } = await supabase.from("photos").select("id,guest_name,image_path,created_at").order("created_at", { ascending: false });
    if (error) setError(error.message); else setPhotos(data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    const supabase = createClient(); loadPhotos();
    const channel = supabase.channel("wedding-gallery").on("postgres_changes", { event: "INSERT", schema: "public", table: "photos" }, () => loadPhotos()).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [loadPhotos]);

  const supabase = createClient();
  return (
    <main className="page">
      <div className="container">
        <Reveal>
          <nav className="navbar">
            <Link href="/" className="nav-brand">Dicky & Rani</Link>
            <Link href="/camera" className="text-link">Ambil foto</Link>
          </nav>
        </Reveal>

        <Reveal delay={0.1}>
          <header className="center page-header-lg">
            <p className="eyebrow">The Wedding Of</p>
            <h1 className="brand-title">Dicky & Rani</h1>
            <div className="divider" />
            <p className="subtitle">Every picture tells a beautiful story.</p>
          </header>
        </Reveal>

        <div className="section-head">
          <div>
            <p className="eyebrow">A Collection Of Memories</p>
            <h2 className="serif section-title">Captured Moments</h2>
          </div>
          <span className="small muted">{photos.length} foto</span>
        </div>

        {loading && <p className="center muted pad">Memuat galeri foto...</p>}
        {error && <p className="error center">{error}</p>}
        {!loading && !error && photos.length === 0 && (
          <Reveal>
            <div className="panel empty-state">
              <p className="serif empty-title">Belum Ada Foto</p>
              <p className="small muted">Jadilah yang pertama mengabadikan momen indah!</p>
              <ButtonLink href="/camera" className="empty-cta">Ambil foto pertama</ButtonLink>
            </div>
          </Reveal>
        )}

        {!loading && photos.length > 0 && (
          <Reveal stagger className="grid">
            {photos.map((p) => {
              const url = supabase.storage.from("wedding-photos").getPublicUrl(p.image_path).data.publicUrl;
              return (
                <button key={p.id} className="photo-card" onClick={() => setSelected({ url, name: p.guest_name })} aria-label={`Lihat foto ${p.guest_name}`}>
                  <img src={url} alt={`Foto dari ${p.guest_name}`} loading="lazy" />
                  <div className="photo-meta">
                    <p className="photo-name">{p.guest_name}</p>
                    <p className="small muted meta-date">{new Date(p.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</p>
                  </div>
                </button>
              );
            })}
          </Reveal>
        )}

        <p className="footer-note">THANK YOU FOR BEING PART OF OUR STORY</p>
      </div>
      {selected && <Lightbox src={selected.url} alt="Foto pilihan" filename={`dicky-rani-${selected.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "foto"}.jpg`} onClose={() => setSelected(null)} />}
    </main>
  );
}
