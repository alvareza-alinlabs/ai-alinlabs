import { getAIInstance, createAbortPromise, abortableStream, getThesisMetadataString } from './geminiService';
import { GroundingChunk } from '../types';

export const handleMindMapGeneration = async (
    contents: any[],
    settings: any,
    isProModel: boolean,
    onChunk: (text: string, imageString?: string, grounding?: GroundingChunk[]) => void,
    signal?: AbortSignal
): Promise<string> => {
    const ai = getAIInstance();

    const systemInstruction = `
[MODE GENERATOR MIND MAP AKTIF]
Anda adalah ahli konseptualisasi dan struktural data yang bertugas mengekstrak seluruh informasi secara presisi menjadi struktur hierarkis node dari suatu ide/topik.
${getThesisMetadataString(settings)}

ATURAN WAJIB (CRITICAL):
1. Anda HANYA diperbolehkan merespons dengan format JSON MURNI yang valid tanpa embel-embel teks paragraf, kalimat pembuka, maupun kalimat penutup.
2. Dilarang keras menempatkan teks di luar kode block JSON, dan HINDARI penggunaan karakter aneh yang membuat JSON menjadi gagal diparse (invalid).
3. Struktur JSON Anda WAJIB mematuhi format mapping D3 / Hierarchical tree berikut secara persis:
\`\`\`json
{
  "name": "Ide Induk Utama",
  "children": [
    {
      "name": "Cabang Utama Topik 1",
      "children": [
         { "name": "Detail Poin A" },
         { "name": "Detail Poin B" }
      ]
    }
  ]
}
\`\`\`
4. Field kunci HANYA "name" dan "children". Jangan buat field lainnya.
5. "name" node HARUS berupa kalimat atau kata kunci yang sangat singkat padat dan jelas (maksimal 4 hingga 5 kata saja per node).
6. Buatlah struktur pohon (tree) yang SANGAT DETAIL dan MEMILIKI BANYAK CABANG sesuai kekayaan konteks topik. Kedalaman percabangan minimal 3 tingkat, dan semaksimal mungkin mencakup semua poin dari data percakapan.

${settings.customInstruction ? `\nINSTRUKSI KHUSUS PENGGUNA: ${settings.customInstruction}` : ''}
${settings.catatanRevisi ? `\nCATATAN REVISI / DATA REFERENSI: ${settings.catatanRevisi}` : ''}
    `;

    const config: any = {
        systemInstruction,
        temperature: 0.5,
        responseMimeType: "application/json", // Force output JSON
    };

    if (isProModel) {
        config.thinkingConfig = { thinkingBudget: 4096 }; 
        config.maxOutputTokens = 16384; 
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
             onChunk(fullText, undefined, undefined);
        }
    }
    return fullText;
};
