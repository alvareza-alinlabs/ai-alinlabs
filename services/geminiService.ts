
import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { OutputFormat, ChatSettings, GroundingChunk } from "../types";
import { isImageGenerationRequest, handleImageGeneration } from "./geminiImageService";
import { handleChatGeneration } from "./geminiChatService";
import { handleMindMapGeneration } from "./geminiMindMapService";
import { handleStatistikGeneration } from "./geminiStatistikService";
import { handleCodeGeneration } from "./geminiCodeService";
import { handleDocumentGeneration } from "./geminiDocumentService";

// Ensure API key is present
const API_KEY = process.env.API_KEY || '';

let aiInstance: GoogleGenAI | null = null;

export const getAIInstance = (): GoogleGenAI => {
  if (!API_KEY) {
    console.error("API Key is missing via process.env.API_KEY");
  }
  if (!aiInstance) {
    aiInstance = new GoogleGenAI({ apiKey: API_KEY });
  }
  return aiInstance;
};

export const getThesisMetadataString = (settings: Record<string, any>): string => {
  let context = "";
  if (settings.thesisTitle) context += `- Judul/Fokus Penelitian: ${settings.thesisTitle}\n`;
  if (settings.thesisJurusan) context += `- Jurusan/Fakultas: ${settings.thesisJurusan}\n`;
  if (settings.thesisKonsentrasi) context += `- Konsentrasi: ${settings.thesisKonsentrasi}\n`;
  if (settings.thesisMetode) context += `- Metode: ${settings.thesisMetode}\n`;
  if (settings.thesisX1) context += `- Variabel X1: ${settings.thesisX1}\n`;
  if (settings.thesisX2) context += `- Variabel X2: ${settings.thesisX2}\n`;
  if (settings.thesisY) context += `- Variabel Y: ${settings.thesisY}\n`;
  if (settings.thesisLokasi) context += `- Lokasi/Objek: ${settings.thesisLokasi}\n`;
  if (settings.thesisBatasan) context += `- Batasan: ${settings.thesisBatasan}\n`;
  
  if (context.trim().length > 0) {
    return `\n[METADATA PENELITIAN AKTIF]\n${context}`;
  }
  return "";
};

export const createAbortPromise = (signal?: AbortSignal): Promise<never> => {
  return new Promise<never>((_, reject) => {
    if (!signal) return;
    if (signal.aborted) return reject(new Error("Aborted"));
    signal.addEventListener("abort", () => reject(new Error("Aborted")));
  });
};

export async function* abortableStream(stream: any, signal?: AbortSignal) {
    if (!signal) {
        yield* stream;
        return;
    }
    if (signal.aborted) throw new Error("Aborted");
    
    let abortHandler: (() => void) | undefined;
    const abortPromise = new Promise<never>((_, reject) => {
        abortHandler = () => reject(new Error("Aborted"));
        signal.addEventListener("abort", abortHandler);
    });

    try {
        const iterator = stream[Symbol.asyncIterator]();
        while (true) {
            const { value, done } = await Promise.race([
                iterator.next(),
                abortPromise
            ]);
            if (done) break;
            yield value;
        }
    } finally {
        if (abortHandler) {
            signal.removeEventListener("abort", abortHandler);
        }
    }
}

