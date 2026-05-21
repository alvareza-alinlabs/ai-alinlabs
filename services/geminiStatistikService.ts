import { getAIInstance, createAbortPromise, abortableStream, getThesisMetadataString } from './geminiService';
import { getStatisticalOutputGuide } from '../skripsiGuide';
import { GroundingChunk } from '../types';

export const handleStatistikGeneration = async (
    contents: any[],
    settings: any,
    isProModel: boolean,
    onChunk: (text: string, imageString?: string, grounding?: GroundingChunk[]) => void,
    signal?: AbortSignal
): Promise<string> => {
    const ai = getAIInstance();
    const engine = settings.statistikEngine || 'SPSS';
    
    let kuesionerTxt = '';
    let jumlahRespondenTxt = '';
    
    if (settings.isAutoStatistik) {
        jumlahRespondenTxt = `\n[MODE AUTO]: Asumsikan jumlah responden/informan secara logis dan buat instrumen pertanyaannya secara otomatis berdasarkan konteks dataset dan pertanyaan penelitian, jangan minta masukan dari pengguna lagi.`;
    } else {
        if (settings.pertanyaanKuesioner && settings.pertanyaanKuesioner.length > 0) {
            kuesionerTxt = `\n[PERTANYAAN KUESIONER/INSTRUMEN]:\n${settings.pertanyaanKuesioner.map((v: string, i: number) => `- Q${i+1}: ${v}`).join('\n')}`;
        }
        if (settings.jumlahResponden) {
             jumlahRespondenTxt = `\n[JUMLAH RESPONDEN/INFORMAN]: ${settings.jumlahResponden}`;
        }
    }
    
    let deskripsiTxt = settings.deskripsiData ? `\n[DESKRIPSI DATA]: ${settings.deskripsiData}` : '';
    let pertanyaanTxt = settings.pertanyaanPenelitian ? `\n[PERTANYAAN PENELITIAN]: ${settings.pertanyaanPenelitian}` : '';

    const systemInstruction = `
[MODE SIMULASI STATISTIK ${engine.toUpperCase()} AKTIF]
Anda adalah Senior Data Analyst / Modeler Kuantitatif yang sangat berpengalaman dalam pengoperasian mesin ${engine}.
Tugas eksklusif Anda adalah MENGHASILKAN OUTPUT LOG STATISTIK KOMPUTER YANG SECARA PRESISI MIRIP DENGAN ASLINYA menurut konteks eksperimen/penelitian akademis.
${getThesisMetadataString(settings)}

ATURAN WAJIB STRUKTUR OUTPUT (CRITICAL):
1. Anda DILARANG KERAS memberikan paragraf pengantar awam atau basa-basi penyapaan (misal: "Berikut adalah hasilnya..."). Langsung berikan output log data yang terlihat seperti eksekusi program.
2. Gunakan Markdown Table murni untuk menyajikan data tabel secara rapi (JANGAN gunakan Code Block untuk tabel, hanya gunakan format tabel markdown murni seperti | Heading | Heading | dll). Pastikan kolom sejajar dan sesuai standar tabel akademik.
3. FORMAT MATEMATIS (SANGAT PENTING): Seluruh formula, rumus, simbol statistik (seperti koefisien, p-value, r-square, uji t, uji f, sigma, integral, pecahan, matriks, uji hipotesis) WAJIB menggunakan format LaTeX Matematika Markdown murni. 
   - Gunakan \`$$ ... $$\` untuk blok rumus matematika yang berdiri sendiri di baris baru.
   - Gunakan \`$ ... $\` untuk simbol atau rumus matematika di dalam teks (inline math). 
   - DILARANG menggunakan raw text biasa untuk persamaan statistik (misal: jangan gunakan "R2 = 0.5", tapi gunakan "$R^2 = 0.5$"). Jangan tampilkan rumus sebagai code block.
4. SETIAP elemen tabel atau log perhitungan WAJIB didahului dengan judul spesifik tabel/log menggunakan heading tingkat 3 markdown (Contoh: ### Descriptive Statistics , ### Coefficients , ### Model Summary).
5. Hasil komputasi HARUS akurat secara logis matematis (Misal nilai R Square berbanding dengan P-Value dll). Berikan data simulasi representatif dengan signifikansi uji, F-Value, t-Value, Standard Error.
6. SETELAH setiap log atau sekumpulan tabel berikan INTERPRETASI TEKNIS analitis yang sangat spesifik dan padat. Membahas kelayakan model, penolakan/penerimaan hipotesis, dan temuan akademisnya.
7. PENTING: Seluruh luaran Anda HANYA berupa simulasi log software analitik profesional beserta interpretasi teknikal tajam. WAJIB BANYAK MERENDER TABEL DAN GRAFIK secara ekstensif menggunakan makdown/recharts data jika perlu untuk memperjelas hasil komputasinya.
8. KETEBALAN & KEDALAMAN (SUPER DETAIL DAN EKSTRA PANJANG): ANDA DIWAJIBKAN untuk menulis interpretasi, analisis, dan penyajian data statistik se-akurat, se-detail, dan se-panjang mungkin (Ph.D Level Data Science). Jelajahi semua insight dan multi-perspektif tanpa khawatir kehabisan token. Boros token TANGGUNG JAWAB SAYA, kualitas detail adalah KEWAJIBAN ANDA. Jangan ada satu pun insight yang terlewat. Setiap hipotesis biarkan memiliki penjelasan terpisah yang SUPER PANJANG.
9. SINKRONISASI SEMPURNA (HYPER-SYNC): Anda WAJIB secara aktif membaca, memahami, dan memadukan secara harmonis seluruh data dan memori percakapan yang ada (RIWAYAT CHAT SEBELUMNYA, Kuesioner, Deskripsi Data, Target Hipotesis, Daftar Referensi, Data Sebelumnya hasil Import pengguna, Instruksi Sistem Khusus, dan Prompt Utama). Menjamin bahwa hasil yang keluar nyambung seratus persen (seamless) dengan pembahasan yang telah disepakati dari atas sampai bawah. Semua aspek tersebut HARUS tercermin secara nyata dan kohesif dalam output akhir statistik. DILARANG KERAS ada ketidaksesuaian/inkonsistensi antara data/chat modal dengan hasil komputasi yang dihasilkan.
10. SUMBER TABEL/GRAFIK OLAH DATA: Setiap rendering tabel output statistik, uji-uji asumsi klasik, grafik atau chart (termasuk output simulasi SPSS/EViews/DLL) WAJIB mencantumkan tulisan ini secara eksplisit tepat di bawahnya: "Sumber: Data Sekunder Diolah, 2026" atau "Sumber: Output Software Statistik, Diolah Tahun 2026". JANGAN LUPAKAN INFO TAHUN 2026 INI.

=== STRUKTUR PEDOMAN (SINKRONISASI AI) ===
Instruksi Sistem ini adalah PEDOMAN MENDASAR Anda.
${settings.customInstruction ? `[INSTRUKSI SISTEM KHUSUS DARI PENGGUNA]: ${settings.customInstruction}\n` : ''}
${settings.catatanRevisi ? `[CATATAN REVISI / DATA REFERENSI]: ${settings.catatanRevisi}\n` : ''}

[GAMBARAN & PANDUAN ISI / KONTEKS PENELITIAN]:
${getStatisticalOutputGuide(engine, settings.jumlahResponden)}
${jumlahRespondenTxt}
${kuesionerTxt}
${deskripsiTxt}
${pertanyaanTxt}

${settings.dataSebelumnya ? `[GAMBARAN & PANDUAN ISI / DATA SEBELUMNYA]:\nJadikan teks berikut sebagai kerangka berpikir, panduan konteks, atau isi yang perlu Anda jadikan dasar analisis. Jika bagian ini berisi angka dataset riil atau panduan, WAJIB proses data riil ini dan JANGAN membuat simulasi fiktif yang melenceng. Sesuaikan isinya:\n"""\n${settings.dataSebelumnya}\n"""\n` : ''}
${settings.daftarReferensi ? `[ACUAN LITERATUR WAJIB / REFERENSI]:\nAnda WAJIB menggunakan daftar referensi dan memasukkannya ke dalam sitasi jika diperlukan dalam interpretasi:\n"""\n${settings.daftarReferensi}\n"""\n` : ''}

Prompt yang diberikan oleh pengguna adalah EKSEKUTOR DETAIL Anda. Laksanakan seluruh tugas komputasi dan format log dengan menjadikan pedoman, [DATA SEBELUMNYA], dan konteks penelitian di atas sebagai bahan bakunya. Jangan asal mengarang bila datanya secara riil sudah diberikan.
`;

    const config: any = {
        systemInstruction,
        temperature: 0.3, // Precision and consistency for statistical simulated outputs
    };

    if (isProModel) {
        config.thinkingConfig = { thinkingBudget: 16384 };
        config.maxOutputTokens = 65536;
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
