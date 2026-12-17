"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../../lib/supabase/client";
import { Button } from "../../../components/Button";
import { Reveal } from "../../../components/Reveal";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false); const [error, setError] = useState("");
  async function handleLogin(e: React.FormEvent) {
    e.preventDefault(); setLoading(true); setError("");
    const supabase = createClient(); const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) { setError("Email atau password tidak sesuai."); setLoading(false); return; }
    router.replace("/admin"); router.refresh();
  }
  return (
    <main className="page page-center">
      <div className="container narrow">
        <Reveal>
          <form onSubmit={handleLogin} className="panel login-card">
            <div className="center login-head">
              <p className="eyebrow">Private Access</p>
              <h1 className="brand-title login-title">Dicky & Rani</h1>
              <p className="eyebrow">Administrator Login</p>
              <div className="divider" />
            </div>

            <div className="field">
              <label className="small" htmlFor="email">Email admin</label>
              <input id="email" className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@email.com" autoComplete="username" />
            </div>
            <div className="field">
              <label className="small" htmlFor="password">Password</label>
              <input id="password" className="input" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Masukkan password" autoComplete="current-password" />
            </div>

            {error && <p className="error" style={{ marginBottom: 15 }}>{error}</p>}
            <Button type="submit" block size="lg" disabled={loading}>{loading ? "Memeriksa..." : "Masuk Dashboard"}</Button>
            <p className="center small muted" style={{ marginTop: 22 }}>Halaman khusus pengelola photobooth.</p>
          </form>
        </Reveal>
      </div>
    </main>
  );
}
