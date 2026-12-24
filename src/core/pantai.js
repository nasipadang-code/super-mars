// Data Kasih Makan Hewan versi Pantai Ceria (Dunia 2). Murni data supaya bisa diuji di node.
// Makanan sesuai fakta: duyung makan lamun, penyu makan ubur-ubur, paus makan udang kecil (krill),
// berang-berang laut makan bulu babi, kepiting makan kerang kecil, camar makan ikan.
export const ANIMALS_PANTAI = [
  { k: "duyung", img: "h_duyung", open: "h_duyungO", food: "lamun", sound: "moo", joy: "bounce" },
  { k: "penyu", img: "h_penyu", open: "h_penyuO", food: "ubur-ubur", sound: "bunny", joy: "hop" },
  { k: "paus", img: "h_paus", open: "h_pausO", food: "udang", sound: "splash", joy: "bounce" },
  { k: "berang-berang", img: "h_berang", open: "h_berangO", food: "bulu babi", sound: "monkey", joy: "spin" },
  { k: "kepiting", img: "crab", open: "crabPinch", food: "kerang", sound: "giggle", joy: "hop", hs: 0.8 },
  { k: "camar", img: "h_camar", open: "h_camarO", food: "ikan", sound: "chirp", joy: "flap" }
];
export const FOODS_PANTAI = {
  lamun: { tex: "m_lamun", col: 0x5BC86B },
  "ubur-ubur": { tex: "m_ubur", col: 0xF7B7E5 },
  udang: { tex: "m_udang", col: 0xFF9A8A },
  "bulu babi": { tex: "m_bulu", col: 0x8E5FD6 },
  kerang: { tex: "shell", col: 0xFFB3C7 }
};