export const streamChatResponse = async (
  modelId: string,
  history: { role: 'user' | 'model'; parts: { text?: string; inlineData?: { mimeType: string; data: string } }[] }[],
  newMessage: string,
  attachment: { data: string; mimeType: string } | null,
  settings: ChatSettings | OutputFormat,
  onChunk: (text: string, image?: string, grounding?: GroundingChunk[]) => void,
  signal?: AbortSignal
): Promise<void> => {
  try {
    if (signal?.aborted) return;
    
    // Demo Mode Bypass
    if (typeof window !== 'undefined' && window.localStorage.getItem('alinlabs_auth_mode') === 'demo') {
      const { demoResponses } = await import('../lib/demoData');
      const format = typeof settings === 'string' ? settings : settings.outputFormat;
      let mockText = demoResponses.text;

      let delayMs = 3000;
      if (format === 'image') delayMs = 10000;
      else if (format === 'mindmap') delayMs = 15000;
      else if (format === 'document' || format === 'statistik') delayMs = 25000;
      else if (format === 'code') delayMs = 50000;
      
      if (format === 'image' && !attachment) {
          const demoImgUrl = "/demo/responses/gambar.webp";
          await new Promise(r => setTimeout(r, delayMs));
          if (signal?.aborted) return;
          onChunk(demoResponses.image, demoImgUrl);
          return;
      }
      
      if (format === 'document') {
          mockText = demoResponses.document;
      } else if (format === 'code') {
          try {
              const filesToFetch = [
                  'App.tsx',
                  'components/Header.tsx',
                  'components/LandingPage.tsx',
                  'components/Hero.tsx',
                  'components/Features.tsx',
                  'components/Products.tsx',
                  'components/Promo.tsx',
                  'components/Testimonials.tsx',
                  'components/Footer.tsx',
                  'data.json',
                  'package.json',
                  'index.html',
                  'index.css',
              ];
              
              let combinedCode = '';
              for (const file of filesToFetch) {
                  const res = await fetch(`/demo/responses/coding/${file}?v=${Date.now()}`);
                  if (res.ok) {
                      const text = await res.text();
                      const ext = file.split('.').pop();
                      const lang = ext === 'tsx' || ext === 'ts' ? 'tsx' : ext === 'json' ? 'json' : ext === 'html' ? 'html' : ext === 'css' ? 'css' : 'typescript';
                      combinedCode += `\n\`\`\`${lang} ${file}\n${text}\n\`\`\`\n`;
                  }
              }
              mockText = combinedCode || "";
          } catch (e) {
              console.error("Failed to load demo code", e);
              mockText = "```tsx App.tsx\n// Error loading demo code\n```";
          }
      } else if (format === 'mindmap') {
          mockText = demoResponses.mindmap;
      } else if (format === 'statistik') {
          mockText = demoResponses.statistik;
      }
      
      // Calculate how long to wait before streaming
      const initialDelay = delayMs * 0.1; // wait 10% of total delay before starting to stream
      await new Promise(r => setTimeout(r, initialDelay));
      if (signal?.aborted) return;

      const streamDuration = delayMs - initialDelay;
      const numberOfChunks = 20; 
      const chunkDelay = streamDuration / numberOfChunks;

      let currentLength = 0;
      while (currentLength < mockText.length) {
        if (signal?.aborted) return;
        currentLength += Math.floor(mockText.length / numberOfChunks) + (Math.floor(Math.random() * 10)); 
        onChunk(mockText.substring(0, currentLength));
        await new Promise(r => setTimeout(r, chunkDelay));
      }
      onChunk(mockText);
      return;
    }

    const ai = getAIInstance();
    
    // Normalize Settings
    let outputFormat: OutputFormat = 'text';
    let chatSettings: any = {};

    const isProModel = modelId.includes('pro');

    if (typeof settings === 'string') {
        outputFormat = settings as OutputFormat;
    } else {
        outputFormat = settings.outputFormat;
        chatSettings = settings;
    }

    // --- PRIORITY 1: IMAGE GENERATION LOGIC ---
    if (outputFormat === 'image' && !attachment) {
      await handleImageGeneration(newMessage, onChunk, signal);
      return;
    }

    // Build contents array for GenerateContent instead of Chats to allow full control over history and attachments
    const contents: any[] = [];
    history.forEach(msg => {
      contents.push({
        role: msg.role === 'model' ? 'model' : 'user',
        parts: msg.parts.map(p => {
          if (p.inlineData) {
             return { inlineData: { mimeType: p.inlineData.mimeType, data: p.inlineData.data } };
          }
          return { text: p.text };
        })
      });
    });

    const newParts: any[] = [];
    if (attachment) {
       if (attachment.mimeType === 'text/plain') {
           newParts.push({ text: `\n\n[Attached File]\n${attachment.data}` });
       } else {
           newParts.push({ inlineData: { mimeType: attachment.mimeType, data: attachment.data } });
       }
    }
    newParts.push({ text: newMessage });

    contents.push({
       role: 'user',
       parts: newParts
    });

    // --- DISPATCH TO SPECIFIC MODE HANDLERS ---
    if (outputFormat === 'statistik') {
        await handleStatistikGeneration(contents, chatSettings, isProModel, onChunk, signal);
    } else if (outputFormat === 'mindmap') {
        await handleMindMapGeneration(contents, chatSettings, isProModel, onChunk, signal);
    } else if (outputFormat === 'code') {
        await handleCodeGeneration(contents, chatSettings, isProModel, onChunk, signal);
    } else if (outputFormat === 'document') {
        await handleDocumentGeneration(contents, chatSettings, isProModel, onChunk, signal);
    } else {
        await handleChatGeneration(contents, chatSettings, isProModel, onChunk, signal);
    }

  } catch (error) {
    if (signal?.aborted || (error as any).message === "Aborted") {
        console.log("Stream aborted");
        return;
    }
    console.error("Error calling Gemini API:", error);
    throw error;
  }
};

export const optimizePrompt = async (originalText: string): Promise<string> => {
  try {
    if (typeof window !== 'undefined' && window.localStorage.getItem('alinlabs_auth_mode') === 'demo') {
      return originalText;
    }
    if (originalText.length > 5000) {
        return originalText;
    }
    const ai = getAIInstance();
    const model = 'gemini-3.1-pro-preview'; 

    const prompt = `
    Anda adalah Expert Prompt Engineer di KarirKita & AI Labolatorium.
    Tugas: Ubah prompt sederhana pengguna menjadi "Mega-Prompt" yang sangat detail, spesifik, dan siap pakai oleh AI.
    
    Aturan Umum:
    1. Jangan ubah bahasa (pertahankan Bahasa Indonesia).
    2. HANYA berikan teks hasil optimasi, tanpa kalimat pengantar/penutup.
    
    Panduan Khusus Berdasarkan Intent:
    - Jika user meminta **GAMBAR**: Tambahkan spesifikasi resolusi, gaya warna (bold, pastel, cinematic), lighting, deskripsi subjek sangat rinci, dan atmosfer gambar.
    - Jika user meminta **DOKUMEN ILMIAH/SKRIPSI**: Tambahkan nada penulisan akademis, struktur teoretis, tata bahasa formal, dan penegasan format output dokumen. (Khusus metode pengumpulan data, pastikan meminta pembuatan tabel indikator penilaian skala jika menggunakan kuesioner skala Likert).
    - Jika user meminta **CODE/PROGRAMMING**: Tambahkan best-practices (clean code), teknologi terkait, komentar penjelasan, handling error (misalnya: React + Tailwind + TypeScript), dan instruksi untuk merangkum kode dengan jelas.
    - Jika user meminta **STATISTIK/ANALISIS DATA**: Tambahkan penajaman analisis, hipotesis yang ingin dibuktikan (jika relevan), pemilihan metrik atau uji statistik, dan struktur tabel/representasi.
    - Jika user meminta **MINDMAP**: Minta pengelompokan node per node, relasi antar konsep yang logis, warna node untuk pembedaan kategori, dan alur bercabang dari core concept.
    
    User Input Asli: "${originalText}"
    
    Berikan Prompt Hasil Optimasi:`;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });

    return response.text?.trim() || originalText;
  } catch (error) {
    console.error("Error optimizing prompt:", error);
    return originalText; 
  }
};

