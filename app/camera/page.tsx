"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { createClient } from "../../lib/supabase/client";
import { FRAMES, MESSAGE_MAX, composePhotobooth, type Frame } from "../../lib/frames";
import { Button } from "../../components/Button";
import { Reveal } from "../../components/Reveal";
import { CountNumber } from "../../components/CountNumber";

type Shot = string | null;
type Facing = "user" | "environment";

// Posisi slot dalam persen, dipakai untuk pratinjau langsung di dalam bingkai.
function slotStyle(s: [number, number, number, number]) {
  return { left: `${s[0] * 100}%`, top: `${s[1] * 100}%`, width: `${s[2] * 100}%`, height: `${s[3] * 100}%` };
}

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "tamu";
}

export default function CameraPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const pendingIndex = useRef(0);
  const previewRef = useRef<string | null>(null);

  const [frame, setFrame] = useState<Frame>(FRAMES[0]);
  const [shots, setShots] = useState<Shot[]>(() => Array(FRAMES[0].slots.length).fill(null));
  const [cameraReady, setCameraReady] = useState(false);
  const [facing, setFacing] = useState<Facing>("user");
  const [countdown, setCountdown] = useState<number | null>(null);
  const [guestName, setGuestName] = useState("");
  const [message, setMessage] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [savedName, setSavedName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const current = shots.findIndex((s) => s === null); // -1 jika semua foto sudah diambil
  const stage = saved ? "done" : current === -1 ? "review" : "shoot";
  const total = frame.slots.length;

  function replacePreview(url: string | null) {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = url;
    setPreviewUrl(url);
  }

  useEffect(() => () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
  }, []);

  async function startCamera(mode: Facing = facing) {
    try {
      setError("");
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("Browser tidak mendukung kamera. Gunakan HTTPS atau localhost.");
      // Hentikan stream lama sebelum membuka kamera lain (depan atau belakang).
      streamRef.current?.getTracks().forEach((t) => t.stop());
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: mode } }, audio: false });
      streamRef.current = stream;
      setFacing(mode);
      setCameraReady(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kamera tidak dapat diakses.");
    }
  }

  // Video hanya ada saat tahap pengambilan foto, jadi stream dipasang ulang setiap kali video muncul.
  useEffect(() => {
    const video = videoRef.current;
    const stream = streamRef.current;
    if (video && stream && video.srcObject !== stream) {
      video.srcObject = stream;
      video.play().catch(() => {});
    }
  });

  function stopCamera() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraReady(false);
  }

  function captureShot(index: number) {
    const video = videoRef.current;
    if (!video || !video.videoWidth) {
      setError("Kamera belum siap. Coba lagi.");
      return;
    }
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 1600 / video.videoWidth);
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Kamera depan dicerminkan agar sama seperti pratinjau; kamera belakang tidak.
    if (facing === "user") {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const url = canvas.toDataURL("image/jpeg", 0.9);
    setShots((prev) => {
      const next = [...prev];
      next[index] = url;
      return next;
    });
  }

  // Hitung mundur 3-2-1, lalu foto diambil otomatis.
  useEffect(() => {
    if (countdown === null) return;
    if (countdown === 0) {
      captureShot(pendingIndex.current);
      setCountdown(null);
      return;
    }
    const timer = window.setTimeout(() => setCountdown((c) => (c === null ? null : c - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [countdown]);

  function switchCamera() {
    if (countdown !== null || loading) return;
    startCamera(facing === "user" ? "environment" : "user");
  }

  function startCountdown() {
    if (countdown !== null || current < 0 || loading) return;
    setError("");
    pendingIndex.current = current;
    setCountdown(3);
  }

  function retakeShot(index: number) {
    setShots((prev) => {
      const next = [...prev];
      next[index] = null;
      return next;
    });
    replacePreview(null);
  }

  function chooseFrame(next: Frame) {
    if (next.id === frame.id || loading) return;
    setFrame(next);
    setShots(Array(next.slots.length).fill(null));
    replacePreview(null);
    setSaved(false);
    setError("");
  }

  // Pratinjau hasil akhir diperbarui saat semua foto sudah diambil dan ucapan berubah.
  useEffect(() => {
    if (stage !== "review") return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const blob = await composePhotobooth(frame, shots as string[], message);
        if (cancelled) return;
        replacePreview(URL.createObjectURL(blob));
      } catch {
        if (!cancelled) setError("Pratinjau gagal dibuat. Coba ulangi foto.");
      }
    }, 300);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [stage, frame, shots, message]);

  async function savePhoto() {
    const name = guestName.trim().slice(0, 80);
    if (!name) { setError("Masukkan nama terlebih dahulu."); return; }
    if (current !== -1) return;
    setLoading(true); setError("");
    try {
      const supabase = createClient();
      const blob = await composePhotobooth(frame, shots as string[], message);
      const path = `guests/${crypto.randomUUID()}.jpg`;
      const { error: uploadError } = await supabase.storage.from("wedding-photos").upload(path, blob, { contentType: "image/jpeg", upsert: false });
      if (uploadError) throw uploadError;
      const { error: insertError } = await supabase.from("photos").insert({ guest_name: name, image_path: path });
      if (insertError) { await supabase.storage.from("wedding-photos").remove([path]); throw insertError; }
      replacePreview(URL.createObjectURL(blob));
      setSavedName(name);
      setSaved(true);
      stopCamera();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Foto gagal disimpan.");
    } finally {
      setLoading(false);
    }
  }

  function startOver() {
    setShots(Array(frame.slots.length).fill(null));
    replacePreview(null);
    setSaved(false);
    setGuestName("");
    setMessage("");
    setError("");
    startCamera();
  }

  const activeSlot = frame.slots[Math.max(current, 0)];

  return (
    <main className="page">
      <div className="container narrow">
        <Reveal>
          <nav className="navbar">
            <Link href="/" className="nav-brand">Dicky & Rani</Link>
            <Link href="/gallery" className="text-link">Galeri</Link>
          </nav>
        </Reveal>

        <Reveal delay={0.1}>
          <header className="center page-header">
            <p className="eyebrow">Make A Memory</p>
            <h1 className="brand-title title-sm">Wedding Photobooth</h1>
            <p className="subtitle">Senyum terbaikmu, jadi kenangan yang indah.</p>
          </header>
        </Reveal>

        <section className="frame-picker">
          <p className="eyebrow center">Pilih bingkai</p>
          <div className="frame-grid">
            {FRAMES.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`frame-card ${f.id === frame.id ? "is-active" : ""}`}
                onClick={() => chooseFrame(f)}
                disabled={loading}
                aria-pressed={f.id === frame.id}
              >
                <img className="frame-thumb" src={f.file} alt="" />
                <span className="frame-name">{f.label}</span>
                <span className="frame-count">{f.slots.length} foto</span>
              </button>
            ))}
          </div>
        </section>

        {stage === "shoot" && (
          <Reveal delay={0.15} className="stage">
            <div className="booth" style={{ aspectRatio: `${frame.width} / ${frame.height}` }}>
              {shots.map((s, i) => s && <img key={i} className="slot-shot" src={s} alt="" style={slotStyle(frame.slots[i])} />)}
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="slot-video"
                style={{
                  ...slotStyle(activeSlot),
                  opacity: cameraReady ? 1 : 0,
                  transform: facing === "user" ? "scaleX(-1)" : "none",
                }}
              />
              {countdown !== null && countdown > 0 && (
                <div className="countdown"><CountNumber key={countdown} value={countdown} /></div>
              )}
              <img className="booth-frame" src={frame.file} alt={`Bingkai ${frame.label}`} />
              {frame.overlay && <img className="booth-frame" src={frame.overlay} alt="" />}
            </div>

            <p className="helper-text center">
              {!cameraReady
                ? "Izinkan akses kamera untuk mulai mengambil foto."
                : total > 1
                  ? `Foto ${current + 1} dari ${total}. Posisikan dirimu di area yang disorot.`
                  : "Posisikan dirimu di dalam bingkai lalu ambil foto."}
            </p>

            <div className="action-stack">
              {!cameraReady ? (
                <Button block size="lg" onClick={() => startCamera()}>Aktifkan Kamera</Button>
              ) : (
                <>
                  <Button block size="lg" onClick={startCountdown} disabled={countdown !== null || loading}>
                    {total > 1 ? `Ambil Foto ${current + 1} dari ${total}` : "Ambil Foto"}
                  </Button>
                  <Button block variant="outline" onClick={switchCamera} disabled={countdown !== null || loading}>
                    {facing === "user" ? "Pakai Kamera Belakang" : "Pakai Kamera Depan"}
                  </Button>
                </>
              )}
            </div>
          </Reveal>
        )}

        {stage === "review" && (
          <Reveal className="stage">
            <div className="result">
              {previewUrl ? (
                <img className="result-img" src={previewUrl} alt="Pratinjau hasil foto" />
              ) : (
                <p className="muted center">Menyiapkan pratinjau...</p>
              )}
            </div>

            <p className="helper-text center">Periksa hasilmu. Ulangi foto tertentu jika perlu.</p>
            <div className="retake-row">
              {shots.map((_, i) => (
                <button key={i} type="button" className="text-chip" onClick={() => retakeShot(i)} disabled={loading}>
                  Ulangi foto {i + 1}
                </button>
              ))}
            </div>

            <div className="review-fields">
              <div>
                <label className="label" htmlFor="guest-name">Nama kamu</label>
                <input id="guest-name" className="input" value={guestName} onChange={(e) => setGuestName(e.target.value)} placeholder="Masukkan nama kamu" maxLength={80} />
              </div>
              <div>
                <label className="label" htmlFor="guest-message">Ucapan untuk Dicky &amp; Rani (opsional)</label>
                <textarea
                  id="guest-message"
                  className="input"
                  value={message}
                  onChange={(e) => setMessage(e.target.value.slice(0, MESSAGE_MAX))}
                  placeholder="Tulis doa atau ucapan singkat"
                  rows={3}
                />
                <p className="field-hint">{message.length}/{MESSAGE_MAX}</p>
              </div>
              <Button block size="lg" onClick={savePhoto} disabled={loading || !previewUrl}>
                {loading ? "Menyimpan..." : "Simpan Foto"}
              </Button>
            </div>
          </Reveal>
        )}

        {stage === "done" && (
          <Reveal className="stage">
            <div className="result">
              {previewUrl && <img className="result-img" src={previewUrl} alt="Hasil foto" />}
            </div>
            <a className="btn btn-primary btn-lg btn-block" href={previewUrl ?? "#"} download={`dicky-rani-${slugify(savedName)}.jpg`}>
              Unduh Foto
            </a>
            <Button block variant="outline" onClick={startOver}>Foto Baru</Button>
            <p className="success center">Foto berhasil disimpan. Terima kasih sudah berbagi momen!</p>
          </Reveal>
        )}

        {error && <Reveal y={10} className="feedback"><p className="error">{error}</p></Reveal>}

        <div className="center text-center-link">
          <Link href="/gallery" className="text-link">Lihat semua momen di galeri</Link>
        </div>
      </div>
    </main>
  );
}
