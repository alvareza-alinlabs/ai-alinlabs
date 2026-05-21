import React, { useState, useEffect, useRef } from 'react';
import { X, FileText, Copy, Check, Edit3, Save, Table, ClipboardCheck, Clipboard, Download, Image as ImageIcon, Printer, Sparkles, ZoomIn, ZoomOut, ArrowLeft, MoreVertical, BarChart as BarChartIcon, LineChart as LineChartIcon } from 'lucide-react';
import { toPng } from 'html-to-image';
import { Prompter } from './Prompter';
import { HeaderDetail } from './HeaderDetail';
import { TableVisualizer, cleanCellText } from './TableVisualizer';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import rehypeKatex from 'rehype-katex';
import { generateFileName, encodeAlinlabsData, downloadFileAs } from '../../lib/utils';
import rehypeRaw from 'rehype-raw';
import { MathRendererWrapper } from './MathRendererWrapper';


interface SkripsiDetailProps {
  documents: string[];
  onClose: () => void;
  theme: 'dark' | 'light';
  googleDocsLink?: string;
  onUpdateContent?: (newContent: string) => void;
  hideHeader?: boolean;
  isEmbedded?: boolean;
}

const replaceMathText = (t: string): string => {
   let replaced = t;
   const GREEK_MAPPING: Record<string, string> = {
      '\\\\alpha': 'α', '\\\\beta': 'β', '\\\\gamma': 'γ', '\\\\Gamma': 'Γ',
      '\\\\delta': 'δ', '\\\\Delta': 'Δ', '\\\\epsilon': 'ε', '\\\\varepsilon': 'ε',
      '\\\\zeta': 'ζ', '\\\\eta': 'η', '\\\\theta': 'θ', '\\\\Theta': 'Θ',
      '\\\\iota': 'ι', '\\\\kappa': 'κ', '\\\\lambda': 'λ', '\\\\Lambda': 'Λ',
      '\\\\mu': 'μ', '\\\\nu': 'ν', '\\\\xi': 'ξ', '\\\\Xi': 'Ξ',
      '\\\\pi': 'π', '\\\\Pi': 'Π', '\\\\rho': 'ρ', '\\\\sigma': 'σ',
      '\\\\Sigma': 'Σ', '\\\\tau': 'τ', '\\\\upsilon': 'υ', '\\\\Upsilon': 'Υ',
      '\\\\phi': 'φ', '\\\\Phi': 'Φ', '\\\\chi': 'χ', '\\\\psi': 'ψ',
      '\\\\Psi': 'Ψ', '\\\\omega': 'ω', '\\\\Omega': 'Ω',
      '\\\\le': '≤', '\\\\ge': '≥', '\\\\neq': '≠', '\\\\approx': '≈',
      '\\\\times': '×', '\\\\div': '÷', '\\\\pm': '±', '\\\\mp': '∓',
      '\\\\infty': '∞', '\\\\forall': '∀', '\\\\exists': '∃', '\\\\in': '∈',
      '\\\\notin': '∉', '\\\\subset': '⊂', '\\\\supset': '⊃', '\\\\cup': '∪',
      '\\\\cap': '∩', '\\\\rightarrow': '→', '\\\\leftarrow': '←',
      '\\\\Rightarrow': '⇒', '\\\\Leftarrow': '⇐', '\\\\Leftrightarrow': '⇔',
      '\\\\equiv': '≡', '\\\\sim': '~'
   };
   for (const [key, value] of Object.entries(GREEK_MAPPING)) {
       const regex = new RegExp(key + '(?![a-zA-Z])', 'g');
       replaced = replaced.replace(regex, value);
   }
   replaced = replaced.replace(/\b[Rr]\^2\b/g, 'r²');
   return replaced;
};

// Helper to convert math latex symbols to unicode
const replaceMathSymbols = (text: string): string => {
   const parts = text.split(/(\$\$[\s\S]*?\$\$|\$[^\$]+\$)/g);
   return parts.map(part => {
      if (part.startsWith('$')) return part; // leave math blocks untouched
      return replaceMathText(part);
   }).join('');
};

const fixMarkdownTables = (text: string): string => {
   const lines = text.split('\n');
   let headerCols = 0;
   let insideTable = false;

   for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        const isSeparator = line.startsWith('|') && line.endsWith('|') && /^\|[-:\s|]+\|$/.test(line);

        if (isSeparator) {
             const prevLine = i > 0 ? lines[i-1].trim() : '';
             if (!prevLine.startsWith('|')) {
                  const cols = line.split('|').length - 2;
                  const dummyHeader = '|' + Array(Math.max(1, cols)).fill('  ').join('|') + '|';
                  lines.splice(i, 0, dummyHeader);
                  i++; // skip the newly inserted dummy header row
             }
             headerCols = lines[i].split('|').length - 2;
             insideTable = true;
        } else if (insideTable && line.startsWith('|')) {
             const normalizedLine = line.endsWith('|') ? line : line + ' |';
             const currentCols = normalizedLine.split('|').length - 2;
             const diff = headerCols - currentCols;
             if (diff > 0) {
                  const missingCols = Array(diff).fill('   ').join('|');
                  lines[i] = normalizedLine.replace(/^\|/, `|${missingCols}|`);
             } else {
                  lines[i] = normalizedLine;
             }
        } else if (line !== '') {
             insideTable = false;
        }
   }
   return lines.join('\n');
};