export const analyzeAndRoutePrompt = async (
  originalText: string,
  attachmentType?: string | null
): Promise<{ outputFormat: OutputFormat; enhancedPrompt: string; modelId: string }> => {
  try {
    if (typeof window !== 'undefined' && window.localStorage.getItem('alinlabs_auth_mode') === 'demo') {
      let format: OutputFormat = 'text';
      const textLower = originalText.toLowerCase();
      if (textLower.includes('jurnal') || textLower.includes('dokumen')) format = 'document';
      else if (textLower.includes('gambar') || textLower.includes('poster')) format = 'image';
      else if (textLower.includes('website') || textLower.includes('kode') || textLower.includes('landing page')) format = 'code';
      else if (textLower.includes('ide ') || textLower.includes('ide bisnis') || textLower.includes('mindmap') || textLower.match(/\bide\b/)) format = 'mindmap';
      else if (textLower.includes('statistik') || textLower.includes('responden') || textLower.includes('tabulasi')) format = 'statistik';
      
      return { outputFormat: format, enhancedPrompt: originalText, modelId: 'mode-flash' };
    }
    if (!originalText.trim() && !attachmentType) {
      return { outputFormat: 'text', enhancedPrompt: originalText, modelId: 'mode-flash' };
    }
    
    const ai = getAIInstance();
    const model = 'gemini-2.5-flash';

    const prompt = `Anda adalah router intelijen AI.
Tugas Anda menganalisis prompt pengguna untuk menentukan kategori Output yang tepat, memilih Model ID yang paling sesuai, dan meningkatkan/merapikan prompt agar lebih jelas.

Pilihan Output (outputFormat):
- "text": diskusi umum, ngobrol, pertanyaan ringan, ringkasan, penjelasan.
- "document": pembuatan teks ilmiah, skripsi, abstrak, laporan detail formal.
- "code": coding, perbaikan kode (debugging), pembuatan web/aplikasi.
- "statistik": tabel data terstruktur, tabulasi data, kalkulasi angka, analisis data (SPSS, PLS, dsb), rumus excel.
- "mindmap": permintaan eksplisit membuat mind map, diagram alur, atau bagan konsep.
- "image": instruksi spesifik untuk generate gambar atau ilustrasi visual.

Pilihan Model (modelId):
- "mode-flash": model cepat; cocok untuk obrolan umum ("text") atau jika membuat gambar ("image").
- "mode-smart": model analitis tinggi; WAJIB untuk "document", "code", "statistik", dan "mindmap".

Input Pengguna: "${originalText}"
Ada Lampiran: ${attachmentType ? 'Ya (' + attachmentType + ')' : 'Tidak'}

Aturan:
1. Jika prompt berisi kode programming, outputFormat = code, modelId = mode-smart.
2. Jika butuh nalar tinggi seperti dokumen ilmiah/akademik, outputFormat = document, modelId = mode-smart.
3. EnhancedPrompt adalah perbaikan prompt agar lebih jelas, spesifik, dan rapi HANYA JIKA DIPERLUKAN (misal prompt terlalu seadanya). Jika sudah baik, biarkan persis seperti aslinya.
4. Output HANYA boleh dalam format JSON persis seperti struktur berikut tanpa backticks atau teks tambahan apa pun.

{
  "outputFormat": "pilihan_outputFormat",
  "modelId": "pilihan_modelId",
  "enhancedPrompt": "prompt yang sudah disempurnakan"
}`;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text?.trim() || "{}";
    const cleanedText = text.replace(/```json/gi, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(cleanedText);
    
    return {
      outputFormat: parsed.outputFormat || 'text',
      modelId: parsed.modelId || 'mode-flash',
      enhancedPrompt: parsed.enhancedPrompt || originalText
    };
  } catch (error) {
    console.error("Error analyzing and routing prompt:", error);
    // Default fallback
    return {
      outputFormat: 'text',
      modelId: 'mode-flash',
      enhancedPrompt: originalText
    };
  }
};

export const reviewCatatanRevisiAsDosen = async (
  originalText: string,
  mode: string,
  customPrompts?: Record<string, string>
): Promise<string> => {
  try {
    const ai = getAIInstance();
    const model = 'gemini-3.1-pro-preview'; 

    let referencePrompts = '';
    const modules = import.meta.glob('/public/prompt/**/*.md', { query: '?raw', import: 'default' });
    const targetFolder = mode === 'kuantitatif' ? '/public/prompt/skripsi/kuantitatif' : '/public/prompt/skripsi/kualitatif';
    
    for (const path in modules) {
      if (path.startsWith(targetFolder) || path.includes('/00-instruksi-sistem.md')) {
        const content = customPrompts?.[path] || (await modules[path]() as string);
        const parts = path.split('/');
        const filename = parts.pop() || path;
        referencePrompts += `--- ${filename} ---\n${content}\n\n`;
      }
    }
    
    // Safety check size to avoid exceeding payload.
    if (referencePrompts.length > 50000) {
        referencePrompts = referencePrompts.substring(0, 50000) + '...';
    }

    const processChunk = async (chunk: string, index: number, total: number) => {
      const prompt = `
      Anda adalah seorang Dosen Pembimbing Skripsi Ahli.
      Tugas Anda adalah **MEREVISI** dan **MENGEVALUASI** lampiran/dokumen skripsi mahasiswa berikut ini.
      Evaluasi dan perbaiki teks yang diekstrak dari dokumen mahasiswa dengan merujuk pada struktur standar prompt yang berlaku.
      ${total > 1 ? `Ini adalah bagian ${index + 1} dari ${total}.` : ''}

      Berikut adalah standar struktur bab dan instruksi skripsi/karya ilmiah yang menjadi pedoman (*Guidelines*):
      <standar_struktur>
      ${referencePrompts}
      </standar_struktur>
      
      Aturan Revisi:
      1. Berikan evaluasi akademis yang konstruktif dan tunjukkan bagian mana yang kurang sesuai dengan <standar_struktur>.
      2. Berikan REVISI PERBAIKAN langsung (rewrite) terhadap teks/draf yang salah atau kurang matang.
      3. Gunakan pelabelan yang jelas seperti **[EVALUASI DOSEN]** dan **[DRAF HASIL REVISI]**.
      4. JANGAN HANYA MERANGKUM teks lampiran tersebut! Anda harus mengoreksinya jika ada kesalahan metodologi, struktur, atau alur logika, dan memberikan solusi drafnya.

      Dokumen Lampiran Mahasiswa (Hasil Ekstrak):
      """
      ${chunk}
      """
      `;

      const response = await ai.models.generateContent({
        model: model,
        contents: prompt,
      });

      return response.text?.trim() || chunk;
    };

    if (originalText.length <= 15000) {
        return await processChunk(originalText, 0, 1);
    }

    const CHUNK_SIZE = 15000;
    const MAX_CHUNKS = 5; 
    const chunks: string[] = [];
    
    let currentIdx = 0;
    while (currentIdx < originalText.length) {
      if (chunks.length >= MAX_CHUNKS) {
         chunks.push(originalText.substring(currentIdx));
         break;
      }
      chunks.push(originalText.substring(currentIdx, currentIdx + CHUNK_SIZE));
      currentIdx += CHUNK_SIZE;
    }

    let optimizedParts: string[] = [];
    for (let i = 0; i < chunks.length; i++) {
        if (i >= MAX_CHUNKS) {
            optimizedParts.push(chunks[i]); 
        } else {
            try {
                const opt = await processChunk(chunks[i], i, chunks.length);
                optimizedParts.push(opt);
            } catch (err) {
                console.warn(`Error compiling chunk ${i}, using raw text.`, err);
                optimizedParts.push(chunks[i]);
            }
        }
    }
    
    return optimizedParts.join('\n\n---\n\n');

  } catch (error) {
    console.error("Error in reviewCatatanRevisiAsDosen:", error);
    return originalText;
  }
};

export const analyzeRevisionData = async (dataSebelumnya: string, judul: string): Promise<string> => {
  try {
    const ai = getAIInstance();
    const model = 'gemini-3.1-pro-preview'; 

    const prompt = `Anda adalah asisten dosen pembimbing skripsi yang kritis dan ahli metode penelitian.
Tugas: Lakukan analisa komprehensif terhadap "Data Sebelumnya" berikut terkait judul "${judul}" dan buatkan daftar instruksi Revisi atau poin-poin yang perlu diperbaiki/ditambahkan agar penelitian tersebut menjadi lebih solid, terarah, dan berkualitas.

Aturan:
1. Analisa jika ada kelonggaran dalam metodologi, batasan, atau teori yang digunakan.
2. Berikan saran logis apa yang harus ditambahkan di prompt atau analisis selanjutnya.
3. Gunakan markdown list (bullet points).
4. Jangan terlalu panjang, fokus pada poin-poin krusial yang relevan untuk diperbaiki.

Data Sebelumnya:
"""
${dataSebelumnya}
"""
`;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });

    return response.text?.trim() || "";
  } catch (error) {
    console.error("Error analyzing revision data:", error);
    return "";
  }
};

export const optimizeContextData = async (originalText: string, contextType: string): Promise<string> => {
  try {
    const ai = getAIInstance();
    const model = 'gemini-3.1-pro-preview'; 

    const processChunk = async (chunk: string, index: number, total: number) => {
      const prompt = `
      Anda adalah AI Data Organizer and Formatter.
      Tugas: Rapikan, struktur ulang, dan format teks berikut agar lebih jelas, terstruktur, dan sangat mudah dipahami oleh mesin/AI untuk konteks "${contextType}".
      ${total > 1 ? `Ini adalah bagian ${index + 1} dari ${total}.` : ''}
      
      Aturan:
      1. Perbaiki ejaan dan tata bahasa jika berantakan.
      2. Gunakan markdown list (bullet points atau numbered list) untuk menstrukturkan informasi yang acak.
      3. HANYA berikan output teks yang rapi tanpa penjelasan/pembuka.
      4. Jangan menambah ide/fakta baru, hanya rapikan.
      
      Input Asli:
      """
      ${chunk}
      """
      `;

      const response = await ai.models.generateContent({
        model: model,
        contents: prompt,
      });

      return response.text?.trim() || chunk;
    };

    // If less than 5000 chars, process normally
    if (originalText.length <= 5000) {
        return await processChunk(originalText, 0, 1);
    }

    // Chunking text safely
    const CHUNK_SIZE = 5000;
    const MAX_CHUNKS = 5; // Max 25,000 chars to process to avoid rate limits
    const chunks: string[] = [];
    
    let currentIdx = 0;
    while (currentIdx < originalText.length) {
      if (chunks.length >= MAX_CHUNKS) {
         // Add the rest as one raw chunk (bypassed) if it exceeds limit
         chunks.push(originalText.substring(currentIdx));
         break;
      }
      chunks.push(originalText.substring(currentIdx, currentIdx + CHUNK_SIZE));
      currentIdx += CHUNK_SIZE;
    }

    let optimizedParts: string[] = [];
    for (let i = 0; i < chunks.length; i++) {
        if (i >= MAX_CHUNKS) {
            optimizedParts.push(chunks[i]); // Keep raw
        } else {
            try {
                const opt = await processChunk(chunks[i], i, chunks.length);
                optimizedParts.push(opt);
            } catch (err) {
                console.warn(`Error optimizing chunk ${i}, using raw text.`, err);
                optimizedParts.push(chunks[i]);
            }
        }
    }

    return optimizedParts.join("\n\n");
  } catch (error) {
    console.error("Error optimizing context data:", error);
    return originalText; 
  }
};

export const extractReferencesFromData = async (dataSebelumnya: string): Promise<string> => {
  try {
    const ai = getAIInstance();
    const model = 'gemini-3.1-pro-preview';
    
    // Avoid sending massive texts that will break the proxy
    let dataToProcess = dataSebelumnya;
    if (dataToProcess.length > 50000) {
        dataToProcess = dataToProcess.substring(0, 50000);
        console.warn('dataSebelumnya is too large, truncating to 50k chars for reference extraction.');
    }

    const prompt = `
    Anda adalah AI Akademik Ahli di bidang Penulisan Daftar Pustaka.
    Tugas Anda adalah membaca dan menganalisa teks 'Data Sebelumnya' di bawah ini, lalu mencari, mengekstrak, dan menuliskan daftar referensi atau sumber literatur apa saja yang digunakan (atau sekiranya dapat ditemukan dari kutipannya) di teks tersebut.
    
    Aturan:
    1. Tuliskan daftar pustaka atau referensi menggunakan format APA (American Psychological Association) Style.
    2. Jika ada informasi yang kurang lengkap (misal tahun tidak ada), cobalah buat sesuai format APA yang paling memungkinkan dengan informasi yang tersedia.
    3. Output HANYA berisi teks daftar referensi yang diurutkan abjad. Jangan ada kata pengantar atau penutup. 
    4. Jika tidak ada sama sekali sumber atau tokoh atau referensi yang disebutkan di teks, balas dengan teks kosong.
    
    Teks Data Sebelumnya:
    """
    ${dataToProcess}
    """
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });

    return response.text?.trim() || '';
  } catch (error) {
    console.error("Error extracting references from data:", error);
    return '';
  }
};

