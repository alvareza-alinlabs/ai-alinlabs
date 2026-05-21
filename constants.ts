
import { ModelOption, AcademicConfig } from './types';

export const MODELS: ModelOption[] = [
  {
    id: 'mode-flash',
    apiModel: 'gemini-2.5-flash',
    name: 'Lab Flash (Cepat)',
    description: 'Respon instan dengan latensi rendah. Ideal untuk tugas harian, draft cepat, dan coding ringan.',
    icon: 'flash',
  },
  {
    id: 'mode-smart',
    apiModel: 'gemini-3.1-pro-preview',
    name: 'Lab Pro (Reasoning)',
    description: 'Kecerdasan tertinggi dengan "Thinking Process". Menulis SANGAT RINCI, menjaga konsistensi konteks panjang, dan penalaran mendalam untuk Skripsi/Tesis.',
    icon: 'brain',
  },
];

export const OUTPUT_FORMATS = [
  { id: 'image', name: 'Gambar', description: 'Generasi visual dan ilustrasi.' },
  { id: 'text', name: 'Diskusi Lab', description: 'Brainstorming & Tanya Jawab Interaktif.' },
  { id: 'document', name: 'Dokumen Ilmiah', description: 'Format Skripsi/Jurnal dengan Tabel & Sitasi.' },
  { id: 'code', name: 'Rekayasa Kode', description: 'Arsitektur software & debugging.' },
  { id: 'mindmap', name: 'Mind Map', description: 'Visualisasi peta pikiran.' },
  { id: 'statistik', name: 'Hitung Data Statistik', description: 'Kalkulasi & Olah Data dengan gaya mesin statistik.' },
];


export const DEFAULT_ACADEMIC_CONFIG: AcademicConfig = {
  sourceType: 'all',
  scope: 'all',
  minYear: (new Date().getFullYear() - 5).toString(), // Default 5 tahun terakhir
  maxYear: new Date().getFullYear().toString()
};

export const INITIAL_MESSAGE_TEXT = "Selamat datang di AI Labolatorium. Silakan pilih mode output dan instruksikan tugas: Penulisan Skripsi, Analisis Data, atau Generasi Visual.";

export const CHAT_SEQUENCES = [
  [
    "Mengakses basis data pengetahuan global...",
    "Melakukan verifikasi fakta (Cross-referencing)...",
    "Membangun argumen dialektis...",
    "Menyusun sitasi dan referensi...",
    "Finalisasi parafrase semantik..."
  ],
  [
    "Menganalisis kompleksitas topik...",
    "Mencari jurnal dan studi kasus relevan...",
    "Sintesis data kualitatif & kuantitatif...",
    "Optimasi struktur kalimat akademis...",
    "Pengecekan logika deduktif..."
  ],
  [
    "Inisialisasi Deep Research Protocol...",
    "Mengidentifikasi variabel kunci...",
    "Menyusun tinjauan pustaka kritis...",
    "Memvalidasi orisinalitas konten...",
    "Penyusunan dokumen akhir..."
  ]
];

export const HUMAN_ACKNOWLEDGEMENTS = [
  "Dimengerti. Memulai proses analisis mendalam...",
  "Target teridentifikasi. Menyusun strategi riset...",
  "Baik, saya akan membedah topik ini hingga ke akarnya...",
  "Permintaan diterima. Melakukan sintesis data intensif..."
];