// Helper to remove markdown symbols for clean text copy
const stripMarkdown = (markdown: string): string => {
  let text = replaceMathSymbols(markdown);

  // 1. PRE-CLEANING: Karakter Spesial & Tanda Baca
  text = text.replace(/[—–]/g, ' - ');
  
  // Menghapus sitasi [1], [2], [source]
  text = text.replace(/\[\d+\]/g, '').replace(/\[source\]/gi, '');

  // 2. Handle Line Breaks
  text = text.replace(/<br\s*\/?>/gi, '\n');

  // 3. Handle Tables
  text = text.replace(/^\|[-:| ]+\|$/gm, '');
  text = text.replace(/^\|(.*)\|$/gm, (match, content) => {
    return content.split('|').map((c: string) => c.trim()).join('\t');
  });
  text = text.replace(/^\s*[\r\n]/gm, '');

  return text
    .replace(/^#+\s+/gm, '')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/<i>(.*?)<\/i>/g, '$1') // Remove <i> tags but keep content
    .replace(/^>\s+/gm, '')
    .replace(/```[\s\S]*?```/g, (match) => match.replace(/```/g, ''))
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[([^\]]*)\]\([^\)]+\)/g, '') // Remove images
    .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1') // Links to text
    .replace(/^[\*\-\+]\s+/gm, '• ')
    .replace(/^\s*[-*_]{3,}\s*$/gm, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/([.,;!?])(?=[a-zA-Z])/g, '$1 ')
    .trim();
};


const formatMathElements = (clone: HTMLElement) => {
    clone.querySelectorAll('.math, .katex').forEach(mathEl => {
        const annotation = mathEl.querySelector('annotation[encoding="application/x-tex"]');
        if (annotation) {
            let tex = annotation.textContent || '';
            let htmlTex = tex;
            
            htmlTex = htmlTex.replace(/_\{([^}]+)\}/g, '<sub>$1</sub>');
            htmlTex = htmlTex.replace(/_([a-zA-Z0-9])/g, '<sub>$1</sub>');
            htmlTex = htmlTex.replace(/\^\{([^}]+)\}/g, '<sup>$1</sup>');
            htmlTex = htmlTex.replace(/\^([a-zA-Z0-9])/g, '<sup>$1</sup>');
            htmlTex = htmlTex.replace(/\\(text|mathrm)\{([^}]+)\}/g, '$2');
            
            const GREEK_MAPPING: Record<string, string> = {
              '\\\\alpha': 'α', '\\\\beta': 'β', '\\\\gamma': 'γ', '\\\\Gamma': 'Γ',
              '\\\\delta': 'δ', '\\\\Delta': 'Δ', '\\\\epsilon': 'ε', '\\\\varepsilon': 'ε',
              '\\\\zeta': 'ζ', '\\\\eta': 'η', '\\\\theta': 'θ', '\\\\Theta': 'Θ',
              '\\\\iota': 'ι', '\\\\kappa': 'κ', '\\\\lambda': 'λ', '\\\\Lambda': 'Λ',
              '\\\\mu': 'μ', '\\\\nu': 'ν', '\\\\xi': 'ξ', '\\\\Xi': 'Ξ',
              '\\\\pi': 'π', '\\\\Pi': 'Π', '\\\\rho': 'ρ', '\\\\sigma': 'σ',
              '\\\\Sigma': 'Σ', '\\\\tau': 'τ', '\\\\upsilon': 'υ', '\\\\Upsilon': 'Υ',
              '\\\\phi': 'φ', '\\\\Phi': 'Φ', '\\\\chi': 'χ', '\\\\psi': 'ψ',
              '\\\\Psi': 'Ψ', '\\\\omega': 'ω', '\\\\Omega': 'Ω',
              '\\\\le': '≤', '\\\\ge': '≥', '\\\\neq': '≠', '\\\\approx': '≈',
              '\\\\times': '×', '\\\\div': '÷', '\\\\pm': '±', '\\\\mp': '∓',
              '\\\\infty': '∞', '\\\\forall': '∀', '\\\\exists': '∃', '\\\\in': '∈',
              '\\\\notin': '∉', '\\\\subset': '⊂', '\\\\supset': '⊃', '\\\\cup': '∪',
              '\\\\cap': '∩', '\\\\rightarrow': '→', '\\\\leftarrow': '←',
              '\\\\Rightarrow': '⇒', '\\\\Leftarrow': '⇐', '\\\\Leftrightarrow': '⇔',
              '\\\\equiv': '≡', '\\\\sim': '~'
            };
            for (const [key, value] of Object.entries(GREEK_MAPPING)) {
               const regex = new RegExp(key + '(?![a-zA-Z])', 'g');
               htmlTex = htmlTex.replace(regex, value);
            }
            htmlTex = htmlTex.replace(/\\/g, ''); 
            
            const span = document.createElement('span');
            span.innerHTML = `<i style="font-family: 'Times New Roman', Times, serif;">${htmlTex}</i>`;
            mathEl.replaceWith(span);
        }
    });
};

export const SkripsiDetail: React.FC<SkripsiDetailProps> = ({ documents, onClose, theme, googleDocsLink, onUpdateContent, hideHeader, isEmbedded }) => {
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showAIEditor, setShowAIEditor] = useState(false);
  const [showGoogleDocs, setShowGoogleDocs] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [editableContent, setEditableContent] = useState("");
  const [showTOCModal, setShowTOCModal] = useState(false);
  const [showPustakaModal, setShowPustakaModal] = useState(false);
  
  // Combine documents on mount
  useEffect(() => {
    let combinedMain = "";
    let combinedPustaka = "";

    documents.forEach((doc) => {
        const regex = /(?:\n|^)(?:## |# |\*\*)?DAFTAR PUSTAKA(?:\*\*|:)?\s*(?:\n|$)/i;
        const parts = doc.split(regex);
        
        combinedMain += parts[0] + "\n\n";
        
        if (parts.length > 1) {
            combinedPustaka += parts.slice(1).join("\n") + "\n\n";
        }
    });
    
    // Cleanup spacing and add DAFTAR PUSTAKA
    combinedMain = combinedMain.replace(/\n{3,}/g, '\n\n');
    combinedPustaka = combinedPustaka.replace(/\n{3,}/g, '\n\n');

    const finalContent = combinedMain.trim() + (combinedPustaka.trim() ? "\n\n## DAFTAR PUSTAKA\n\n" + combinedPustaka.trim() : "");
    setEditableContent(finalContent);
  }, [documents]);
  
  const mainArticleRef = React.useRef<HTMLElement>(null);
  const pustakaArticleRef = React.useRef<HTMLElement>(null);
  const [copiedMain, setCopiedMain] = useState(false);
  const [copiedPustaka, setCopiedPustaka] = useState(false);

  // Validate Google Docs URL
  const isValidGoogleDocsUrl = (url?: string) => {
    if (!url) return false;
    try {
      const parsedUrl = new URL(url);
      return parsedUrl.hostname.includes('docs.google.com') && parsedUrl.pathname.includes('/document/d/');
    } catch (e) {
      return false;
    }
  };

  const hasValidGoogleDocsLink = isValidGoogleDocsUrl(googleDocsLink);

  const { mainContent, daftarPustakaContent } = React.useMemo(() => {
    const regex = /(?:\n|^)(?:## |# |\*\*)?DAFTAR PUSTAKA(?:\*\*|:)?\s*(?:\n|$)/i;
    const parts = editableContent.split(regex);
    if (parts.length > 1) {
      const main = parts[0];
      const pustaka = parts.slice(1).join("\n\nDAFTAR PUSTAKA\n\n");
      return { mainContent: main, daftarPustakaContent: "## DAFTAR PUSTAKA\n\n" + pustaka };
    }
    return { mainContent: editableContent, daftarPustakaContent: null };
  }, [editableContent]);

  const generateTOC = React.useMemo(() => {
    const lines = editableContent.split('\n');
    const rawToc: { type: string, text: string }[] = [];
    let processingPustaka = false;
    let inCodeBlock = false;

    for (let line of lines) {
       let trimmed = line.trim();
       
       if (trimmed.startsWith('```')) {
           inCodeBlock = !inCodeBlock;
           continue;
       }
       if (inCodeBlock) continue;

       if (trimmed.match(/^(?:## |# |\*\*)?DAFTAR PUSTAKA(?:\*\*|:)?\s*$/i)) {
          processingPustaka = true;
          rawToc.push({ type: 'h1', text: 'DAFTAR PUSTAKA' });
          continue; 
       }
       if (processingPustaka) continue; 

       let isBoldLine = trimmed.startsWith('**') && trimmed.endsWith('**') && trimmed.length > 4;
       let cleanText = trimmed.replace(/\*\*/g, '').replace(/^#+\s*/, '').trim();

       // Exclude likely non-headers
       if (cleanText.length > 80 || cleanText.endsWith(':') || cleanText.endsWith('?') || cleanText.endsWith('.')) {
          // If it matches exactly A., B. we might want to capture it, but handled below
       }
       
       let type = '';

       if (trimmed.startsWith('# ')) {
          type = 'h1';
       } else if (trimmed.startsWith('## ')) {
          type = 'h2';
       } else if (trimmed.startsWith('### ')) {
          type = 'h3';
       } else if (trimmed.startsWith('#### ')) {
          type = 'h4';
       } else if (isBoldLine && cleanText.length <= 80 && !cleanText.endsWith(':') && !cleanText.endsWith('?')) {
          if (/^(BAB|CHAPTER|BAGIAN) /i.test(cleanText)) {
             type = 'h1';
          } else if (/^(Latar Belakang|Rumusan|Tujuan|Manfaat|Batasan|Sistematika|Kajian|Tinjauan|Penelitian Terdahulu|Kerangka|Hipotesis|H[1-9]|Jenis|Sumber|Populasi|Sampel|Metode|Teknik|Operasional|Definisi|Hasil|Deskripsi|Analisis|Uji|Regresi|Pembahasan|Kesimpulan|Saran|Lampiran)/i.test(cleanText)) {
             type = 'h2';
          } else if (/^(Pengertian|Faktor|Dampak|Indikator|Hubungan|Pengaruh|Uji Normalitas|Uji Multiko|Uji Hetero|Koefisien|Uji T|Uji F|Statistik)/i.test(cleanText)){
             type = 'h3';
          } else {
             // Fallback for other bold items that might just be sub-sections
             type = 'h3';
          }
       } else if ((trimmed.match(/^[A-Z]\.\s+/) || trimmed.match(/^[a-z]\.\s+/)) && cleanText.length < 80) {
          type = 'point';
       }

       if (type) {
          rawToc.push({ type, text: cleanText });
       }
    }

    const toRoman = (num: number) => {
        const roman = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
        return roman[num] || num.toString();
    }

    let h1 = 0, h2 = 0, h3 = 0, h4 = 0;
    const finalToc: { type: string, text: string }[] = [];

    for (const item of rawToc) {
        let text = item.text;
        
        // Clean out existing numbering
        text = text.replace(/^(BAB\s+[IVX\d]+|BAB)\s*(?:[-:]\s*)?/i, '').trim();
        text = text.replace(/^\d+(?:\.\d+)+\s+/, '').trim(); 
        text = text.replace(/^\d+\.\s+/, '').trim(); 
        text = text.replace(/^[A-Za-z]\.\s+/, '').trim(); 

        if (text.toUpperCase() === 'DAFTAR PUSTAKA') {
            finalToc.push({ type: 'h1', text: 'DAFTAR PUSTAKA' });
            continue;
        }

        if (item.type === 'h1' || /^(PENDAHULUAN|TINJAUAN PUSTAKA|METODOLOGI|HASIL|KESIMPULAN)/i.test(text)) {
            if (item.type !== 'h1') item.type = 'h1'; // Force it
            h1++; h2 = 0; h3 = 0; h4 = 0;
            text = `BAB ${toRoman(h1)} ${text}`;
        } else if (item.type === 'h2') {
            if (h1 === 0) h1 = 1; 
            h2++; h3 = 0; h4 = 0;
            text = `${h1}.${h2} ${text}`;
        } else if (item.type === 'h3') {
            if (h1 === 0) h1 = 1;
            if (h2 === 0) h2 = 1;
            h3++; h4 = 0;
            text = `${h1}.${h2}.${h3} ${text}`;
        } else if (item.type === 'h4') {
            if (h1 === 0) h1 = 1;
            if (h2 === 0) h2 = 1;
            if (h3 === 0) h3 = 1;
            h4++;
            text = `${h1}.${h2}.${h3}.${h4} ${text}`;
        } else if (item.type === 'point') {
            // just text
        }

        finalToc.push({ type: item.type, text });
    }

    return finalToc;
  }, [editableContent]);

  

  const handleCopyRichText = async (ref: React.RefObject<HTMLElement | null>, setCopiedStatus: React.Dispatch<React.SetStateAction<boolean>>, isPustaka: boolean) => {
    if (!ref.current) return;
    try {
        const clone = ref.current.cloneNode(true) as HTMLElement;
        
        // Remove UI elements that shouldn't be copied
        clone.querySelectorAll('.print\\:hidden, .no-export, button, [class*="print:hidden"]').forEach(el => el.remove());
        
        if (isPustaka) {
            const headings = clone.querySelectorAll('h1, h2, h3, h4, h5, h6');
            headings.forEach((h: Element) => {
                if (h.textContent?.toUpperCase().includes('DAFTAR PUSTAKA')) {
                    h.remove();
                }
            });
        }

        // Apply table fixes and formulas fixes
        const tables = clone.querySelectorAll('table');
        tables.forEach(table => {
            table.setAttribute('border', '1');
            table.style.borderCollapse = 'collapse';
            table.style.width = '100%';
            table.style.border = '1px solid #000000';
            table.style.fontStyle = 'normal';
            table.style.backgroundColor = 'transparent';
            
            table.querySelectorAll('th').forEach(th => {
                th.style.border = '1px solid #000000';
                th.style.padding = '6px';
                th.style.fontWeight = 'bold';
                th.style.textAlign = 'left';
                th.style.backgroundColor = 'transparent';
                th.style.fontStyle = 'normal';
                th.style.color = '#000000';
            });
            
            table.querySelectorAll('td').forEach(td => {
                td.style.border = '1px solid #000000';
                td.style.padding = '6px';
                td.style.verticalAlign = 'top';
                td.style.fontStyle = 'normal';
                td.style.backgroundColor = 'transparent';
                td.style.color = '#000000';
            });
        });
        
        formatMathElements(clone);

        clone.style.fontFamily = 'Arial, sans-serif';
        clone.style.color = '#000000';
        clone.style.backgroundColor = '#ffffff';
        clone.style.fontStyle = 'normal';
        
        clone.querySelectorAll('*').forEach((el) => {
             const htmlEl = el as HTMLElement;
             htmlEl.style.fontFamily = 'Arial, sans-serif';
             htmlEl.style.color = '#000000';
             
             if (htmlEl.tagName.match(/^H[1-6]$/)) {
                 htmlEl.style.fontStyle = 'normal';
             }
             
             if (htmlEl.className && typeof htmlEl.className === 'string' && htmlEl.className.includes('text-transparent')) {
                 htmlEl.style.background = 'none';
                 htmlEl.style.webkitTextFillColor = '#000000';
             }
        });

        const html = clone.outerHTML;
        const text = clone.innerText;

        const htmlBlob = new Blob([html], { type: 'text/html' });
        const textBlob = new Blob([text], { type: 'text/plain' });

        await navigator.clipboard.write([
            new ClipboardItem({
                'text/html': htmlBlob,
                'text/plain': textBlob
            })
        ]);
        
        setCopiedStatus(true);
        setTimeout(() => setCopiedStatus(false), 2000);
    } catch (err) {
        console.error('Failed to copy text: ', err);
    }
  };

  const rawTitleLine = editableContent.split('\n').find(line => line.trim().length > 0) || '';
  const title = rawTitleLine.replace(/<[^>]*>?/gm, '').replace(/^#+\s+/, '').replace(/\*\*/g, '').trim() || 'Dokumen Tanpa Judul';
  
  const handleExportJson = async () => {
    const exportData = {
      format: 'document',
      content: editableContent
    };
    
    // Encode data
    const encodedData = encodeAlinlabsData(exportData);
    const filename = generateFileName('Dokumen', title, 'alinlabs');
    
    await downloadFileAs(filename, encodedData);
  };
  
  const handleCopy = async () => {
    const article = document.querySelector('#preview-article-content');
    if (article) {
        // Clone the article node
        const clone = article.cloneNode(true) as HTMLElement;
        
        // Remove UI elements that shouldn't be copied
        clone.querySelectorAll('.print\\:hidden, .no-export, button, [class*="print:hidden"]').forEach(el => el.remove());
        
        // Normalize fonts and layout for Google Docs / Word
        clone.style.fontFamily = 'Arial, sans-serif';
        clone.style.color = '#000000';
        clone.style.fontStyle = 'normal';
        
        // Fix tables for copy-paste
        const tables = clone.querySelectorAll('table');
        tables.forEach(table => {
            table.setAttribute('border', '1');
            table.style.borderCollapse = 'collapse';
            table.style.width = '100%';
            table.style.border = '1px solid #000000';
            table.style.fontStyle = 'normal';
            table.style.backgroundColor = 'transparent';
            
            table.querySelectorAll('th').forEach(th => {
                th.style.border = '1px solid #000000';
                th.style.padding = '6px';
                th.style.fontWeight = 'bold';
                th.style.textAlign = 'left';
                th.style.backgroundColor = 'transparent';
                th.style.fontStyle = 'normal';
                th.style.color = '#000000';
            });
            
            table.querySelectorAll('td').forEach(td => {
                td.style.border = '1px solid #000000';
                td.style.padding = '6px';
                td.style.verticalAlign = 'top';
                td.style.fontStyle = 'normal';
                td.style.backgroundColor = 'transparent';
                td.style.color = '#000000';
            });
        });

        formatMathElements(clone);

        clone.style.backgroundColor = '#ffffff';

        clone.querySelectorAll('*').forEach((el) => {
             const htmlEl = el as HTMLElement;
             htmlEl.style.fontFamily = 'Arial, sans-serif';
             htmlEl.style.color = '#000000';
             
             if (htmlEl.tagName.match(/^H[1-6]$/)) {
                 htmlEl.style.fontStyle = 'normal';
             }
             
             if (htmlEl.className && typeof htmlEl.className === 'string' && htmlEl.className.includes('text-transparent')) {
                 htmlEl.style.background = 'none';
                 htmlEl.style.webkitTextFillColor = '#000000';
             }
        });

        const html = clone.outerHTML;
        const text = clone.innerText;

        try {
            const htmlBlob = new Blob([html], { type: 'text/html' });
            const textBlob = new Blob([text], { type: 'text/plain' });

            await navigator.clipboard.write([
                new ClipboardItem({
                    'text/html': htmlBlob,
                    'text/plain': textBlob
                })
            ]);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Copy failed', err);
            // Fallback
            navigator.clipboard.writeText(editableContent);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    } else {
        navigator.clipboard.writeText(editableContent);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSave = () => { setIsEditing(false); };

  // --- PARSERS ---

  const parseRichText = (text: string) => {
     // Format r² specially to be bold, italic lowercase r with superscript 2
     const processedText = text.replace(/\br²\b|\bR²\b/g, '<i>**r**</i>²');

     return (
        <ReactMarkdown
           remarkPlugins={[remarkGfm, remarkMath]}
           rehypePlugins={[rehypeRaw, rehypeKatex]}
           components={{
              // @ts-ignore
              p: React.Fragment,
              strong: ({node, ...props}: any) => <strong className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`} {...props} />,
              em: ({node, ...props}: any) => <em className="italic" {...props} />,
              i: ({node, ...props}: any) => <em className="italic" {...props} />,
              code: ({node, inline, className, ...props}: any) => inline ? <code className={`px-1 rounded text-sm font-mono whitespace-pre-wrap break-words ${theme === 'dark' ? 'bg-slate-700 text-indigo-300' : 'bg-slate-200 text-indigo-700'}`} {...props} /> : <code className={`whitespace-pre-wrap break-words ${className}`} {...props} />,
              sup: ({node, ...props}: any) => <sup className="text-[0.75em] align-super" {...props} />,
              sub: ({node, ...props}: any) => <sub className="text-[0.75em] align-sub" {...props} />
           }}
        >
           {processedText}
        </ReactMarkdown>
     );
  };

  const formatCellContent = (text: string) => {
      const lines = text.split(/<br\s*\/?>/i);
      return lines.map((line, idx) => (
        <React.Fragment key={idx}>
          {idx > 0 && <br />}
          {parseRichText(line.trim())}
        </React.Fragment>
      ));
  };

  // --- RENDERER LOGIC ---
  const renderContent = (rawContent: string) => {
    let contentToRender = rawContent;
    // Normalize LaTeX brackets to markdown math delimiters FIRST
    contentToRender = contentToRender.replace(/\\\[([\s\S]*?)\\\]/g, '$$$$$1$$$$');
    contentToRender = contentToRender.replace(/\\\(([\s\S]*?)\\\)/g, '$$$1$$');
    
    // Then replace other symbols that are not inside $...$ or $$...$$
    contentToRender = replaceMathSymbols(contentToRender);
    
    contentToRender = fixMarkdownTables(contentToRender);
    const lines = contentToRender.split('\n');
    const renderedElements: React.ReactNode[] = [];
    
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      const trimmedLine = line.trim();

      // 1. DETECT TABLE
      if (trimmedLine.startsWith('|') && trimmedLine.endsWith('|')) {
        const tableLines: string[] = [];
        const tableStartIndex = i;

        while (i < lines.length && lines[i].trim().startsWith('|')) {
           tableLines.push(lines[i]);
           i++;
        }
        
        if (tableLines.length >= 2) {
           const headers = tableLines[0].split('|').filter(c => c.trim() !== '').map(c => c.trim());
           const rows = tableLines.slice(2).map(rowLine => 
              rowLine.split('|').filter(c => c.trim() !== '').map(c => c.trim())
           );
           
           renderedElements.push(
             <TableVisualizer 
                key={`table-visualizer-${tableStartIndex}`}
                headers={headers} 
                rows={rows} 
                theme={theme} 
                tableIndex={tableStartIndex} 
                formatCellContent={formatCellContent}
             />
           );
        }
        continue;
      }

      // 1.2 CODE BLOCKS
      if (trimmedLine.startsWith('```')) {
        const lang = trimmedLine.replace(/^```/, '').trim();
        const codeLines: string[] = [];
        const startIndex = i;
        i++;
        while (i < lines.length && !lines[i].trim().startsWith('```')) {
            codeLines.push(lines[i]);
            i++;
        }
        renderedElements.push(
            <div key={`code-${startIndex}`} className={`my-4 rounded-lg overflow-hidden border ${theme === 'dark' ? 'border-white/5' : 'border-slate-100/80'}`}>
               {lang && <div className={`text-xs px-4 py-1.5 font-mono ${theme === 'dark' ? 'bg-[#2c2c2e] text-slate-400' : 'bg-slate-100 text-slate-500'}`}>{lang}</div>}
               <pre className={`p-4 overflow-x-auto text-sm font-mono ${theme === 'dark' ? 'bg-[#1c1c1e] text-slate-300' : 'bg-[#FCFCFC] text-slate-800'}`}>
                 {codeLines.join('\n')}
               </pre>
            </div>
        );
        i++;
        continue;
      }

      // 1.5 BLOCK MATH
      if (trimmedLine.startsWith('$$')) {
        let mathText = trimmedLine.replace(/^\$\$/, '');
        // If it starts and ends with $$ on the same line
        if (mathText.endsWith('$$') && mathText.trim() !== '') {
             mathText = mathText.replace(/\$\$$/, '');
             renderedElements.push(
               <MathRendererWrapper key={`math-${i}`} theme={theme} mathText={mathText} />
             );
             i++;
             continue;
        } else {
             // Look ahead to find closing $$
             let closeIdx = -1;
             for (let j = i + 1; j < lines.length; j++) {
                 if (lines[j].trim().endsWith('$$')) {
                     closeIdx = j;
                     break;
                 }
             }

             if (closeIdx !== -1) {
                 const mathLines = [mathText];
                 for (let j = i + 1; j < closeIdx; j++) {
                     mathLines.push(lines[j]);
                 }
                 mathLines.push(lines[closeIdx].replace(/\$\$$/, ''));
                 
                 const fullMath = mathLines.join('\n');
                 renderedElements.push(
                   <MathRendererWrapper key={`math-${i}`} theme={theme} mathText={fullMath} />
                 );
                 i = closeIdx + 1;
                 continue;
             } else {
                 // No closing $$, just treat as normal text
                 renderedElements.push(
                    <div key={i} className={`leading-relaxed text-sm md:text-[1.05rem] mb-4 font-normal text-justify break-words print:text-black print:text-base ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                       {parseRichText(trimmedLine)}
                    </div>
                 );
                 i++;
                 continue;
             }
        }
      }

      // 2. HEADERS
      if (line.startsWith('# ')) {
        renderedElements.push(
            <h1 key={i} className={`text-xl md:text-3xl lg:text-4xl font-semibold mb-4 md:mb-6 mt-6 md:mt-8 text-transparent bg-clip-text bg-gradient-to-r leading-tight pb-3 md:pb-4 border-b print:text-black print:border-black ${
                theme === 'dark' ? 'from-white to-slate-400 border-white/10' : 'from-slate-900 to-slate-600 border-slate-300'
            }`}>
                {line.replace('# ', '')}
            </h1>
        );
      } else if (line.startsWith('## ')) {
        renderedElements.push(
            <h2 key={i} className={`text-lg md:text-2xl font-semibold mt-6 md:mt-10 mb-2 md:mb-4 flex items-center gap-2 print:text-black ${
                theme === 'dark' ? 'text-indigo-200' : 'text-indigo-800'
            }`}>
                <span className="w-1.5 h-6 md:h-8 bg-indigo-500 rounded-full mr-1.5 md:mr-2 print:bg-black"></span>
                {line.replace('## ', '')}
            </h2>
        );
      } else if (line.startsWith('### ')) {
        renderedElements.push(
            <h3 key={i} className={`text-base md:text-xl font-semibold mt-5 md:mt-8 mb-2 md:mb-3 border-b pb-1 inline-block print:text-black print:border-black ${theme === 'dark' ? 'text-indigo-300/90 border-white/5' : 'text-indigo-700 border-slate-100/80'}`}>
                {line.replace('### ', '')}
            </h3>
        );
      }
      // 3. LISTS
      else if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
         renderedElements.push(
            <div key={i} className={`flex items-start gap-3 ml-4 my-2 leading-relaxed text-justify break-words print:text-black ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
              <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-slate-400 flex-shrink-0 print:bg-black"></span>
              <div className="flex-1 min-w-0">{parseRichText(line.replace(/^[-*] /, ''))}</div>
            </div>
         );
      }
      else if (/^\d+\.\s/.test(line.trim())) {
         const number = line.split('.')[0];
         renderedElements.push(
            <div key={i} className={`flex items-start gap-3 ml-4 my-2 leading-relaxed text-justify break-words print:text-black ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
               <span className="font-mono font-semibold opacity-70 mt-0.5 whitespace-nowrap">{number}.</span>
               <div className="flex-1 min-w-0">{parseRichText(line.replace(/^\d+\.\s/, ''))}</div>
            </div>
         );
      }
      // 4. BLOCKQUOTE
      else if (line.trim().startsWith('> ')) {
         renderedElements.push(
            <div key={i} className={`pl-6 border-l-4 py-3 my-4 rounded-r-lg italic shadow-[0_2px_10px_rgb(0,0,0,0.02)] print:border-black print:bg-transparent print:text-black ${
                theme === 'dark' 
                ? 'border-indigo-500/50 bg-indigo-900/10 text-slate-300' 
                : 'border-indigo-400 bg-indigo-50 text-slate-700'
            }`}>
                {parseRichText(line.replace(/^>\s/, ''))}
            </div>
         );
      }
      // 5. HORIZONTAL RULE
      else if (line.trim() === '---' || line.trim() === '***') {
         renderedElements.push(<hr key={i} className={`my-8 border-t-2 print:border-black ${theme === 'dark' ? 'border-white/10' : 'border-slate-100/80'}`} />);
      }
      // 6. EMPTY LINE
      else if (line.trim() === '') {
         renderedElements.push(<div key={i} className="h-4"></div>);
      }
      // 7. PARAGRAPH
      else {
         renderedElements.push(
            <div key={i} className={`leading-relaxed text-sm md:text-[1.05rem] mb-4 font-normal text-justify break-words print:text-black print:text-base ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
               {parseRichText(line)}
            </div>
         );
      }

      i++;
    }
    return renderedElements;
  };

  return (
    <div className={`${isEmbedded ? 'flex flex-col h-full' : 'fixed inset-0 z-[60] flex flex-col animate-in slide-in-from-bottom-10 duration-300'} print:relative print:z-auto print:animate-none ${
      theme === 'dark' ? 'bg-[#0f172a] text-slate-200' : 'bg-[#FCFCFC] text-slate-800'
    }`}>
      {/* Toolbar */}
      {!hideHeader && (
        <HeaderDetail 
          theme={theme}
          title={title}
        icon={FileText}
        onClose={onClose}
        showZoom={true}
        zoomLevel={zoomLevel}
        onZoomIn={() => setZoomLevel(Math.min(200, zoomLevel + 10))}
        onZoomOut={() => setZoomLevel(Math.max(50, zoomLevel - 10))}
        showSave={isEditing}
        onSave={handleSave}
        showPrint={!isEditing}
        onPrint={handlePrint}
        showEdit={!isEditing}
        isEditing={isEditing}
        onEdit={() => setIsEditing(true)}
        showCopy={true}
        isCopied={copied}
        onCopy={handleCopy}
        showCopyIsi={true}
        isCopiedIsi={copiedMain}
        onCopyIsi={() => handleCopyRichText(mainArticleRef, setCopiedMain, false)}
        showCopyPustaka={true}
        isCopiedPustaka={copiedPustaka}
        onCopyPustaka={() => handleCopyRichText(pustakaArticleRef, setCopiedPustaka, true)}
        showRevisi={true}
        isRevisiOpen={showAIEditor}
        onRevisiToggle={() => setShowAIEditor(!showAIEditor)}
        showExportJson={true}
        onExportJson={handleExportJson}
        showDaftarIsi={true}
        onDaftarIsi={() => setShowTOCModal(true)}
        showDaftarPustaka={!!daftarPustakaContent}
        onDaftarPustaka={() => setShowPustakaModal(true)}
        googleDocsLink={hasValidGoogleDocsLink ? googleDocsLink : undefined}
        onOpenGoogleDocs={() => setShowGoogleDocs(true)}
        subtitle={isEditing ? 'Mode Edit Dokumen' : 'Mode Pratinjau Dokumen'}
        documentContext={editableContent}
        />
      )}

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
        {/* Document Canvas */}
        <div className={`flex-1 overflow-y-auto relative scroll-smooth print:overflow-visible print:h-auto ${theme === 'dark' ? 'bg-[#0f172a] print:bg-white' : 'bg-slate-100 print:bg-white'}`}>
           
           <div 
               id="preview-article-content"
               className="w-full max-w-5xl mx-auto my-6 md:my-10 px-4 md:px-8 lg:px-12 relative z-10 print:my-0 print:px-0 print:w-full print:max-w-none transition-all duration-300 origin-top"
           >
            {/* Paper Effect - Main Content */}
            <div className={`shadow-xl rounded-sm md:rounded-sm p-6 md:p-[20mm] relative overflow-hidden transition-all duration-300 group print:shadow-none print:p-0 print:min-h-0 print:overflow-visible ${
              daftarPustakaContent ? 'min-h-[150mm]' : 'min-h-[297mm]'
            } ${
              theme === 'dark' ? 'bg-[#1e293b] border border-white/5 text-slate-300 print:bg-white print:text-black print:border-none' : 'bg-white text-black print:border-none'
            }`}>
              
              {isEditing ? (
                <textarea 
                  value={editableContent}
                  onChange={(e) => setEditableContent(e.target.value)}
                  className={`w-full h-[80vh] bg-transparent resize-none focus:outline-none font-mono text-sm leading-relaxed p-4 rounded-lg border-2 ${
                    theme === 'dark' 
                      ? 'text-slate-300 border-indigo-500/30 bg-black/20 focus:border-indigo-500' 
                      : 'text-slate-800 border-indigo-200 bg-[#FCFCFC] focus:border-indigo-500'
                  }`}
                  spellCheck={false}
                  style={{ zoom: zoomLevel / 100 }}
                />
              ) : (
                <article ref={mainArticleRef} className="space-y-2 print:space-y-4 w-full break-words text-sm md:text-base" style={{ zoom: zoomLevel / 100 }}>
                   {renderContent(mainContent)}
                </article>
              )}

              {/* Footer Page Number Simulation */}
              <div className="absolute bottom-8 left-0 right-0 text-center opacity-30 text-xs font-serif print:hidden">
                - 1 -
              </div>
            </div>

            {/* Paper Effect - Daftar Pustaka */}
            {!isEditing && daftarPustakaContent && (
              <div className={`mt-8 shadow-xl min-h-[150mm] rounded-sm md:rounded-sm p-6 md:p-[20mm] relative overflow-hidden transition-all duration-300 group print:shadow-none print:p-0 print:min-h-0 print:overflow-visible print:mt-10 ${
                theme === 'dark' ? 'bg-[#1e293b] border border-white/5 text-slate-300 print:bg-white print:text-black print:border-none' : 'bg-white text-black print:border-none'
              }`}>
                <article ref={pustakaArticleRef} className="space-y-2 print:space-y-4 w-full break-words text-sm md:text-base" style={{ zoom: zoomLevel / 100 }}>
                   {renderContent(daftarPustakaContent)}
                </article>
                <div className="absolute bottom-8 left-0 right-0 text-center opacity-30 text-xs font-serif print:hidden">
                  - 2 -
                </div>
              </div>
            )}
         </div>
        </div>

                {/* Prompter Modal */}
        {showAIEditor && (
            <div className="fixed inset-0 z-[2147483646] flex flex-col justify-end md:items-center md:justify-center p-0 md:p-6 print:hidden">
              <div 
                className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300"
                onClick={() => setShowAIEditor(false)}
              />
              <div
                className={`relative w-full max-w-2xl h-[85vh] md:max-h-[90vh] shadow-2xl flex flex-col overflow-hidden rounded-t-3xl md:rounded-[1.25rem] animate-in slide-in-from-bottom-full md:zoom-in-95 duration-300 ${
                  theme === 'dark' 
                    ? 'bg-[#0f172a] border-t border-white/10 md:border shadow-[0_0_40px_rgba(0,0,0,0.5)]' 
                    : 'bg-white border-t border-slate-100/80 md:border shadow-[0_-10px_40px_rgba(0,0,0,0.1)] md:shadow-2xl'
                }`}
              >
                <div className="md:hidden w-full flex justify-center py-2 flex-shrink-0 absolute top-0 inset-x-0 z-10 pointer-events-none">
                    <div className={`w-12 h-1.5 rounded-full ${theme === 'dark' ? 'bg-slate-700' : 'bg-slate-300'}`}></div>
                </div>
                <div className={`flex items-center justify-between px-6 pt-6 pb-4 md:py-4 flex-shrink-0 border-b ${
                   theme === 'dark' ? 'border-white/5 bg-[#1c1c1e]/50' : 'border-slate-100 bg-[#FCFCFC]/50'
                }`}>
                  <div className="flex items-center gap-3">
                     <div className={`p-2 rounded-xl shadow-[0_2px_10px_rgb(0,0,0,0.02)] ${
                       theme === 'dark' 
                       ? 'bg-indigo-500/20 text-indigo-400 ring-1 ring-indigo-500/30' 
                       : 'bg-indigo-100 text-indigo-600 ring-1 ring-indigo-200/50'
                     }`}>
                         <Sparkles size={18} className="drop-shadow-[0_2px_10px_rgb(0,0,0,0.02)] animate-pulse" />
                     </div>
                     <div>
                       <h2 className={`text-base font-semibold tracking-tight leading-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                         Revisi AI
                       </h2>
                       <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                         Gunakan asisten AI untuk merevisi dokumen ini
                       </p>
                     </div>
                  </div>
                  <button
                    onClick={() => setShowAIEditor(false)}
                    className={`p-2 rounded-full transition-all duration-300 ${
                      theme === 'dark' 
                      ? 'text-slate-400 hover:bg-[#2c2c2e] hover:text-white' 
                      : 'text-slate-500 hover:bg-slate-200 hover:text-slate-800'
                    }`}
                  >
                    <X size={20} />
                  </button>
                </div>
                <div className="flex-1 p-4 md:p-6 overflow-y-auto">
                  <Prompter 
                      show={showAIEditor}
                      theme={theme} 
                      content={editableContent} 
                      onUpdateContent={(c) => {
                          setEditableContent(c);
                          if (onUpdateContent) onUpdateContent(c);
                      }} 
                  />
                </div>
              </div>
            </div>
        )}

        {/* Daftar Isi Modal */}
        {showTOCModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 print:hidden">
              <div 
                className="absolute inset-0 bg-[#1c1c1e]/20 backdrop-blur-md animate-in fade-in duration-300"
                onClick={() => setShowTOCModal(false)}
              />
              <div
                className={`relative w-full max-w-2xl max-h-[85vh] shadow-2xl flex flex-col overflow-hidden rounded-[1.25rem] animate-in zoom-in-95 duration-300 ${
                  theme === 'dark' 
                    ? 'bg-[#0f172a] border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.5)]' 
                    : 'bg-white border border-slate-100/80 shadow-[0_0_40px_rgba(0,0,0,0.1)]'
                }`}
              >
                <div className={`flex items-center justify-between px-6 py-4 flex-shrink-0 border-b ${
                   theme === 'dark' ? 'border-white/5 bg-[#1c1c1e]/50' : 'border-slate-100 bg-[#FCFCFC]/50'
                }`}>
                  <h2 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                    Daftar Isi Struktur Dokumen
                  </h2>
                  <button
                    onClick={() => setShowTOCModal(false)}
                    className={`p-2 rounded-full transition-all duration-300 ${
                      theme === 'dark' 
                      ? 'text-slate-400 hover:bg-[#2c2c2e] hover:text-white' 
                      : 'text-slate-500 hover:bg-slate-200 hover:text-slate-800'
                    }`}
                  >
                    <X size={20} />
                  </button>
                </div>
                <div className="flex-1 p-4 md:p-6 overflow-y-auto">
                    <ul className="space-y-2">
                        {generateTOC.map((item, idx) => (
                            <li key={idx} className={`${
                                item.type === 'h1' ? 'font-semibold text-lg mt-4' :
                                item.type === 'h2' ? 'font-semibold text-md ml-4 mt-2' :
                                item.type === 'h3' ? 'text-sm ml-8 mt-1 border-l-2 pl-2 ' + (theme === 'dark' ? 'border-indigo-500' : 'border-indigo-300') :
                                item.type === 'h4' ? 'text-sm ml-12 italic opacity-80' :
                                'text-sm ml-12 opacity-80 flex items-start gap-2'
                            } ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                                {item.type === 'point' && <span className="mt-1 w-1 h-1 rounded-full bg-slate-400 flex-shrink-0"></span>}
                                <span>{item.text}</span>
                            </li>
                        ))}
                    </ul>
                </div>
              </div>
            </div>
        )}

        {/* Daftar Pustaka Modal */}
        {showPustakaModal && daftarPustakaContent && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 print:hidden">
              <div 
                className="absolute inset-0 bg-[#1c1c1e]/30 backdrop-blur-md animate-in fade-in duration-300"
                onClick={() => setShowPustakaModal(false)}
              />
              <div
                className={`relative w-full max-w-4xl max-h-[85vh] shadow-2xl flex flex-col overflow-hidden rounded-[1.25rem] animate-in zoom-in-95 duration-300 ${
                  theme === 'dark' 
                    ? 'bg-[#1e293b] border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.5)] text-slate-300' 
                    : 'bg-white border border-slate-100/80 shadow-[0_0_40px_rgba(0,0,0,0.1)] text-slate-800'
                }`}
              >
                <div className={`flex items-center justify-between px-6 py-4 flex-shrink-0 border-b ${
                   theme === 'dark' ? 'border-white/5 bg-[#1c1c1e]/50' : 'border-slate-100 bg-[#FCFCFC]/50'
                }`}>
                  <h2 className={`text-xl font-semibold flex items-center gap-2 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                    Daftar Pustaka Keseluruhan
                  </h2>
                  <button
                    onClick={() => setShowPustakaModal(false)}
                    className={`p-2 rounded-full transition-all duration-300 ${
                      theme === 'dark' 
                      ? 'text-slate-400 hover:bg-[#2c2c2e] hover:text-white' 
                      : 'text-slate-500 hover:bg-slate-200 hover:text-slate-800'
                    }`}
                  >
                    <X size={20} />
                  </button>
                </div>
                <div className="flex-1 p-6 md:p-8 overflow-y-auto w-full prose prose-sm md:prose break-words marker:text-indigo-500">
                    <article className="space-y-4 text-sm md:text-base">
                        {renderContent(daftarPustakaContent)}
                    </article>
                </div>
              </div>
            </div>
        )}

        {/* Google Docs Modal */}
        {showGoogleDocs && hasValidGoogleDocsLink && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 print:hidden">
              <div 
                className="absolute inset-0 bg-[#1c1c1e]/30 backdrop-blur-md animate-in fade-in duration-300"
                onClick={() => setShowGoogleDocs(false)}
              />
              <div
                className={`relative w-full max-w-6xl h-[85vh] shadow-2xl flex flex-col overflow-hidden rounded-[1.25rem] animate-in zoom-in-95 duration-300 ${
                  theme === 'dark' 
                    ? 'bg-[#0f172a] border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.5)]' 
                    : 'bg-white border border-slate-100/80 shadow-[0_0_40px_rgba(0,0,0,0.1)]'
                }`}
              >
                <div className={`flex items-center justify-between px-6 py-3 flex-shrink-0 border-b ${
                   theme === 'dark' ? 'border-white/5 bg-[#1c1c1e]/50' : 'border-slate-100 bg-[#FCFCFC]/50'
                }`}>
                  <div className="flex items-center gap-3">
                     <img src="/gambar/google-docs.png" alt="Google Docs" className="w-5 h-5 object-contain block" />
                     <h2 className={`text-base font-semibold tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                       Editor Google Docs
                     </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <a 
                      href={googleDocsLink} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                        theme === 'dark' 
                        ? 'bg-white/10 text-white hover:bg-white/20' 
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      Buka di Tab Baru
                    </a>
                    <button
                      onClick={() => setShowGoogleDocs(false)}
                      className={`p-1.5 rounded-full transition-all duration-300 ${
                        theme === 'dark' 
                        ? 'text-slate-400 hover:bg-[#2c2c2e] hover:text-white' 
                        : 'text-slate-500 hover:bg-slate-200 hover:text-slate-800'
                      }`}
                    >
                      <X size={20} />
                    </button>
                  </div>
                </div>
                <div className="flex-1 w-full h-full bg-white relative">
                  <iframe 
                    src={googleDocsLink} 
                    className="absolute inset-0 w-full h-full border-0" 
                    title="Google Docs Editor"
                  />
                </div>
              </div>
            </div>
        )}
      </div>
    </div>
  );
};
