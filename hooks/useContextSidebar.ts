import { useState, useEffect } from 'react';
import { ChatSettings, PromptFile } from '../types';
import { extractTextFromFile } from '../services/fileParserService';
import { optimizeContextData, extractReferencesFromData, generateReferenceData, reviewCatatanRevisiAsDosen, analyzeRevisionData, extractThesisVariables, rewriteSinglePromptWithAI } from '../services/geminiService';
import { encodeAlinlabsData, decodeAlinlabsData, generateFileName, downloadFileAs } from '../lib/utils';

export function useContextSidebar(settings: ChatSettings, onUpdateSettings: (newSettings: ChatSettings) => void) {
  const [isOptimizingData, setIsOptimizingData] = useState(false);
  const [isGeneratingRefInfo, setIsGeneratingRefInfo] = useState(false);
  const [isOptimizingRef, setIsOptimizingRef] = useState(false);
  const [isOptimizingRev, setIsOptimizingRev] = useState(false);
  const [isAnalyzingRev, setIsAnalyzingRev] = useState(false);
  const [isAnalyzingRef, setIsAnalyzingRef] = useState(false);
  const [editingData, setEditingData] = useState(false);
  const [editingRef, setEditingRef] = useState(false);
  const [isDataExpanded, setIsDataExpanded] = useState(false);
  const [isRefExpanded, setIsRefExpanded] = useState(true);
  const [isRevExpanded, setIsRevExpanded] = useState(false);
  const [isSyncingPrompt, setIsSyncingPrompt] = useState(false);
  const [isExtractingVars, setIsExtractingVars] = useState(false);
  const [showVariables, setShowVariables] = useState(false);
  const [syncProgress, setSyncProgress] = useState<{current: number, total: number} | null>(null);
  const [expandedRefs, setExpandedRefs] = useState<string[]>([]);
  const [showRefForm, setShowRefForm] = useState(false);
  const [refFormInfo, setRefFormInfo] = useState([{
     link: '',
     abstrak: '',
     teori: '',
  }]);
  
  const [attachments, setAttachments] = useState<{name: string; mimeType: string; data?: string; isExtracted?: boolean; rawFile?: File}[]>(settings.dataSebAttachments || []);
  const [refAttachments, setRefAttachments] = useState<{name: string; mimeType: string; data?: string; isExtracted?: boolean; rawFile?: File}[]>(settings.dafRefAttachments || []);
  const [revAttachments, setRevAttachments] = useState<{name: string; mimeType: string; data?: string; isExtracted?: boolean; rawFile?: File}[]>(settings.catatanRevisiAttachments || []);

  useEffect(() => {
    setAttachments((prev) => {
        const unextracted = prev.filter(p => !p.isExtracted);
        return [...(settings.dataSebAttachments || []), ...unextracted];
    });
  }, [settings.dataSebAttachments]);

  useEffect(() => {
    setRefAttachments((prev) => {
        const unextracted = prev.filter(p => !p.isExtracted);
        return [...(settings.dafRefAttachments || []), ...unextracted];
    });
  }, [settings.dafRefAttachments]);

  useEffect(() => {
    setRevAttachments((prev) => {
        const unextracted = prev.filter(p => !p.isExtracted);
        return [...(settings.catatanRevisiAttachments || []), ...unextracted];
    });
  }, [settings.catatanRevisiAttachments]);

  const xVarsListOptions = settings.thesisXVariables && settings.thesisXVariables.length > 0 
    ? settings.thesisXVariables 
    : [settings.thesisX1, settings.thesisX2].filter(Boolean);
  
  const availableOptions = Array.from(new Set([
    ...xVarsListOptions,
    settings.thesisY,
    settings.thesisLokasi,
    'Teori Pendukung',
    'Referensi Lain'
  ].filter(Boolean)));

  const toggleRefExpand = (id: string) => {
      setExpandedRefs(prev => prev.includes(id) ? prev.filter(r => r !== id) : [...prev, id]);
  };

  const processFiles = async (files: File[], targetValue: typeof attachments, setter: React.Dispatch<React.SetStateAction<typeof attachments>>) => {
      const newAttachments: typeof attachments = [];
      for (const file of files) {
          newAttachments.push({ 
              name: file.name, 
              mimeType: file.type || 'application/octet-stream', 
              rawFile: file, 
              isExtracted: false 
          });
      }
      setter((prev: any) => [...prev, ...newAttachments]);
  };

  const processAttachmentsList = async (list: typeof attachments) => {
      let processedList = [...list];
      let allText = '';
      let failureCount = 0;
      for (let i = 0; i < processedList.length; i++) {
          const att = processedList[i];
          if (!att.isExtracted && att.rawFile) {
              try {
                  const buffer = await att.rawFile.arrayBuffer();
                  const extracted = await extractTextFromFile(buffer, att.mimeType, att.name);
                  if (extracted && extracted.trim()) {
                      att.data = extracted;
                      att.isExtracted = true;
                      delete att.rawFile;
                      allText += `\n\n--- Isi Lampiran: ${att.name} ---\n\n` + extracted;
                  } else {
                      failureCount++;
                      console.warn("Extracted text is empty for", att.name);
                  }
              } catch (err) {
                  console.error("Error extracting file", att.name, err);
                  failureCount++;
              }
          }
      }
      if (failureCount > 0) {
          alert(`Gagal mengekstrak teks dari ${failureCount} file. Pastikan format didukung (PDF, Word, Excel, Txt).`);
      }
      return { newList: processedList, newText: allText };
  };

  const handlePasteData = async (target: 'dataSeb' | 'dafRef' | 'rev') => {
    try {
        const text = await navigator.clipboard.readText();
        if (target === 'dataSeb') {
            onUpdateSettings({ ...settings, dataSebelumnya: (settings.dataSebelumnya ? settings.dataSebelumnya + '\n' : '') + text });
        } else if (target === 'dafRef') {
            onUpdateSettings({ ...settings, daftarReferensi: (settings.daftarReferensi ? settings.daftarReferensi + '\n' : '') + text });
        } else {
            onUpdateSettings({ ...settings, catatanRevisi: (settings.catatanRevisi ? settings.catatanRevisi + '\n' : '') + text });
        }
    } catch (e) {
        alert("Gagal mengakses clipboard. Beri izin atau gunakan Ctrl+V/Paste secara manual.");
    }
  };

  const handleOptimizeData = async () => {
    setIsOptimizingData(true);
    try {
        const dataSebResult = await processAttachmentsList(attachments);
        setAttachments(dataSebResult.newList);

        let finalDataSeb = settings.dataSebelumnya || '';
        if (dataSebResult.newText) {
            finalDataSeb = finalDataSeb + (finalDataSeb ? '\n\n' : '') + dataSebResult.newText;
        }

        if (finalDataSeb.trim()) {
            const optimized = await optimizeContextData(finalDataSeb, "Data Sebelumnya");
            if (optimized) {
                finalDataSeb = optimized;
            }
        }
        
        onUpdateSettings({ 
            ...settings, 
            dataSebelumnya: finalDataSeb, 
            dataSebAttachments: dataSebResult.newList.filter(a => a.isExtracted) as any 
        });

    } catch (e) {
      console.error("Error optimize:", e);
      alert("Gagal meringkas data.");
    } finally {
      setIsOptimizingData(false);
    }
  };

  const handleExtractDataOnly = async () => {
      setIsOptimizingData(true);
      try {
          const dataSebResult = await processAttachmentsList(attachments);
          setAttachments(dataSebResult.newList);
          let finalDataSeb = settings.dataSebelumnya || '';
          if (dataSebResult.newText) {
              finalDataSeb = finalDataSeb + (finalDataSeb ? '\n\n' : '') + dataSebResult.newText;
          }
          
          let newDaftarReferensi = settings.daftarReferensi || '';
          if (dataSebResult.newText && dataSebResult.newText.trim().length > 50) {
              try {
                  const refs = await extractReferencesFromData(dataSebResult.newText);
                  if (refs && refs.trim()) {
                      newDaftarReferensi = newDaftarReferensi + (newDaftarReferensi ? '\n\n' : '') + refs;
                  }
              } catch (e) {
                  console.error("Gagal ekstrak otomatis referensi:", e);
              }
          }

          onUpdateSettings({ 
              ...settings, 
              dataSebelumnya: finalDataSeb,
              daftarReferensi: newDaftarReferensi,
              dataSebAttachments: dataSebResult.newList.filter(a => a.isExtracted) as any 
          });
      } catch (e) {
          console.error("Error extracting data:", e);
          alert("Gagal mengekstrak data dari lampiran.");
      } finally {
          setIsOptimizingData(false);
      }
  };

  const handleAnalyzeRefFromDataSeb = async () => {
      const currentDataSeb = settings.dataSebelumnya;
      if (!currentDataSeb || !currentDataSeb.trim()) return;
      setIsAnalyzingRef(true);
      try {
          const refs = await extractReferencesFromData(currentDataSeb);
          if (refs) {
              const updatedRef = (settings.daftarReferensi ? settings.daftarReferensi + '\n\n' : '') + refs;
              onUpdateSettings({ ...settings, daftarReferensi: updatedRef });
          } else {
              alert("Tidak ditemukan referensi pada data sebelumnya.");
          }
      } catch (e) {
          console.error(e);
          alert("Gagal menganalisa referensi dari data sebelumnya.");
      } finally {
          setIsAnalyzingRef(false);
      }
  };

  const handleOptimizeRef = async () => {
    setIsOptimizingRef(true);
    try {
        const dafRefResult = await processAttachmentsList(refAttachments);
        setRefAttachments(dafRefResult.newList);

        let finalDafRef = settings.daftarReferensi || '';
        if (dafRefResult.newText) {
            finalDafRef = finalDafRef + (finalDafRef ? '\n\n' : '') + dafRefResult.newText;
        }

        if (finalDafRef.trim()) {
            const optimized = await optimizeContextData(finalDafRef, "Daftar Referensi");
            if (optimized) {
                finalDafRef = optimized;
            }
        }
        
        onUpdateSettings({ 
            ...settings, 
            daftarReferensi: finalDafRef,
            dafRefAttachments: dafRefResult.newList.filter(a => a.isExtracted) as any
        });
    } catch (e) {
        console.error("Error optimize ref:", e);
        alert("Gagal meringkas daftar referensi.");
    } finally {
      setIsOptimizingRef(false);
    }
  };

  const handleExtractRefOnly = async () => {
      setIsOptimizingRef(true);
      try {
          const dafRefResult = await processAttachmentsList(refAttachments);
          setRefAttachments(dafRefResult.newList);
          let finalDafRef = settings.daftarReferensi || '';
          
          if (dafRefResult.newText && dafRefResult.newText.trim().length > 50) {
              try {
                  const extractedRef = await extractReferencesFromData(dafRefResult.newText);
                  if (extractedRef && extractedRef.trim()) {
                      finalDafRef = finalDafRef + (finalDafRef ? '\n\n' : '') + extractedRef;
                  } else {
                      finalDafRef = finalDafRef + (finalDafRef ? '\n\n' : '') + dafRefResult.newText;
                  }
              } catch (e) {
                  finalDafRef = finalDafRef + (finalDafRef ? '\n\n' : '') + dafRefResult.newText;
              }
          } else if (dafRefResult.newText) {
              finalDafRef = finalDafRef + (finalDafRef ? '\n\n' : '') + dafRefResult.newText;
          }

          onUpdateSettings({ 
              ...settings, 
              daftarReferensi: finalDafRef,
              dafRefAttachments: dafRefResult.newList.filter(a => a.isExtracted) as any
          });
      } catch (e) {
          console.error("Error extracting ref:", e);
          alert("Gagal mengekstrak referensi dari lampiran.");
      } finally {
          setIsOptimizingRef(false);
      }
  };

  const handleAnalyzeRevision = async () => {
    if (!settings.dataSebelumnya) {
      alert("Data Sebelumnya kosong. Harap isi Data Sebelumnya terlebih dahulu untuk dianalisa.");
      return;
    }
    setIsAnalyzingRev(true);
    try {
      const judul = settings.thesisTitle || 'Skripsi';
      const analysis = await analyzeRevisionData(settings.dataSebelumnya, judul);
      if (analysis) {
        onUpdateSettings({
          ...settings,
          catatanRevisi: analysis
        });
        setIsRevExpanded(true);
      } else {
        alert("Gagal menganalisa revisi dari data sebelumnya.");
      }
    } catch (e) {
      console.error(e);
      alert("Terjadi kesalahan saat menganalisa revisi.");
    } finally {
      setIsAnalyzingRev(false);
    }
  };

  const handleOptimizeRev = async () => {
    setIsOptimizingRev(true);
    try {
        const revResult = await processAttachmentsList(revAttachments);
        setRevAttachments(revResult.newList);

        let finalRev = settings.catatanRevisi || '';
        if (revResult.newText) {
            finalRev = finalRev + (finalRev ? '\n\n' : '') + revResult.newText;
        }

        if (finalRev.trim()) {
            const optimized = await reviewCatatanRevisiAsDosen(finalRev, settings.thesisMetode || 'kuantitatif', settings.customPrompts);
            if (optimized) {
                finalRev = optimized;
            }
        }
        
        onUpdateSettings({ 
            ...settings, 
            catatanRevisi: finalRev,
            catatanRevisiAttachments: revResult.newList.filter(a => a.isExtracted) as any
        });
    } catch (e) {
        console.error("Error optimize rev:", e);
        alert("Gagal meringkas catatan revisi.");
    } finally {
      setIsOptimizingRev(false);
    }
  };

  const handleExtractRevOnly = async () => {
      setIsOptimizingRev(true);
      try {
          const revResult = await processAttachmentsList(revAttachments);
          setRevAttachments(revResult.newList);
          let finalRev = settings.catatanRevisi || '';
          
          if (revResult.newText) {
              finalRev = finalRev + (finalRev ? '\n\n' : '') + revResult.newText;
          }

          onUpdateSettings({ 
              ...settings, 
              catatanRevisi: finalRev,
              catatanRevisiAttachments: revResult.newList.filter(a => a.isExtracted) as any
          });
      } catch (e) {
          console.error("Error extracting rev:", e);
          alert("Gagal mengekstrak catatan dari lampiran.");
      } finally {
          setIsOptimizingRev(false);
      }
  };

  const handleAddReference = async () => {
      setIsGeneratingRefInfo(true);
      
      let currentSettings = { ...settings };
      let remainingForms = [...refFormInfo];

      for (let i = 0; i < refFormInfo.length; i++) {
          const info = refFormInfo[i];
          if (!info.link && !info.abstrak && !info.teori.trim()) {
              remainingForms = remainingForms.slice(1);
              setRefFormInfo([...remainingForms]);
              continue;
          }

          const teoris = info.teori.trim() ? info.teori.trim() : 'Tidak ada';
          const generated = await generateReferenceData(info.link, info.abstrak, teoris, currentSettings.thesisTitle || 'Penelitian');

          const ringkasan = generated?.ringkasan || 'Ringkasan tidak tersedia.';
          const pustaka = generated?.daftarPustaka || 'Daftar Pustaka tidak tersedia.';
          const sitasi = generated?.sitasi || 'Sitasi tidak tersedia.';
          const judul = generated?.judulArtikel || 'Referensi Tanpa Judul';

          let refText = `\n\n--- Referensi ${judul} - ${teoris} ---\n`;
          refText += `Judul: ${judul}\n`;
          if (info.link) refText += `Link: ${info.link.replace(/^DOI:\s*/i, '')}\n`;
          refText += `Mendukung Teori: ${teoris}\n`;
          refText += `Sitasi: ${sitasi}\n`;
          refText += `Daftar Pustaka: ${pustaka}\n`;
          refText += `Ringkasan Korelasi:\n${ringkasan}\n`;
          if (info.abstrak) refText += `Abstrak Original:\n${info.abstrak}\n`;
          
          const newRef = {
              id: Math.random().toString(36).substr(2, 9),
              judul: judul,
              link: info.link.replace(/^DOI:\s*/i, ''),
              abstrak: info.abstrak,
              teori: info.teori.split(',').map((t: string) => t.trim()).filter(Boolean),
              ringkasan: ringkasan,
              daftarPustaka: pustaka,
              sitasi: sitasi
          };

          const newDafRef = (currentSettings.daftarReferensi || '') + refText;
          currentSettings = { 
              ...currentSettings, 
              daftarReferensi: newDafRef,
              referensiList: [...(currentSettings.referensiList || []), newRef]
          };
          
          onUpdateSettings(currentSettings);
          
          remainingForms = remainingForms.slice(1);
          setRefFormInfo([...remainingForms]);
      }

      setIsGeneratingRefInfo(false);
      setRefFormInfo([{ link: '', abstrak: '', teori: '' }]);
      setShowRefForm(false);
  };
  
  const handleExportContextData = async () => {
    const exportData = {
      format: 'context_referensi',
      googleDocsLink: settings.googleDocsLink || '',
      dataSebelumnya: settings.dataSebelumnya || '',
      daftarReferensi: settings.daftarReferensi || '',
      referensiList: settings.referensiList || [],
      thesisTitle: settings.thesisTitle || '',
      thesisJurusan: settings.thesisJurusan || '',
      thesisKonsentrasi: settings.thesisKonsentrasi || '',
      thesisXVariables: settings.thesisXVariables || [],
      thesisYVariables: settings.thesisYVariables || [],
      thesisX1: settings.thesisX1 || '',
      thesisX2: settings.thesisX2 || '',
      thesisY: settings.thesisY || '',
      thesisLokasi: settings.thesisLokasi || '',
      thesisBatasan: settings.thesisBatasan || '',
      thesisMetode: settings.thesisMetode || 'kuantitatif',
      catatanRevisi: settings.catatanRevisi || '',
      customPrompts: settings.customPrompts || undefined,
      lastSyncDataStr: settings.lastSyncDataStr || undefined
    };
    
    const encodedData = encodeAlinlabsData(exportData);
    const judulSingkat = (settings?.thesisTitle || settings?.pertanyaanPenelitian || 'Koleksi').substring(0, 30);
    const filename = generateFileName('Data', judulSingkat, 'alinlabs');
    
    await downloadFileAs(filename, encodedData);
  };

  const handleImportContextData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const fileContent = event.target?.result as string;
        const data = decodeAlinlabsData(fileContent);
        
        if (data && data.format === 'context_referensi') {
          onUpdateSettings({
            ...settings,
            googleDocsLink: data.googleDocsLink !== undefined ? data.googleDocsLink : settings.googleDocsLink,
            dataSebelumnya: data.dataSebelumnya !== undefined ? data.dataSebelumnya : settings.dataSebelumnya,
            daftarReferensi: data.daftarReferensi !== undefined ? data.daftarReferensi : settings.daftarReferensi,
            referensiList: data.referensiList !== undefined ? data.referensiList : settings.referensiList,
            thesisTitle: data.thesisTitle !== undefined ? data.thesisTitle : settings.thesisTitle,
            thesisJurusan: data.thesisJurusan !== undefined ? data.thesisJurusan : settings.thesisJurusan,
            thesisKonsentrasi: data.thesisKonsentrasi !== undefined ? data.thesisKonsentrasi : settings.thesisKonsentrasi,
            thesisXVariables: data.thesisXVariables !== undefined ? data.thesisXVariables : settings.thesisXVariables,
            thesisYVariables: data.thesisYVariables !== undefined ? data.thesisYVariables : settings.thesisYVariables,
            thesisX1: data.thesisX1 !== undefined ? data.thesisX1 : settings.thesisX1,
            thesisX2: data.thesisX2 !== undefined ? data.thesisX2 : settings.thesisX2,
            thesisY: data.thesisY !== undefined ? data.thesisY : settings.thesisY,
            thesisLokasi: data.thesisLokasi !== undefined ? data.thesisLokasi : settings.thesisLokasi,
            thesisBatasan: data.thesisBatasan !== undefined ? data.thesisBatasan : settings.thesisBatasan,
            thesisMetode: data.thesisMetode !== undefined ? data.thesisMetode : settings.thesisMetode,
            catatanRevisi: data.catatanRevisi !== undefined ? data.catatanRevisi : settings.catatanRevisi,
            customPrompts: data.customPrompts !== undefined ? data.customPrompts : settings.customPrompts,
            lastSyncDataStr: data.lastSyncDataStr !== undefined ? data.lastSyncDataStr : settings.lastSyncDataStr,
          });
          alert('Data referensi berhasil diimpor!');
        } else {
          alert('Format file tidak valid untuk data referensi.');
        }
      } catch (err) {
        console.error('Failed to parse file', err);
        alert('Gagal membaca file impor.');
      }
    };
    reader.readAsText(file);
    e.target.value = ''; 
  };

  const handleExtractVariables = async () => {
    if (!settings.thesisTitle) return;
    setIsExtractingVars(true);
    try {
      const vars = await extractThesisVariables(settings.thesisTitle, settings.thesisMetode);
      if (vars) {
        const newXvars = vars.x_vars && vars.x_vars.length > 0 ? vars.x_vars : (settings.thesisXVariables || [settings.thesisX1 || '', settings.thesisX2 || ''].filter(Boolean));
        onUpdateSettings({ 
            ...settings, 
            thesisJurusan: vars.jurusan || settings.thesisJurusan,
            thesisKonsentrasi: vars.konsentrasi || settings.thesisKonsentrasi,
            thesisXVariables: newXvars,
            thesisX1: newXvars[0] || settings.thesisX1, 
            thesisX2: newXvars[1] || settings.thesisX2, 
            thesisY: vars.y || settings.thesisY, 
            thesisLokasi: vars.lokasi || settings.thesisLokasi,
            thesisBatasan: vars.batasan || settings.thesisBatasan
        });
      }
    } catch (e) {
      console.error(e);
      alert("Gagal mengekstrak variabel dengan AI.");
    } finally {
      setIsExtractingVars(false);
    }
  };

  const handleSyncPrompt = async () => {
    setIsSyncingPrompt(true);
    try {
      const revResult = await processAttachmentsList(revAttachments);
      setRevAttachments(revResult.newList);
      let finalRev = settings.catatanRevisi || '';
      if (revResult.newText) {
          finalRev += '\n\n' + revResult.newText;
          onUpdateSettings({ ...settings, catatanRevisi: finalRev });
      }

      const mode = settings.thesisMetode || 'kuantitatif';
      const wizardData = {
        title: settings.thesisTitle || '',
        jurusan: settings.thesisJurusan || '',
        konsentrasi: settings.thesisKonsentrasi || '',
        x_vars: settings.thesisXVariables || [settings.thesisX1 || '', settings.thesisX2 || ''].filter(Boolean),
        x1: settings.thesisX1 || '',
        x2: settings.thesisX2 || '',
        y: settings.thesisY || '',
        lokasi: settings.thesisLokasi || '',
        batasan: settings.thesisBatasan || '',
        metode: mode,
        catatanRevisi: finalRev,
      };

      const wizardDataStr = JSON.stringify(wizardData);
      let isResuming = settings.lastSyncDataStr === wizardDataStr;
      
      if (!isResuming && Object.keys(settings.customPrompts || {}).length > 0) {
         if (window.confirm("Perhatian: Konteks form mungkin sedikit berbeda atau ini dari import. Apakah Anda ingin Meneruskan sinkronisasi yang belum selesai (OK) atau Mengulang dari awal (Cancel)?")) {
             isResuming = true;
         }
      }

      const modules = import.meta.glob('/public/prompt/**/*.md', { query: '?raw', import: 'default' });
      const rawPrompts: PromptFile[] = [];
      
      for (const path in modules) {
        const content = await modules[path]() as string;
        const parts = path.split('/');
        const filename = parts.pop() || path;
        
        let category: 'kualitatif' | 'kuantitatif' | 'panduan' | 'other' = 'other';
        if (parts.includes('pedoman')) category = 'panduan';
        else if (parts.includes('kuantitatif')) category = 'kuantitatif';
        else if (parts.includes('kualitatif')) category = 'kualitatif';
        
        rawPrompts.push({ name: filename, content, category, path });
      }

      if (settings.customPrompts) {
        for (const path in settings.customPrompts) {
          if (!modules[path]) {
             const parts = path.split('/');
             const filename = parts.pop() || path;
             rawPrompts.push({ name: filename, content: settings.customPrompts[path], category: mode as 'kuantitatif' | 'kualitatif' | 'panduan', path });
          }
        }
      }

      const methodPrompts = rawPrompts.filter(p => p.category === mode);
      const newCustomPrompts = isResuming ? { ...(settings.customPrompts || {}) } : {};
      
      let skipCount = 0;
      setSyncProgress({ current: 0, total: methodPrompts.length });

      for (let i = 0; i < methodPrompts.length; i++) {
        const p = methodPrompts[i];
        
        if (isResuming && newCustomPrompts[p.path]) {
          console.log(`Skipping prompt ${i + 1}/${methodPrompts.length}: ${p.name} (Already synced)`);
          skipCount++;
          setSyncProgress({ current: i + 1, total: methodPrompts.length });
          continue;
        }

        console.log(`Syncing prompt ${i + 1}/${methodPrompts.length}: ${p.name}`);
        
        try {
          const rewritten = await rewriteSinglePromptWithAI(p, wizardData);
          newCustomPrompts[rewritten.path] = rewritten.content;
          
          onUpdateSettings({
             ...settings,
             isCustomPromptActive: true,
             lastSyncDataStr: wizardDataStr,
             customPrompts: newCustomPrompts
          });
          console.log(`✅ Berhasil sinkronisasi: ${p.name}`);
        } catch (err) {
          console.error(`❌ Gagal sinkronisasi prompt: ${p.name}`, err);
          throw err;
        }
        
        setSyncProgress({ current: i + 1, total: methodPrompts.length });
      }
      
      console.log('🎉 Selesai sinkronisasi seluruh prompt!');
      setTimeout(() => setSyncProgress(null), 2000);
      
      if (skipCount === methodPrompts.length && skipCount > 0) {
          alert('Seluruh prompt sudah sinkron dengan data konteks. Tidak ada sinkronisasi baru yang diperlukan karena proses sebelumnya sudah selesai.');
      } else if (skipCount > 0) {
          alert(`Berhasil sinkronisasi! (Melanjutkan dari sebelumnya: ${skipCount} prompt dilewati karena sudah sinkron)`);
      } else {
          alert('Berhasil mensinkronisasi seluruh prompt ke Data Referensi Context Form.');
      }
    } catch (e: any) {
      console.error(e);
      let errMsg = "Terjadi kesalahan yang tidak diketahui saat melakukan sinkronisasi.";
      if (e?.message) {
        if (e.message.toLowerCase().includes('429') || e.message.toLowerCase().includes('quota')) {
           errMsg = "Kuota Gemini Flash telah habis. Mohon tunggu beberapa saat dan coba kembali. Hasil sebelumnya akan dilanjutkan saat anda klik Sync kembali.";
        } else {
           errMsg = e.message;
        }
      }
      alert(`Gagal mensinkronisasi prompt: ${errMsg}`);
      setSyncProgress(null);
    } finally {
      setIsSyncingPrompt(false);
    }
  };

  return {
    isOptimizingData,
    isGeneratingRefInfo,
    isOptimizingRef,
    isOptimizingRev,
    isAnalyzingRev,
    isAnalyzingRef,
    editingData,
    setEditingData,
    editingRef,
    setEditingRef,
    isDataExpanded,
    setIsDataExpanded,
    isRefExpanded,
    setIsRefExpanded,
    isRevExpanded,
    setIsRevExpanded,
    isSyncingPrompt,
    isExtractingVars,
    showVariables,
    setShowVariables,
    syncProgress,
    expandedRefs,
    toggleRefExpand,
    showRefForm,
    setShowRefForm,
    refFormInfo,
    setRefFormInfo,
    attachments,
    setAttachments,
    refAttachments,
    setRefAttachments,
    revAttachments,
    setRevAttachments,
    processFiles,
    handlePasteData,
    handleOptimizeData,
    handleExtractDataOnly,
    handleAnalyzeRefFromDataSeb,
    handleOptimizeRef,
    handleExtractRefOnly,
    handleAnalyzeRevision,
    handleOptimizeRev,
    handleExtractRevOnly,
    handleAddReference,
    handleExportContextData,
    handleImportContextData,
    handleExtractVariables,
    handleSyncPrompt,
    xVarsListOptions,
    availableOptions
  };
}
