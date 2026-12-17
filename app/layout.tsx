import type { Metadata } from "next";
import "./globals.css";
import { SmoothScroll } from "../components/SmoothScroll";

export const metadata: Metadata = {
  title: "Dicky & Rani | Wedding Photobooth",
  description: "Abadikan momen spesial bersama Dicky & Rani.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