export const rewritePromptsWithAI = async (
  prompts: { name: string; content: string; path: string }[],
  config: { title: string; jurusan: string; konsentrasi: string; x_vars?: string[]; x1: string; x2: string; y: string; lokasi: string; batasan?: string; metode: string; catatanRevisi?: string }
): Promise<{ name: string; content: string; path: string }[]> => {
  try {
    const ai = getAIInstance();
    const model = 'gemini-2.5-flash';
    const batchSize = 10;
    
    const batches: { name: string; content: string; path: string }[][] = [];
    for (let i = 0; i < prompts.length; i += batchSize) {
      batches.push(prompts.slice(i, i + batchSize));
    }

    const xVarsText = config.x_vars && config.x_vars.length > 0
      ? config.x_vars.map((v, idx) => `- Variabel X${idx + 1}: "${v}"`).join('\n')
      : `- Variabel X1: "${config.x1}"\n- Variabel X2: "${config.x2}"`;

    const commonPromptText = `Anda adalah asisten akademik. Berikut adalah kumpulan prompt template untuk skripsi/penelitian.
Konteks judul skripsi baru:
- Judul / Deskripsi: "${config.title}"
- Jurusan / Fakultas: "${config.jurusan}"
- Konsentrasi: "${config.konsentrasi}"
${xVarsText}
- Variabel Y (Muara): "${config.y}"
- Lokasi: "${config.lokasi}"
${config.batasan ? `- Batasan Penelitian: "${config.batasan}"\n` : ''}- Metode: "${config.metode}"
${config.catatanRevisi ? `- Catatan Revisi / Instruksi Tambahan: "${config.catatanRevisi}"\n` : ''}
Tugas Anda adalah memperbarui teks dari setiap prompt di bawah ini agar sesuai dengan konteks skripsi baru di atas. Ekstrak pola dan struktur dari prompt lama, lalu buat prompt baru yang sangat cerdas, kontekstual, dan selaras dengan topik skripsi baru. 

Perhatian Khusus tentang Variabel Independen (X):
- Jika skripsi baru memiliki 3 variabel X atau lebih, pastikan semua variabel tersebut (X1, X2, X3, dst.) masuk dan diuraikan dengan logis dalam prompt baru, jangan hanya copy-paste jumlah dari prompt lama (yang mungkin hanya punya 2).
- Jika hanya memiliki 1 variabel X, pastikan prompt baru hanya berfokus pada 1 variabel tersebut saja, jangan sebut-sebut X2.
- Lakukan penyesuaian tata bahasa dan frasa operasional sesuai jumlah variabel.

Tugas Lanjutan:
- Sesuaikan studi kasus, lokasi, batasan, metode, dan instruksi spesifik di dalam prompt agar melebur dengan mulus ke dalam konteks penelitian baru.
${config.catatanRevisi ? `- SELALU patuhi Catatan Revisi / Instruksi Tambahan: "${config.catatanRevisi}".\n` : ''}
Output HARUS dalam format JSON array yang berisi object dengan key "name", "content", dan "path" (value "name" dan "path" sama persis seperti aslinya, hanya "content" yang Anda tulis ulang).

Prompts:
`;

    const processBatch = async (batch: { name: string; content: string; path: string }[]) => {
      const promptText = commonPromptText + JSON.stringify(batch, null, 2);
      try {
        const response = await ai.models.generateContent({
          model: model,
          contents: promptText,
          config: {
            responseMimeType: "application/json",
          }
        });

        const text = response.text?.trim() || "[]";
        const cleanedText = text.replace(/```json/gi, '').replace(/```/g, '').trim();
        const parsed = JSON.parse(cleanedText);
        
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        } else {
          return batch;
        }
      } catch (batchError) {
        console.error("Error processing batch:", batchError);
        return batch; // Fallback for this batch
      }
    };

    const results = await Promise.all(batches.map(batch => processBatch(batch)));
    return results.flat();
  } catch (error) {
    console.error("Error rewriting prompts:", error);
    return prompts; // fallback to original if fails
  }
};

