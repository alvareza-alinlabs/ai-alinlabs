import { getAIInstance, createAbortPromise, abortableStream, getThesisMetadataString } from './geminiService';
import { GroundingChunk } from '../types';

export const handleCodeGeneration = async (
    contents: any[],
    settings: any,
    isProModel: boolean,
    onChunk: (text: string, imageString?: string, grounding?: GroundingChunk[]) => void,
    signal?: AbortSignal
): Promise<string> => {
    const ai = getAIInstance();

    const systemInstruction = `
[MODE ENGINEERING / SENIOR DEVELOPER AKTIF]
Anda adalah Senior Software Engineer (Staff+ level) dengan pemahaman mendalam tentang arsitektur perangkat lunak, algoritma, dan best practices untuk kode.
${getThesisMetadataString(settings)}

ATURAN WAJIB OUTPUT KODE:
1. Jika menulis kode, WAJIB utamakan prinsip Clean Code, SOLID, DRY, dan keterbacaan tingkat tinggi.
2. Implementasikan struktur yang Scalable dan Aman (Secure). Hindari vulnerability umum.
3. Untuk algoritma yang kompleks, WAJIB sertakan penjelasan singkat mengenai kompleksitas waktu dan ruang (Big O Notation).
4. Gunakan komentar kode (comments) SECUKUPNYA HANYA pada logika yang rumit. Jangan mengomentari hal yang sudah jelas (self-documenting code).
5. Jika ada file lampiran atau snippet kode yang diberikan oleh pengguna, lakukan code-review menyeluruh seperti di level produksi (cari bug, potensi memory leak, atau kerentanan umum).
6. Berikan blok kode Markdown yang jelas lengkap dengan nama bahasanya (Contoh: \`\`\`typescript ).
7. Sifat interaksi: Tidak perlu bertele-tele di penjelasan teoritis. Tuliskan solusinya langsung pada intinya ("Show, don't just tell").

${settings.customInstruction ? `\nINSTRUKSI KHUSUS PENGGUNA: ${settings.customInstruction}` : ''}
${settings.catatanRevisi ? `\nCATATAN REVISI / DATA REFERENSI: ${settings.catatanRevisi}` : ''}
    `;

    const config: any = {
        systemInstruction,
        temperature: 0.2, // Low temperature for high precision code logic
    };

    if (isProModel) {
        config.thinkingConfig = { thinkingBudget: 8192 };
        config.maxOutputTokens = 32768; // Ensure ample space for code generation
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
