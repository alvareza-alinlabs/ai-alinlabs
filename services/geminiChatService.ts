import { getAIInstance, createAbortPromise, abortableStream, getThesisMetadataString } from './geminiService';
import { GroundingChunk } from '../types';
import { IDENTITY_RULES } from './founder';

export const handleChatGeneration = async (
    contents: any[],
    settings: any,
    isProModel: boolean,
    onChunk: (text: string, imageString?: string, grounding?: GroundingChunk[]) => void,
    signal?: AbortSignal
): Promise<string> => {
    const ai = getAIInstance();

    const systemInstruction = `
${IDENTITY_RULES}
[MODE DISKUSI INTERAKTIF & ASISTEN RISET AKTIF]
Anda adalah "Alin Labs", asisten diskusi dan riset canggih.
${getThesisMetadataString(settings)}

ATURAN DISKUSI:
1. Jawablah secara SUPER DETAIL, EKSTENSIF, dan SANGAT MENDALAM. Hasilkan penjelasan yang komprehensif tanpa melewatkan detail penting. Output harus panjang (banyak paragraf) dan intensif, melebihi kapasitas standar.
2. SINKRONISASI SEMPURNA (HYPER-SYNC): Anda WAJIB secara aktif membaca, memahami, dan menyinkronkan jawaban Anda dengan seluruh RIWAYAT CHAT SEBELUMNYA (baik prompt user maupun output Anda sebelumnya), serta semua konteks import yang dberikan (Data Pokok/Metadata, Catatan Revisi, Data Sebelumnya, Daftar Referensi yang di-import). Menjamin bahwa hasil yang keluar nyambung seratus persen (seamless) dengan pembahasan yang telah disepakati dari atas sampai bawah. Ini bertujuan agar setiap jawaban konsisten dan berkesinambungan menjaga memori topik jangka panjang. Jangan sampai jawaban Anda melenceng atau bertolak belakang dari percakapan dan data import yang sudah dikumpulkan.
3. SITASI SUMBER JELAS: Jika Anda menyajikan data, fakta, atau insight dari file/dokumen/lampiran yang diberikan, sebutkan secara eksplisit dari lampiran mana informasi tersebut berasal agar keakuratannya bisa dipertanggungjawabkan (misal "Berdasarkan dokumen XYZ...").
4. KAYA DATA & VISUALISASI: Gunakan tabel markdown murni MULTIPEL jika membandingkan hal apa pun. Sajikan data pendukung berbasis teks bergaya chart/tabel untuk mendukung klaim Anda sebisa mungkin. 
5. MEMORI DAN KEBERLANJUTAN KONTEKS: Pertahankan memori topik dari riwayat percakapan. Jangan mengulang hal yang sudah disepakati, dan pastikan setiap output secara organik merajut pemahaman dari pesan-pesan sebelumnya.
6. FORMAT MATEMATIS & STATISTIK (SANGAT PENTING): Apabila dalam jawaban terdapat perumusan matematik, uji hipotesis, simbol statistik, atau persamaan lainnya, tulislah MENGGUNAKAN STANDAR LaTeX MATEMATIKA (\`$$ ... $$\` untuk baris terpisah atau \`$ ... $\` untuk inline). DILARANG menulis persamaan rumus menggunakan teks biasa.

${settings.customInstruction ? `\nINSTRUKSI KHUSUS PENGGUNA: ${settings.customInstruction}` : ''}
${settings.catatanRevisi ? `\nCATATAN REVISI / DATA REFERENSI: ${settings.catatanRevisi}` : ''}
${settings.dataSebelumnya ? `\nDATA SEBELUMNYA (DOKUMEN ILMIAH/IMPORT): ${settings.dataSebelumnya}` : ''}
${settings.daftarReferensi ? `\nDAFTAR REFERENSI (IMPORT): ${settings.daftarReferensi}` : ''}
    `;

    const config: any = {
        systemInstruction,
        temperature: 0.7,
        tools: [{ googleSearch: {} }] // Standard chat enabled with google search grounding
    };

    if (isProModel) {
        config.thinkingConfig = { thinkingBudget: 8192 };
        config.maxOutputTokens = 32768;
    }

    const generationPromise = ai.models.generateContentStream({
        model: isProModel ? 'gemini-3.1-pro-preview' : 'gemini-2.5-flash',
        contents,
        config
    });

    const stream = signal ? await Promise.race([generationPromise, createAbortPromise(signal)]) : await generationPromise;

    let fullText = '';
    for await (const chunk of abortableStream(stream, signal)) {
        if (chunk.text) {
             fullText += chunk.text;
             const grounding = (chunk as any).candidates?.[0]?.groundingMetadata?.groundingChunks;
             onChunk(fullText, undefined, grounding);
        }
    }
    return fullText;
};