export const rewriteSinglePromptWithAI = async (
  prompt: { name: string; content: string; path: string },
  config: { 
    title: string; 
    x_vars?: string[]; 
    x1?: string; 
    x2?: string; 
    y: string; 
    lokasi: string; 
    batasan: string; 
    metode: string;
    jurusan: string;
    konsentrasi: string;
    catatanRevisi?: string;
  }
): Promise<{ name: string; content: string; path: string }> => {
  try {
    const ai = getAIInstance();
    const model = 'gemini-2.5-flash'; // Optimized: Using Gemini 2.5 Flash for best balance of speed, quota, and high reasoning quality.
    
    const xVarsText = config.x_vars && config.x_vars.length > 0
      ? config.x_vars.map((v, idx) => `- Variabel X${idx + 1}: "${v}"`).join('\n')
      : `- Variabel X1: "${config.x1}"\n- Variabel X2: "${config.x2}"`;

    const promptText = `Anda adalah Arsitek Akademik Senior.
Berikut adalah prompt template untuk penelitian ("Prompt Lama"). Tugas Anda adalah MENGAGREGRASI & MENYINKRONKAN prompt tersebut agar sesuai dengan skripsi baru.
Kualitas output harus SETARA DENGAN gemini-3.1-pro. Anda harus presisi, komprehensif, dan memperhatikan hal detail.

### KONTEKS SKRIPSI BARU ###
- Judul / Deskripsi: "${config.title}"
- Jurusan / Fakultas: "${config.jurusan}"
- Konsentrasi: "${config.konsentrasi}"
${xVarsText}
- Variabel Y (Muara): "${config.y}"
- Lokasi: "${config.lokasi}"
${config.batasan ? `- Batasan Penelitian: "${config.batasan}"\n` : ''}- Metode: "${config.metode}"
${config.catatanRevisi ? `- Catatan Khusus / Revisi: "${config.catatanRevisi}"\n` : ''}

### ATURAN PASTI (CRITICAL RULES) ###
1. VARIABEL INDEPENDEN (X):
   - Jika Konteks memiliki > 2 variabel X, PASTIKAN ketiganya (atau lebih) diuraikan, digabungkan, dan dianalisis secara logis di dalam isi Prompt Baru (jangan hanya disebut X1 dan X2).
   - Jika hanya 1 variabel X, buang referensi terhadap variabel X yang berlebihan (fokus hanya pada 1).
   - Gunakan frasa operasional yang sesuai dengan jumlah variabel secara tata bahasa.
2. SUBSTANSI:
   - Jangan menambahkan instruksi yang tidak relevan dengan Prompt Lama.
   - Tetapkan struktur, format, gaya bahasa, dan kedalaman intelektual persis seperti Prompt Lama.
   - Ganti studi kasus, lokasi, batasan, metode, dan nama variabel di dalam Prompt Lama dengan konteks baru secara "seamless".
${config.catatanRevisi ? `3. REVISI: Andalkan dan prioritaskan permintaan dari Catatan Khusus di atas.\n` : ''}

### OUTPUT ###
Output HARUS KONTEN PROMPT MURNI. TANPA awalan/akhiran. TANPA format code block (markdown tick). Jangan tulis kata pembuka apapun!

### PROMPT LAMA ###
${prompt.content}`;

    const response = await ai.models.generateContent({
      model: model,
      contents: promptText,
    });

    let text = response.text?.trim() || "";
    
    // Strip markdown formatting if the model wraps it
    if (text.startsWith('```')) {
      const lines = text.split('\n');
      if (lines[0].startsWith('```')) lines.shift();
      if (lines[lines.length - 1].startsWith('```')) lines.pop();
      text = lines.join('\n').trim();
    }

    if (text) {
      return { ...prompt, content: text };
    } else {
      return prompt;
    }
  } catch (error) {
    console.error("Error rewriting single prompt:", error);
    return prompt;
  }
};

