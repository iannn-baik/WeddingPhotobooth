// Data bingkai (aset di public/frames). Teks tanggal sudah ada di desain: 19.12.2026.
// slots: [x, y, lebar, tinggi] sebagai pecahan dari ukuran bingkai (0-1).
// Urutan slot = urutan pengambilan foto.
export type Frame = {
  id: string;
  label: string;
  file: string;
  overlay?: string; // lapisan di atas foto (mis. mempelai)
  width: number;
  height: number;
  band: string;
  ink: string;
  slots: [number, number, number, number][];
};

export const FRAMES: Frame[] = [
  {
    id: "happy-wedding",
    label: "Happy Wedding",
    file: "/frames/happy-wedding.png",
    overlay: "/frames/happy-wedding-overlay.png",
    width: 625,
    height: 925,
    band: "#4a2e20",
    ink: "#fff8ee",
    slots: [
    [0.1184, 0.0886, 0.7632, 0.7286],
    ],
  },
  {
    id: "wedding-post",
    label: "Wedding Post",
    file: "/frames/wedding-post.png",
    width: 1152,
    height: 864,
    band: "#f4ece0",
    ink: "#1f1a14",
    slots: [
    [0.0799, 0.3831, 0.4036, 0.4086],
    [0.5156, 0.3831, 0.4045, 0.4086],
    ],
  },
  {
    id: "biru-kenangan",
    label: "Biru Kenangan",
    file: "/frames/biru-kenangan.png",
    width: 1152,
    height: 864,
    band: "#c0d4ec",
    ink: "#2c4a70",
    slots: [
    [0.0885, 0.2153, 0.2439, 0.4664],
    [0.3776, 0.2153, 0.2448, 0.4664],
    [0.6675, 0.2153, 0.2439, 0.4664],
    ],
  },
];

export const WEDDING_DATE = "19.12.2026";
export const MESSAGE_MAX = 140;
