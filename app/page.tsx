import Link from "next/link";
import { ButtonLink } from "../components/Button";
import { Reveal } from "../components/Reveal";

export default function Home() {
  return (
    <main className="page page-center">
      <div className="container narrow">
        <Reveal>
          <section className="hero-card center">
            <p className="hero-kicker">The Wedding Of</p>
            <h1 className="brand-title">
              Dicky <span className="amp">&</span> Rani
            </h1>
            <div className="divider" />
            <p className="subtitle">A little moment, a memory forever.</p>
            <p className="eyebrow" style={{ marginTop: 25 }}>Wedding Photobooth</p>
            <div className="hero-actions">
              <ButtonLink href="/camera" variant="primary" size="lg" block>Buka Photobooth</ButtonLink>
              <div className="hero-links">
                <Link href="/gallery" className="text-link">Lihat galeri</Link>
                <span className="dot-sep" />
                <Link href="/admin/login" className="text-link">Admin</Link>
              </div>
            </div>
          </section>
        </Reveal>
        <p className="footer-note">MADE WITH LOVE FOR DICKY & RANI</p>
      </div>
    </main>
  );
}