export const extractThesisVariables = async (title: string, metode: string = 'kuantitatif'): Promise<{jurusan: string, konsentrasi: string, x_vars: string[], y: string, lokasi: string, batasan: string} | null> => {
  try {
    const ai = getAIInstance();
    const model = 'gemini-3.1-pro-preview'; 

    const prompt = `Anda adalah asisten AI yang ahli dalam metodologi penelitian dan skripsi.
Tugas: Ekstrak Jurusan/Fakultas, Konsentrasi Penelitian, Variabel Independen (X) yang dapat berjumlah lebih dari satu, Variabel Dependen (Y), Objek/Lokasi Penelitian, dan Batasan Penelitian dari judul/deskripsi skripsi (${metode}) berikut.
- jurusan: Jurusan atau Fakultas yang relevan dengan topik ini (misal: Manajemen, Akuntansi, Psikologi). Kosongkan jika tidak relevan.
- konsentrasi: Bidang konsentrasi penelitian (misal: Manajemen Pemasaran, Manajemen SDM). Kosongkan jika tidak ada.
- x_vars: Array dari semua variabel independen atau variabel-variabel fokus dalam penelitan. (misal: ["Harga", "Kualitas Pelayanan"]). Minimal 1. Peka terhadap jumlah variabel yang disebutkan, bisa jadi x1, x2, x3.
- y: Variabel dependen (Muara)
- lokasi: Objek atau tempat penelitian (misal: nama perusahaan, sekolah, institusi). Kosongkan jika tidak ada.
- batasan: Batasan penelitian atau ruang lingkup yang tersirat dari judul/fokus. Kosongkan jika tidak ada.

Judul / Topik / Fokus: "${title}"

Penting: Output harus HANYA string JSON valid berikut ini. Jangan gunakan backticks markdown, teks pendahuluan, atau penjelasan apapun.
{
  "jurusan": "...",
  "konsentrasi": "...",
  "x_vars": ["..."],
  "y": "...",
  "lokasi": "...",
  "batasan": "..."
}`;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const text = response.text?.trim() || "{}";
    const cleanedText = text.replace(/```json/gi, '').replace(/```/g, '').trim();
    return JSON.parse(cleanedText);
  } catch (error) {
    console.error("Error extracting variables:", error);
    return null; 
  }
};

