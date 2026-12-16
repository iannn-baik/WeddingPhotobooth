// Data bingkai dari desain asli (tanggal sudah diganti 19.12.2026).
// slots: [x, y, lebar, tinggi] sebagai pecahan dari ukuran bingkai (0-1).
// Urutan slot = urutan pengambilan foto.
export type Frame = {
  id: string;
  label: string;
  file: string;
  width: number;
  height: number;
  band: string;
  ink: string;
  slots: [number, number, number, number][];
};

export const FRAMES: Frame[] = [
  {
    id: "floral-merah",
    label: "Floral Merah",
    file: "/frames/floral-merah.png",
    width: 388,
    height: 589,
    band: "#faf5f1",
    ink: "#6e2a26",
    slots: [
    [0.1082, 0.0849, 0.7912, 0.3752],
    [0.1082, 0.4754, 0.7912, 0.3192],
    ],
  },
  {
    id: "biru-klasik",
    label: "Biru Klasik",
    file: "/frames/biru-klasik.png",
    width: 396,
    height: 608,
    band: "#223855",
    ink: "#f4ede4",
    slots: [
    [0.0934, 0.0625, 0.8232, 0.3684],
    [0.0934, 0.449, 0.8232, 0.3339],
    ],
  },
  {
    id: "biru-linen",
    label: "Biru Linen",
    file: "/frames/biru-linen.png",
    width: 387,
    height: 631,
    band: "#f8f5ef",
    ink: "#1f2f4d",
    slots: [
    [0.1163, 0.0951, 0.7726, 0.6704],
    ],
  },
  {
    id: "strip-biru",
    label: "Strip Biru",
    file: "/frames/strip-biru.png",
    width: 406,
    height: 629,
    band: "#f3f1ec",
    ink: "#1f3050",
    slots: [
    [0.0443, 0.0382, 0.4286, 0.2083],
    [0.0443, 0.2814, 0.4261, 0.2035],
    [0.0443, 0.5739, 0.4286, 0.2003],
    [0.5419, 0.0397, 0.4212, 0.2067],
    [0.5419, 0.2814, 0.4212, 0.2051],
    [0.5419, 0.5739, 0.4212, 0.2003],
    ],
  },
  {
    id: "emas-maroon",
    label: "Emas Maroon",
    file: "/frames/emas-maroon.png",
    width: 399,
    height: 624,
    band: "#68241b",
    ink: "#f2cc6c",
    slots: [
    [0.1028, 0.0817, 0.7895, 0.6779],
    ],
  },
  {
    id: "floral-merah-ig",
    label: "Floral Merah IG",
    file: "/frames/floral-merah-ig.png",
    width: 408,
    height: 635,
    band: "#fcf5ef",
    ink: "#6e2a26",
    slots: [
    [0.0931, 0.0835, 0.7917, 0.3496],
    [0.0931, 0.452, 0.7917, 0.3339],
    ],
  },
];

export const WEDDING_DATE = "19.12.2026";
export const MESSAGE_MAX = 140;
