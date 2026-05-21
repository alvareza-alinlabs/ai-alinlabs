import React, { useState } from 'react';
import { Upload, FileText, Database, BookOpen, Edit2, Download } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { ChatSettings } from '../../types';
import { SkripsiDetail } from '../../components/detail/SkripsiDetail';
import { decodeAlinlabsData } from '../../lib/utils';

export default function SkripsiView() {
  const [data, setData] = useState<ChatSettings | null>(null);

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const fileContent = event.target?.result as string;
        const data = (file.name.endsWith('.alinlabs') || file.name.endsWith('.json')) 
          ? decodeAlinlabsData(fileContent)
          : JSON.parse(fileContent);

        if (data && data.type === 'session' && data.session) {
          // If the user imported a full session, try to extract the 'document' messages first
          const docMessages = data.session.messages?.filter((m: any) => m.role === 'model' && (m.format === 'document' || m.format === 'statistik') && !m.isError && m.text?.trim()) || [];
          if (docMessages.length > 0) {
            // Combine all document messages like ChatPage does, and set it as format: 'document'
            const textContent = docMessages.map((m: any) => m.text.replace(/<reasoning>[\s\S]*?<\/reasoning>/, '').trim()).join('\n\n');
            setData({ format: 'document', content: textContent, _sessionTitle: data.session.title } as any);
          } else if (data.session.settings) {
            setData({ ...data.session.settings, _sessionTitle: data.session.title });
          } else {
            setData(data);
          }
        } else if (data && data.settings) {
          setData(data.settings);
        } else {
          setData(data);
        }
      } catch (err) {
        console.error("Failed to parse file", err);
        alert("File tidak valid atau format salah.");
      }
    };
    reader.readAsText(file);
  };

  const theme = 'light';

  if (!data) {
    return (
      <div className="min-h-screen bg-[#F9FBFF] flex flex-col items-center justify-center p-6 text-slate-800">
        <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-sm border border-slate-200 text-center space-y-6">
          <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto">
            <Upload size={32} />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold">Import Data Skripsi</h2>
            <p className="text-sm text-slate-500">
              Silahkan unggah file .alinlabs / JSON hasil export Anda dari sidebar "Data dan Referensi", atau dokumen hasil export.
            </p>
          </div>
          <input
            type="file"
            accept=".alinlabs,.json"
            id="file-upload"
            className="hidden"
            onChange={handleImport}
          />
          <button
            onClick={() => document.getElementById('file-upload')?.click()}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-medium transition-colors"
          >
            Pilih File
          </button>
        </div>
      </div>
    );
  }

  const generateMarkdown = (data: any) => {
    // If it's a direct document export, return its content
    if (data.format === 'document' && data.content) {
      return data.content;
    }

    let md = '';
    md += `# ${data.thesisTitle || data._sessionTitle || 'Skripsi / Riset Tanpa Judul'}\n\n`;
    md += `### Metadata Penelitian\n\n`;
    md += `**Judul:** ${data.thesisTitle || 'Skripsi / Riset Tanpa Judul'}\n`;
    md += `**Metode:** ${data.thesisMetode || 'kuantitatif'}\n`;
    md += `**Jurusan:** ${data.thesisJurusan || '-'}\n`;
    md += `**Bidang Konsentrasi:** ${data.thesisKonsentrasi || '-'}\n`;
    
    const xVars = ((data.thesisXVariables && data.thesisXVariables.length > 0) ? data.thesisXVariables : [data.thesisX1, data.thesisX2]).filter(Boolean);
    if (xVars.length > 0) {
      md += `**Variabel Bebas (X):** ${xVars.join(', ')}\n`;
    }
    const yVars = ((data.thesisYVariables && data.thesisYVariables.length > 0) ? data.thesisYVariables : [data.thesisY]).filter(Boolean);
    if (yVars.length > 0) {
      md += `**Variabel Terikat (Y):** ${yVars.join(', ')}\n`;
    }

    md += `**Objek / Lokasi Penelitian:** ${data.thesisLokasi || '-'}\n`;
    md += `**Batasan Penelitian:** ${data.thesisBatasan || '-'}\n\n`;

    if (data.dataSebelumnya) {
      md += `---\n\n## Data Sebelumnya & Konteks Tambahan\n\n${data.dataSebelumnya}\n\n`;
    }

    if (data.referensiList && data.referensiList.length > 0) {
      md += `---\n\n## Daftar Referensi\n\n`;
      data.referensiList.forEach((ref: any, idx: number) => {
        md += `### ${idx + 1}. ${ref.judul || 'Referensi Tanpa Judul'}\n`;
        if (ref.link) md += `- **Link:** ${ref.link}\n`;
        if (ref.teori && ref.teori.length > 0) md += `- **Mendukung:** ${ref.teori.join(', ')}\n`;
        if (ref.sitasi) md += `- **Sitasi:** ${ref.sitasi}\n`;
        if (ref.daftarPustaka) md += `- **Daftar Pustaka:** ${ref.daftarPustaka}\n`;
        if (ref.ringkasan) md += `\n**Ringkasan & Korelasi:**\n${ref.ringkasan}\n`;
        if (ref.abstrak) md += `\n**Abstrak Original:**\n${ref.abstrak}\n`;
        md += `\n`;
      });
    }

    if (data.catatanRevisi) {
      md += `---\n\n## Catatan Revisi / Instruksi\n\n${data.catatanRevisi}\n\n`;
    }

    return md;
  };

  return (
    <div className="h-screen bg-[#F9FBFF] text-slate-800 flex flex-col w-full">
      <div className="flex-1 overflow-hidden relative">
        <SkripsiDetail 
          documents={[generateMarkdown(data)]}
          onClose={() => setData(null)}
          theme="light"
          hideHeader={false}
          isEmbedded={true}
        />
      </div>
    </div>
  );
}