export const summarizeDocumentData = async (
  documentText: string,
  referenceText: string,
  base64Attachment: { mimeType: string; data: string } | null,
  signal?: AbortSignal
): Promise<string> => {
  try {
    if (signal?.aborted) throw new Error("Aborted");

    const ai = getAIInstance();
    const model = 'gemini-3.1-pro-preview';

    const prompt = `
buatkan ringkasan berdasarkan struktur sub bab yang terdapat di dalam dokumen.

Format penulisan ringkasan wajib mengikuti struktur hierarkis skripsi, seperti:
- 1.1
- 1.1.1
- 1.1.2
- 1.2
- 2.1
- 2.1.1
- dan seterusnya sesuai struktur asli pada skripsi.

Ketentuan:
- Setiap sub bab wajib memiliki ringkasan pembahasan masing-masing.
- Jika terdapat sub sub bab, buatkan ringkasan terpisah untuk setiap bagian tersebut.
- Analisis harus mendalam, detail, jelas, dan tidak terlalu umum.
- Fokus pada inti pembahasan, tujuan penelitian, metode, hasil, analisis, argumentasi, dan kesimpulan yang disampaikan dalam skripsi.
- Gunakan bahasa Indonesia yang formal, akademik, rapi, dan profesional.
- Pertahankan konteks dan makna asli dari isi skripsi.
- Jangan membuat struktur baru di luar struktur yang sudah ada pada dokumen skripsi.
- Pastikan format dan gaya penulisan konsisten agar dapat dilanjutkan untuk bab berikutnya.
- Jika terdapat data dalam bentuk tabel, grafik, diagram, bagan, ilustrasi, atau bentuk visual lainnya, pastikan seluruh informasi penting di dalamnya juga dianalisis dan dirangkum ke dalam pembahasan yang relevan.
- Jangan mengabaikan angka, statistik, hasil pengujian, perbandingan data, maupun insight penting yang terdapat pada elemen visual atau data pendukung.
- Jika terdapat kutipan teori, hasil penelitian, atau referensi penting, rangkum inti pembahasannya secara singkat tanpa menghilangkan konteks akademiknya.

Output harus tersusun rapi seperti hasil ringkasan dan analisis akademik profesional yang mudah dibaca dan dipahami.
lalu di akhir ringkasannya adalah
kemudian susun sebuah ringkasan final yang berfungsi sebagai orientasi utama untuk melanjutkan pengerjaan skripsi pada Bab 4 dan Bab 5.

Tujuan utama output ini adalah:
- Memahami arah dan fokus penelitian secara utuh.
- Mengetahui alur penelitian dari awal hingga akhir.
- Menjadi panduan utama untuk pengerjaan hasil penelitian, pengolahan data, pembahasan statistik, kesimpulan, dan lampiran.

Fokus utama analisis:
Pastikan seluruh detail teknis penelitian dijelaskan secara mendalam, spesifik, dan rinci, terutama terkait:
- Bentuk dan isi kuesioner.
- Jumlah pertanyaan atau indikator penelitian.
- Variabel dan indikator yang digunakan.
- Skala pengukuran yang dipakai (misalnya Likert, semantic differential, dll).
- Cara penyebaran kuesioner.
- Karakteristik responden.
- Jumlah responden.
- Populasi penelitian.
- Teknik sampling yang digunakan.
- Dasar penentuan jumlah sampel.
- Jenis data yang digunakan.
- Teknik pengumpulan data.
- Proses pengolahan data.
- Tahapan perhitungan statistik yang dilakukan.
- Rumus atau metode perhitungan yang kemungkinan digunakan pada Bab 4.
- Uji statistik yang digunakan beserta fungsi dan tujuan masing-masing.
- Interpretasi hasil yang nantinya perlu dijelaskan.
- Bentuk output analisis statistik yang kemungkinan muncul.
- Data apa saja yang perlu dipersiapkan untuk pengolahan statistik.
- Lampiran apa saja yang wajib ada berdasarkan metode penelitian yang digunakan.

Pembahasan yang wajib dijelaskan:
- Gambaran umum dan arah penelitian skripsi.
- Permasalahan utama yang diteliti.
- Tujuan penelitian.
- Hipotesis atau asumsi penelitian (jika ada).
- Variabel penelitian yang digunakan.
- Hubungan antar variabel penelitian.
- Model penelitian atau kerangka berpikir.
- Sumber data penelitian.
- Pendekatan penelitian (kuantitatif, kualitatif, mixed method, dll).
- Instrumen penelitian yang digunakan.
- Teknik analisis data.
- Alat ukur statistik yang digunakan.
- Alur pengerjaan Bab 4 secara detail.
- Poin penting yang nantinya menjadi dasar Bab 5.
- Risiko kekurangan data atau bagian yang belum lengkap.

Ketentuan:
- Gunakan bahasa Indonesia formal, akademik, jelas, dan profesional.
- Susun pembahasan secara sistematis dan mudah dipahami.
- Fokus pada membangun pemahaman penelitian secara utuh dan mendalam, bukan hanya mengulang isi ringkasan sebelumnya.
- Jika terdapat inkonsistensi, kekurangan data, atau bagian yang belum lengkap dari Bab 1–3, berikan catatan khusus secara detail.
- Jika terdapat metode statistik tertentu, jelaskan:
  - Tujuan penggunaannya.
  - Data yang dibutuhkan.
  - Proses perhitungannya secara umum.
  - Bentuk hasil yang akan muncul.
  - Cara interpretasinya.
- Pastikan analisis benar-benar membantu sebagai panduan praktis untuk:
  - Bab 4 (hasil penelitian, pengolahan data, analisis statistik, interpretasi hasil)
  - Bab 5 (kesimpulan dan saran)
  - Penyusunan lampiran penelitian.

Output harus berbentuk ringkasan orientasi penelitian yang sangat komprehensif, detail, teknis, terstruktur, dan siap dijadikan acuan utama untuk tahap akhir pengerjaan skripsi.

Data yang diinputkan pengguna untuk dibuatkan ringkasannya:
Data Referensi (jika ada):
${referenceText || 'Tidak ada'}

Data Sebelumnya (jika ada):
${documentText || 'Tidak ada'}
`;

    const contents: any[] = [];
    if (base64Attachment) {
      contents.push({
        role: 'user',
        parts: [
          { inlineData: { mimeType: base64Attachment.mimeType, data: base64Attachment.data } },
          { text: prompt }
        ]
      });
    } else {
      contents.push({
        role: 'user',
        parts: [{ text: prompt }]
      });
    }

    const response = await ai.models.generateContent({
      model: model,
      contents: contents,
      config: {
        temperature: 0.3,
      }
    });

    if (signal?.aborted) throw new Error("Aborted");

    return response.text?.trim() || "";
  } catch (error: any) {
    if (signal?.aborted || error.message === "Aborted") {
        console.log("Summarize aborted");
        throw error;
    }
    console.error("Error summarizing document:", error);
    throw error;
  }
};
export const summarizeAttachment = async (
  extractedText: string,
  filename: string,
  signal?: AbortSignal
): Promise<string> => {
  try {
    if (signal?.aborted) throw new Error("Aborted");

    const ai = getAIInstance();
    const model = 'gemini-3.1-pro-preview';

    const prompt = `
    Anda adalah sistem ekstraksi dan peringkas data cerdas.
    Tugas: Rapikan, struktur ulang, dan ringkas konten dari file "${filename}" berikut ini.
    Pastikan informasi penting, data kuantitatif, struktur, fakta, poin-poin utama, dan konteks esensial TIDAK ada yang dihilangkan. 
    Buat menjadi teks yang sangat optimal untuk diproses oleh AI tahap selanjutnya.
    
    Konten File:
    """
    ${extractedText}
    """
    
    Outputkan HANYA ringkasan optimalnya tanpa pembuka atau penutup.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        temperature: 0.3,
      }
    });

    if (signal?.aborted) throw new Error("Aborted");

    return response.text?.trim() || extractedText;
  } catch (error: any) {
    if (signal?.aborted || error.message === "Aborted") {
        console.log("Summarize attachment aborted");
        throw error;
    }
    console.error("Error summarizing attachment:", error);
    return extractedText; // fallback to raw extracted text
  }
};

export const refineDocument = async (originalText: string, instruction: string, signal?: AbortSignal): Promise<string> => {
  try {
    if (signal?.aborted) throw new Error("Aborted");

    const ai = getAIInstance();
    const model = 'gemini-3.1-pro-preview'; 

    const prompt = `
    Anda adalah Editor Dokumen Profesional & Akademis.
    
    TUGAS:
    Perbaiki, tulis ulang, atau modifikasi teks dokumen berikut berdasarkan instruksi pengguna.
    
    INSTRUKSI PENGGUNA:
    "${instruction}"
    
    DOKUMEN ASLI:
    """
    ${originalText}
    """
    
    ATURAN:
    1. Outputkan HANYA teks hasil revisi. Jangan ada komentar pembuka/penutup.
    2. Pertahankan format Markdown (Heading, Bold, Table, dll) jika relevan.
    3. Jaga nada akademis/profesional kecuali diminta sebaliknya.
    4. Jika instruksi meminta penambahan, tambahkan dengan koheren.
    5. Jika instruksi meminta pengurangan, ringkas tanpa menghilangkan poin inti yang tidak diminta dihapus.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        temperature: 0.3,
      }
    });

    if (signal?.aborted) throw new Error("Aborted");

    return response.text?.trim() || originalText;
  } catch (error: any) {
    if (signal?.aborted || error.message === "Aborted") {
        console.log("Refine aborted");
        throw error;
    }
    console.error("Error refining document:", error);
    throw error;
  }
};

