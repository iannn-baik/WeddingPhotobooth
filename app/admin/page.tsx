"use client";
import Link from "next/link";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../lib/supabase/client";
import { Button } from "../../components/Button";
import { Reveal } from "../../components/Reveal";
import { CountUp } from "../../components/CountUp";

type Photo = { id: string; guest_name: string; image_path: string; created_at: string };

export default function AdminPage() {
  const router = useRouter();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");

  const loadPhotos = useCallback(async () => {
    setLoading(true); setError("");
    const supabase = createClient();
    const { data, error } = await supabase.from("photos").select("id,guest_name,image_path,created_at").order("created_at", { ascending: false });
    if (error) setError(error.message); else setPhotos(data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    const supabase = createClient(); let active = true;
    async function checkAdmin() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!active) return;
      if (!user) { router.replace("/admin/login"); return; }
      setAuthorized(true); await loadPhotos();
    }
    checkAdmin(); return () => { active = false; };
  }, [loadPhotos, router]);

  async function handleLogout() {
    const supabase = createClient(); await supabase.auth.signOut(); router.replace("/admin/login"); router.refresh();
  }

  async function deletePhoto(photo: Photo) {
    if (!window.confirm(`Hapus foto milik ${photo.guest_name}?`)) return;
    setDeleting(photo.id); setError(""); setNotice("");
    const supabase = createClient();
    // Hapus baris database terlebih dahulu agar file tidak terhapus jika izin tabel ditolak.
    const { error: dbError } = await supabase.from("photos").delete().eq("id", photo.id);
    if (dbError) { setError(dbError.message); setDeleting(null); return; }
    setPhotos((current) => current.filter((p) => p.id !== photo.id));
    const { error: storageError } = await supabase.storage.from("wedding-photos").remove([photo.image_path]);
    if (storageError) setNotice("Data foto terhapus, tetapi file Storage belum terhapus: " + storageError.message);
    else setNotice("Foto berhasil dihapus.");
    setDeleting(null);
  }

  const filteredPhotos = useMemo(() => photos.filter((p) => p.guest_name.toLowerCase().includes(query.toLowerCase().trim())), [photos, query]);
  if (!authorized) return <main className="page center"><p className="muted">Memeriksa akses admin...</p></main>;

  const supabase = createClient();
  const todayCount = photos.filter((p) => new Date(p.created_at).toDateString() === new Date().toDateString()).length;
  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <Link href="/" className="nav-brand">Dicky & Rani</Link>
          <Button variant="outline" size="sm" onClick={handleLogout}>Keluar</Button>
        </div>
      </header>

      <main className="page">
        <div className="container">
          <Reveal>
            <div className="admin-title">
              <p className="eyebrow">Administration Panel</p>
              <h2 className="serif admin-heading">Dashboard</h2>
              <p className="small muted">Kelola foto dan kenangan yang dibagikan para tamu.</p>
            </div>
          </Reveal>

          <Reveal stagger className="stat-grid">
            <article className="panel stat">
              <p className="eyebrow">Total Foto</p>
              <p className="stat-number"><CountUp value={photos.length} /></p>
              <p className="small muted">Foto tersimpan</p>
            </article>
            <article className="panel stat">
              <p className="eyebrow">Hari Ini</p>
              <p className="stat-number"><CountUp value={todayCount} /></p>
              <p className="small muted">Foto diunggah hari ini</p>
            </article>
          </Reveal>

          <div className="section-head">
            <div>
              <p className="eyebrow">Guest Uploads</p>
              <h3 className="serif section-title-sm">Semua Foto</h3>
            </div>
            <div className="toolbar">
              <input className="input search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari nama tamu..." aria-label="Cari nama tamu" />
              <Button variant="outline" size="sm" onClick={loadPhotos} disabled={loading}>{loading ? "Memuat..." : "Muat ulang"}</Button>
            </div>
          </div>

          {error && <p className="error mb">{error}</p>}
          {notice && <p className="success mb">{notice}</p>}

          {loading ? (
            <p className="muted pad">Memuat foto...</p>
          ) : filteredPhotos.length === 0 ? (
            <div className="panel empty-state">
              <p className="serif empty-title">{photos.length ? "Foto tidak ditemukan" : "Belum ada foto"}</p>
              <p className="small muted">{photos.length ? "Coba kata kunci nama yang lain." : "Foto dari tamu akan muncul di sini."}</p>
            </div>
          ) : (
            <Reveal stagger className="grid">
              {filteredPhotos.map((p) => {
                const url = supabase.storage.from("wedding-photos").getPublicUrl(p.image_path).data.publicUrl;
                return (
                  <article className="photo-card" key={p.id}>
                    <img src={url} alt={`Foto ${p.guest_name}`} loading="lazy" />
                    <div className="photo-meta">
                      <p className="photo-name">{p.guest_name}</p>
                      <p className="small muted meta-date">{new Date(p.created_at).toLocaleString("id-ID")}</p>
                      <Button block variant="danger" size="sm" disabled={deleting === p.id} onClick={() => deletePhoto(p)} style={{ marginTop: 13 }}>
                        {deleting === p.id ? "Menghapus..." : "Hapus Foto"}
                      </Button>
                    </div>
                  </article>
                );
              })}
            </Reveal>
          )}
        </div>
      </main>
    </>
  );
}
