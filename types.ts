
export type OutputFormat = 'text' | 'document' | 'code' | 'image' | 'mindmap' | 'statistik';

export type StatistikEngine = 'SPSS' | 'AMOS' | 'SmartPLS' | 'EViews' | 'Stata' | 'Lisrel' | 'JASP' | 'R' | 'NVivo' | 'ATLAS.ti' | 'MAXQDA';

export interface VariabelPenelitian {
  nama: string;
  jenis: 'X' | 'Y' | 'Z' | 'Moderator' | 'Intervening';
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  image?: string; // Base64 string untuk gambar
  file?: {
    name: string;
    mimeType: string;
    data: string; // Base64
  };
  timestamp: Date;
  isError?: boolean;
  format?: OutputFormat; // Menandai apakah pesan ini teks biasa, dokumen, atau kode
  isStreaming?: boolean; // Menandai apakah pesan sedang dalam proses generate
  isAborted?: boolean; // Menandai jika pesan dihentikan sebelum selesai
  groundingMetadata?: GroundingChunk[]; // Sumber referensi dari Google Search
  reasoningContent?: string; // Konten pemikiran/Chain of Thought
  promptPath?: string; // Path of the prompt used to generate this message
}

export interface AcademicConfig {
  sourceType: 'all' | 'journal' | 'book' | 'proceeding' | 'website';
  scope: 'all' | 'national' | 'international';
  minYear: string;
  maxYear: string;
}

export interface ChatSettings {
  modelId: string;
  outputFormat: OutputFormat;
  customInstruction?: string; // Catatan khusus/Instruksi sistem tambahan
  academicConfig?: AcademicConfig; // Konfigurasi khusus mode dokumen
  googleDocsLink?: string; // Tautan Google Docs public editor
  statistikEngine?: StatistikEngine; // Untuk mode statistik
  jumlahResponden?: number; // Jumlah responden/informan
  isAutoStatistik?: boolean; // Mode auto/manual untuk statistik
  pertanyaanKuesioner?: string[]; // Untuk daftar pertanyaan statistik
  deskripsiData?: string; // Penjelasan ringkas data
  pertanyaanPenelitian?: string; // Pertanyaan penelitian/rumusan masalah
  dataSebelumnya?: string; // Teks data sebelumnya untuk mode document
  daftarReferensi?: string; // Teks daftar referensi untuk mode document
  referensiList?: { 
    id: string; 
    judul?: string;
    ringkasan?: string; daftarPustaka?: string; sitasi?: string; 
    link?: string; 
    abstrak?: string; 
    teori: string[]; 
  }[]; // Daftar referensi terstruktur
  dataSebAttachments?: {name: string; mimeType: string; data: string; isExtracted?: boolean}[]; // File lampiran untuk data sebelumnya
  dafRefAttachments?: {name: string; mimeType: string; data: string; isExtracted?: boolean}[]; // File lampiran untuk daftar referensi
  
  // Wizard Prompt Data
  isWizardCompleted?: boolean;
  isCustomPromptActive?: boolean;
  thesisMetode?: 'kualitatif' | 'kuantitatif';
  thesisTitle?: string;
  thesisJurusan?: string;
  thesisKonsentrasi?: string;
  thesisXVariables?: string[]; // Array of X variables (e.g. ["Harga", "Kualitas"])
  thesisYVariables?: string[]; // Array of Y variables
  thesisX1?: string; // Kept for backwards compatibility
  thesisX2?: string; // Kept for backwards compatibility
  thesisY?: string; // Kept for backwards compatibility
  thesisLokasi?: string;
  thesisBatasan?: string;
  catatanRevisi?: string;
  catatanRevisiAttachments?: {name: string; mimeType: string; data: string; isExtracted?: boolean}[];
  customPrompts?: Record<string, string>;
  lastSyncDataStr?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  settings: ChatSettings;
  updatedAt: Date;
}

export interface PromptFile {
  name: string;
  content: string;
  category: string;
  path: string;
  suggestedFormat?: string;
}

export interface ModelOption {
  id: string;       // ID unik untuk UI
  apiModel: string; // ID model asli Google
  name: string;
  description: string;
  icon: 'flash' | 'brain';
}