export const generateReferenceData = async (link: string, abstrak: string, teori: string, judul: string): Promise<{judulArtikel: string, ringkasan: string, daftarPustaka: string, sitasi: string} | null> => {
  try {
    const ai = getAIInstance();
    const prompt = `Anda adalah ahli penelitian akademik. Tugas Anda merangkum dan memformat referensi jurnal.

JUDUL PENELITIAN: "${judul}"
LINK SUMBER: "${link}"
MENDUKUNG TEORI/VARIABEL: "${teori}"
ABSTRAK/TEKS JURNAL:
${abstrak}

Instruksi:
1. Ekstrak JUDUL ARTIKEL/JURNAL dari Abstrak/Teks. Jika tidak ditemukan secara eksplisit, coba proyeksikan judulnya, atau gunakan "Referensi Tanpa Judul".
2. Buat RINGKASAN (maks 3-4 kalimat) dari abstrak tersebut dan korelasinya bagaimana mendukung variabel/teori "${teori}" dalam konteks judul penelitian.
3. Buat format DAFTAR PUSTAKA gaya APA style (buat dari info yang ada atau gunakan placeholder [Nama]).
4. Buat contoh SITASI in-text citation.

Output WAJIB dalam JSON murni TANPA markdown block, struktur:
{
  "judulArtikel": "...",
  "ringkasan": "...",
  "daftarPustaka": "...",
  "sitasi": "..."
}`;
    const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt, config: { temperature: 0.2 } });
    const text = response.text || '';
    const cleanText = text.replace(/\`\`\`json/g, '').replace(/\`\`\`/g, '').trim();
    return JSON.parse(cleanText);
  } catch(e) { console.error('Failed to generate ref:', e); return null; }
};
