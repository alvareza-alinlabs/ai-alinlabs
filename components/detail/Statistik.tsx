import React, { useState } from 'react';
import { X, Copy, Check, Download, Table, BarChart4, Save, ZoomIn, ZoomOut, Sparkles, ArrowLeft, TerminalSquare } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import remarkGfm from 'remark-gfm';
import { HeaderDetail } from './HeaderDetail';
import * as htmlToImage from 'html-to-image';
import { Prompter } from './Prompter';
import { ChartRenderer } from './ChartRenderer';
import { generateFileName, encodeAlinlabsData, downloadFileAs } from '../../lib/utils';
import { TableVisualizer } from './TableVisualizer';
import { MathDownloadWrapper } from './MathDownloadWrapper';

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

interface StatistikProps {
  content: string;
  engine?: string; // 'SPSS', 'SmartPLS', dll
  onClose: () => void;
  theme: 'dark' | 'light';
  onUpdateContent?: (newContent: string) => void;
}

const CodeBlockWrapper = ({ text, children, theme, className, props }: any) => {
  const [copied, setCopied] = useState(false);
  const blockRef = React.useRef<HTMLDivElement>(null);
  
  const handleCopy = () => {
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
  }

  const handleDownloadImage = async () => {
      if (blockRef.current) {
          try {
              const dataUrl = await htmlToImage.toPng(blockRef.current, { 
                  pixelRatio: 2, 
                  backgroundColor: 'transparent',
                  filter: (n) => n.tagName !== 'LINK'
              });
              const filename = generateFileName('Statistik', 'Log', 'png');
              await downloadFileAs(filename, dataUrl, 'image/png');
          } catch (error) {
              console.error('Failed to generate image', error);
          }
      }
  }

  return (
    <div className={`my-8 rounded-xl border shadow-[0_2px_10px_rgb(0,0,0,0.02)] flex flex-col overflow-hidden ${theme === 'dark' ? 'border-white/5 bg-[#0f172a]' : 'border-slate-100/80 bg-[#FCFCFC]'}`}>
        <div className={`px-4 py-3 border-b flex justify-between items-center select-none print:hidden no-export ${theme === 'dark' ? 'bg-indigo-900/40 border-indigo-500/30' : 'bg-indigo-50/80 border-indigo-200'}`}>
            <div className="flex items-center gap-3">
                <div className={`p-1.5 rounded-lg ${theme === 'dark' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-600'}`}>
                   <TerminalSquare size={16} />
                </div>
                <div>
                   <span className={`text-[13px] font-semibold tracking-wide block ${theme === 'dark' ? 'text-indigo-300' : 'text-indigo-800'}`}>Verbatim / Output Software</span>
                   <span className={`text-[11px] font-medium ${theme === 'dark' ? 'text-emerald-400/90' : 'text-emerald-600'}`}>* Salin log verbatim ini ke lampiran skripsi Anda.</span>
                </div>
            </div>
            <div className="flex gap-2">
                <button onClick={handleCopy} className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-medium transition-colors ${
                    copied 
                        ? 'bg-emerald-400/10 text-emerald-600 dark:text-emerald-400' 
                        : (theme === 'dark' ? 'bg-slate-700/50 text-slate-300 hover:bg-slate-700' : 'bg-white border shadow-[0_2px_10px_rgb(0,0,0,0.02)] text-slate-600 hover:bg-slate-100')
                }`}>
                    {copied ? <Check size={12} /> : <Copy size={12} />}
                    {copied ? 'Tersalin' : 'Salin'}
                </button>
                <button onClick={handleDownloadImage} className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-medium transition-colors ${
                    theme === 'dark' ? 'bg-emerald-400/10 text-emerald-400 hover:bg-emerald-500/20' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                }`}>
                    <Download size={12} />
                    PNG
                </button>
            </div>
        </div>
        <div ref={blockRef} className="overflow-x-auto p-4 md:p-6 bg-inherit">
            <pre className={`text-[13px] leading-relaxed font-mono ${theme === 'dark' ? 'text-emerald-400' : 'text-emerald-700'}`}>
                <code className={className} {...props}>
                  {children}
                </code>
            </pre>
        </div>
    </div>
  )
}

const TableWrapper = ({ children, theme, props }: any) => {
  const [copied, setCopied] = useState(false);
  const tableRef = React.useRef<HTMLDivElement>(null);
  
  const handleCopy = async () => {
      if (tableRef.current) {
          const clone = tableRef.current.cloneNode(true) as HTMLElement;
          const table = clone.querySelector('table');
          if (table) {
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
          }

          const html = clone.innerHTML;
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
          } catch (e) {
              console.error('Failed to copy', e);
              navigator.clipboard.writeText(text);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
          }
      }
  }

  const handleDownloadImage = async () => {
      if (tableRef.current) {
          try {
              const dataUrl = await htmlToImage.toPng(tableRef.current, { 
                  pixelRatio: 2, 
                  backgroundColor: 'transparent',
                  filter: (n) => n.tagName !== 'LINK'
              });
              const filename = generateFileName('Statistik', 'Tabel', 'png');
              await downloadFileAs(filename, dataUrl, 'image/png');
          } catch (error) {
              console.error('Failed to generate image', error);
          }
      }
  }

  return (
    <div className={`my-8 rounded-xl border shadow-[0_2px_10px_rgb(0,0,0,0.02)] flex flex-col overflow-hidden ${theme === 'dark' ? 'border-white/5 bg-[#1e293b]' : 'border-slate-100 bg-white/90 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)]'}`}>
        <div className={`px-4 py-3 border-b flex justify-between items-center select-none print:hidden no-export ${theme === 'dark' ? 'bg-indigo-900/40 border-indigo-500/30' : 'bg-indigo-50/80 border-indigo-200'}`}>
            <div className="flex items-center gap-3">
                <div className={`p-1.5 rounded-lg ${theme === 'dark' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-600'}`}>
                    <Table size={16} />
                </div>
                <div>
                   <span className={`text-[13px] font-semibold tracking-wide block ${theme === 'dark' ? 'text-indigo-300' : 'text-indigo-800'}`}>Tabel Data Inti</span>
                   <span className={`text-[11px] font-medium ${theme === 'dark' ? 'text-amber-400/90' : 'text-orange-600'}`}>* Salin tabel ini ke bab skripsi Anda.</span>
                </div>
            </div>
            <div className="flex gap-2">
                <button onClick={handleCopy} className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-medium transition-colors ${
                    copied 
                        ? 'bg-emerald-400/10 text-emerald-600 dark:text-emerald-400' 
                        : (theme === 'dark' ? 'bg-slate-700/50 text-slate-300 hover:bg-slate-700' : 'bg-white border shadow-[0_2px_10px_rgb(0,0,0,0.02)] text-slate-600 hover:bg-[#FCFCFC]')
                }`}>
                    {copied ? <Check size={12} /> : <Copy size={12} />}
                    {copied ? 'Tersalin' : 'Salin'}
                </button>
                <button onClick={handleDownloadImage} className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-medium transition-colors ${
                    theme === 'dark' ? 'bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30' : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                }`}>
                    <Download size={12} />
                    PNG
                </button>
            </div>
        </div>
        <div ref={tableRef} className="overflow-x-auto p-4 md:p-6 bg-inherit">
            <table className={`w-full text-sm text-left ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`} style={{ borderCollapse: 'collapse' }} {...props}>
                {children}
            </table>
        </div>
    </div>
  )
}

export const Statistik: React.FC<StatistikProps> = ({ content, engine = 'AI Statistik', onClose, theme, onUpdateContent }) => {
  const [copied, setCopied] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [showAIEditor, setShowAIEditor] = useState(false);
  const [editableContent, setEditableContent] = useState(content);

  // Process content to convert escaped HTML tags to raw HTML, and un-squash markdown tables
  const processedContent = React.useMemo(() => {
     if (!editableContent) return '';
     
     let c = editableContent
        .replace(/&lt;sup&gt;/gi, '<sup>')
        .replace(/&lt;\/sup&gt;/gi, '</sup>')
        .replace(/&lt;sub&gt;/gi, '<sub>')
        .replace(/&lt;\/sub&gt;/gi, '</sub>')
        // Clean up any lingering math text representations that might have been saved in the doc
        .replace(/\$\^\{\\text\{([^}]+)\}\}\$/g, '<sup>$1</sup>')
        .replace(/\$\_\{\\text\{([^}]+)\}\}\$/g, '<sub>$1</sub>')
        .replace(/\^\{\\text\{([^}]+)\}\}/g, '<sup>$1</sup>') // without $
        .replace(/\_\{\\text\{([^}]+)\}\}/g, '<sub>$1</sub>'); // without $
        
     // Normalize LaTeX brackets to markdown math delimiters
     c = c.replace(/\\\[([\s\S]*?)\\\]/g, '$$$$$1$$$$');
     c = c.replace(/\\\(([\s\S]*?)\\\)/g, '$$$1$$');
        
     c = replaceMathSymbols(c);
     
     c = fixMarkdownTables(c);
     
     // Format r² specially to be bold, italic lowercase r with superscript 2
     c = c.replace(/\br²\b|\bR²\b/g, '<em><strong style="font-family: serif;">r</strong></em>²');
        
     // Add a blank line explicitly before standard markdown tables to ensure parsing works.
     // This matches a non-newline character, followed by a newline, followed by a table structure.
     c = c.replace(/([^\n])\n([ \t]*\|.*\|[ \t]*\n[ \t]*\|[-:\s|]+\|[ \t]*(\n|$))/g, '$1\n\n$2');

     return c;
  }, [editableContent]);

  const handleCopy = async () => {
    const article = document.querySelector('#statistik-canvas');
    if (article) {
        const clone = article.cloneNode(true) as HTMLElement;
        
        // Remove UI elements that shouldn't be copied
        clone.querySelectorAll('.print\\:hidden, .no-export, button, [class*="print:hidden"]').forEach(el => el.remove());
        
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

        // Ensure formulas copy as raw latex text
        clone.querySelectorAll('.math, .katex').forEach(mathEl => {
            const annotation = mathEl.querySelector('annotation[encoding="application/x-tex"]');
            if (annotation) {
                const tex = annotation.textContent;
                const textNode = document.createTextNode(`$$${tex}$$`);
                mathEl.replaceWith(textNode);
            }
        });

        clone.style.fontFamily = 'Arial, sans-serif';
        clone.style.color = '#000000';
        clone.style.fontStyle = 'normal';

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

  const handleDownloadImage = async () => {
      const element = document.getElementById('statistik-canvas');
      if (element) {
          try {
              const dataUrl = await htmlToImage.toPng(element, { 
                  pixelRatio: 2,
                  backgroundColor: 'transparent',
                  filter: (n) => n.tagName !== 'LINK'
              });
              const filename = generateFileName('Statistik', `Output-${engine}`, 'png');
              await downloadFileAs(filename, dataUrl, 'image/png');
          } catch (error) {
              console.error('Failed to generate image', error);
          }
      }
  };

  const rawTitleLine = editableContent.split('\n').find(line => line.trim().length > 0) || '';
  const title = rawTitleLine.replace(/<[^>]*>?/gm, '').replace(/^#+\s+/, '').replace(/\*\*/g, '').trim() || 'Data';

  const handleExportJson = async () => {
    const exportData = {
      format: 'statistik',
      content: editableContent
    };
    const encodedData = encodeAlinlabsData(exportData);
    const filename = generateFileName('Statistik', title, 'alinlabs');
    
    await downloadFileAs(filename, encodedData);
  };

  const MarkdownComponents = {
        div({node, className, children, ...props}: any) {
           if (typeof className === 'string' && (className.includes('math-display') || className.includes('katex-display'))) {
              return <MathDownloadWrapper className={className} theme={theme} {...props}>{children}</MathDownloadWrapper>;
           }
           return <div className={`break-words ${className || ''}`} {...props}>{children}</div>;
        },
        span({node, className, children, ...props}: any) {
           if (typeof className === 'string' && className.includes('katex-display')) {
              return <MathDownloadWrapper className={className} theme={theme} {...props}>{children}</MathDownloadWrapper>;
           }
           return <span className={className} {...props}>{children}</span>;
        },
        pre({children}: any) {
            return <>{children}</>;
        },
        code({node, inline, className, children, ...props}: any) {
          const hasNewline = String(children).includes('\n');
          const isBlock = className?.includes('language-') || hasNewline || (node && node.type === 'element' && node.tagName === 'code' && (!inline && typeof inline !== 'undefined'));

          if (className?.includes('language-chart')) {
             const codeText = String(children).replace(/\n$/, '');
             return <ChartRenderer content={codeText} theme={theme} />;
          }

          if (isBlock) {
             let codeText = String(children).replace(/\n$/, '');
             
             // Un-squash table if it's on a single line (often happens with AI outputs inside code blocks)
             if (codeText.includes('|') && codeText.includes(':---')) {
                 // Common pattern for squashed rows: `| data | | data |` where they are attached
                 // We look for a pipe, possible spaces, another pipe, and a non-pipe character
                 // and break it if it looks like a separate row starting.
                 // Specifically, we check for separator indicators:
                 codeText = codeText.replace(/\|\s*\|\s*(?=:?-{3,}:?\s*\|)/g, '|\n|');
                 
                 // For data rows, we split if there's `| |` followed by typical word characters or numbers 
                 // and it's inside a table context.
                 codeText = codeText.replace(/\|\s*\|\s*(?=[A-Za-z0-9_"'\.])/g, '|\n|');
                 
                 // If the separator row itself is connected to the next row: `...:--- | | X1...`
                 codeText = codeText.replace(/(-{3,}:?\s*\|\s*\|\s*)(?=[A-Za-z0-9_"'\.])/g, (match) => {
                     return match.replace(/\|\s*\|$/, '|\n|');
                 });
             }
             
             // Intercept data that is actually a markdown table but wrapped in a code block
             const lines = codeText.split('\n');
             let isTable = false;
             for (let i = 0; i < lines.length - 1; i++) {
                 const currentLine = lines[i].trim();
                 const nextLine = lines[i + 1].trim();
                 
                 // Check if there is a header and a valid separator line (e.g. |---|---|)
                 if (currentLine.startsWith('|') && nextLine.startsWith('|') && /^\|[\s\-:|]+\|$/.test(nextLine)) {
                     if (nextLine.includes('-')) {
                         isTable = true;
                         break;
                     }
                 }
             }

             if (isTable) {
                 // Strip leading/trailing whitespaces to avoid indented code block issues
                 const cleanedCodeText = lines.map(line => line.trim()).join('\n');
                 return (
                     <ReactMarkdown 
                         remarkPlugins={[remarkGfm, remarkMath]} 
                         rehypePlugins={[rehypeRaw, rehypeKatex]} 
                         components={MarkdownComponents}
                     >
                         {cleanedCodeText}
                     </ReactMarkdown>
                 );
             }

             // Use our custom wrapper instead of raw pre
             return <CodeBlockWrapper text={codeText} theme={theme} className={className} props={props}>{children}</CodeBlockWrapper>;
          }
          return (
            <code className={`px-1.5 py-0.5 rounded-md text-[13px] font-mono ${
               theme === 'dark' ? 'bg-[#2c2c2e] text-indigo-300' : 'bg-indigo-50 text-indigo-600'
            }`} {...props}>
              {children}
            </code>
          )
        },
        table({node, children, ...props}: any) {
            let headers: string[] = [];
            let rows: string[][] = [];

            if (node && node.children) {
                const thead = node.children.find((c: any) => c.tagName === 'thead');
                if (thead && thead.children) {
                   const tr = thead.children.find((c: any) => c.tagName === 'tr');
                   if (tr && tr.children) {
                       headers = tr.children.filter((c:any) => c.tagName === 'th').map((th:any) => {
                           let str = '';
                           const extract = (n:any) => {
                              if (n.type === 'text') { str += n.value; }
                              else if (n.tagName === 'code' && n.children && n.children.length > 0 && n.children[0].value) { str += n.children[0].value; }
                              else if (n.children) { n.children.forEach(extract); }
                           };
                           extract(th);
                           return str.trim();
                       });
                   }
                }
                const tbody = node.children.find((c: any) => c.tagName === 'tbody');
                if (tbody && tbody.children) {
                    const trs = tbody.children.filter((c:any) => c.tagName === 'tr');
                    rows = trs.map((tr:any) => {
                        return (tr.children || []).filter((c:any) => c.tagName === 'td').map((td:any) => {
                           let str = '';
                           const extract = (n:any) => {
                              if (n.type === 'text') { str += n.value; }
                              else if (n.tagName === 'code' && n.children && n.children.length > 0 && n.children[0].value) { str += n.children[0].value; }
                              else if (n.children) { n.children.forEach(extract); }
                           };
                           extract(td);
                           return str.trim();
                        });
                    });
                }
            }

            const formatContent = (text: string) => {
               // Render each cell's text as markdown so styles and math are preserved
               return <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>{text}</ReactMarkdown>;
            };

            const idx = Math.random().toString(36).substring(7);
            return <TableVisualizer headers={headers} rows={rows} theme={theme} tableIndex={idx} formatCellContent={formatContent} />;
        },
        thead({children}: any) {
          return <thead className={`border-b text-xs uppercase tracking-wider font-semibold ${theme === 'dark' ? 'border-white/5 bg-[#0f172a] text-slate-400' : 'border-slate-100/80 bg-[#FCFCFC]/50 text-slate-500'}`}>{children}</thead>
        },
        th({children}: any) {
          const isEmpty = !children || (Array.isArray(children) && children.length === 0) || (typeof children === 'string' && children.trim() === '');
          const content = isEmpty ? <span className="opacity-40">-</span> : children;
          return <th className={`px-5 py-4 align-middle text-left`}>{content}</th>
        },
        td({children}: any) {
          return <td className={`px-5 py-3.5 align-middle border-b text-[13.5px] ${theme === 'dark' ? 'border-white/5 text-slate-300' : 'border-slate-100 text-slate-700'}`}>{children}</td>
        },
        tr({children}: any) {
           return <tr className={`${theme === 'dark' ? 'hover:bg-[#2c2c2e]/50' : 'hover:bg-[#FCFCFC]'} transition-colors`}>{children}</tr>
        },
        h1({children}: any) {
            return <h1 className={`text-xl md:text-2xl font-extrabold mt-6 md:mt-8 mb-3 md:mb-4 tracking-tight ${theme === 'dark' ? 'text-slate-100' : 'text-slate-900'}`}>{children}</h1>
        },
        h2({children}: any) {
            const hasNote = typeof children === 'string' ? /(interpretasi|penjelasan|analisis|kesimpulan)/i.test(children) : 
                (Array.isArray(children) && children.some((c: any) => typeof c === 'string' && /(interpretasi|penjelasan|analisis|kesimpulan)/i.test(c)));
            return (
              <React.Fragment>
                <h2 className={`text-lg md:text-xl font-semibold mt-6 md:mt-8 mb-2 md:mb-3 tracking-tight ${theme === 'dark' ? 'text-slate-200' : 'text-slate-800'}`}>{children}</h2>
                {hasNote && (
                  <div className={`text-[10px] md:text-[11px] px-2 py-1.5 rounded border mb-3 flex items-start gap-1.5 w-fit ${
                      theme === 'dark' ? 'bg-indigo-900/30 border-indigo-500/30 text-indigo-300' : 'bg-indigo-50 border-indigo-200 text-indigo-700'
                  }`}>
                      <Sparkles size={14} className="flex-shrink-0 mt-0.5" />
                      <span className="leading-snug pr-1">Catatan: Teks analisis ini dicantumkan pada Bab 4 (Hasil & Pembahasan), ditempatkan spesifik di bawah tabel, grafik, atau gambar output terkait, bukan pada Lampiran.</span>
                  </div>
                )}
              </React.Fragment>
            );
        },
        h3({children}: any) {
            const hasNote = typeof children === 'string' ? /(interpretasi|penjelasan|analisis|kesimpulan)/i.test(children) : 
                (Array.isArray(children) && children.some((c: any) => typeof c === 'string' && /(interpretasi|penjelasan|analisis|kesimpulan)/i.test(c)));
            return (
              <React.Fragment>
                <h3 className={`text-base md:text-lg font-semibold mt-5 md:mt-6 mb-2 md:mb-3 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-800'}`}>{children}</h3>
                {hasNote && (
                  <div className={`text-[10px] md:text-[11px] px-2 py-1.5 rounded border mb-3 flex items-start gap-1.5 w-fit ${
                      theme === 'dark' ? 'bg-indigo-900/30 border-indigo-500/30 text-indigo-300' : 'bg-indigo-50 border-indigo-200 text-indigo-700'
                  }`}>
                      <Sparkles size={14} className="flex-shrink-0 mt-0.5" />
                      <span className="leading-snug pr-1">Catatan: Teks analisis ini dicantumkan pada Bab 4 (Hasil & Pembahasan), ditempatkan spesifik di bawah tabel, grafik, atau gambar output terkait, bukan pada Lampiran.</span>
                  </div>
                )}
              </React.Fragment>
            );
        },
        h4({children}: any) {
            const hasNote = typeof children === 'string' ? /(interpretasi|penjelasan|analisis|kesimpulan)/i.test(children) : 
                (Array.isArray(children) && children.some((c: any) => typeof c === 'string' && /(interpretasi|penjelasan|analisis|kesimpulan)/i.test(c)));
            return (
              <React.Fragment>
                <h4 className={`text-sm md:text-md font-semibold mt-4 md:mt-5 mb-2 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-800'}`}>{children}</h4>
                {hasNote && (
                  <div className={`text-[10px] md:text-[11px] px-2 py-1.5 rounded border mb-3 flex items-start gap-1.5 w-fit ${
                      theme === 'dark' ? 'bg-indigo-900/30 border-indigo-500/30 text-indigo-300' : 'bg-indigo-50 border-indigo-200 text-indigo-700'
                  }`}>
                      <Sparkles size={14} className="flex-shrink-0 mt-0.5" />
                      <span className="leading-snug pr-1">Catatan: Teks analisis ini dicantumkan pada Bab 4 (Hasil & Pembahasan), ditempatkan spesifik di bawah tabel, grafik, atau gambar output terkait, bukan pada Lampiran.</span>
                  </div>
                )}
              </React.Fragment>
            );
        },
        p({children}: any) {
            return <p className={`mb-3 md:mb-4 text-sm md:text-base leading-relaxed text-justify break-words ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>{children}</p>
        },
        ul({children}: any) {
            return <ul className={`mb-3 md:mb-4 text-sm md:text-base list-disc list-outside ml-4 md:ml-5 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>{children}</ul>
        },
        ol({children}: any) {
            return <ol className={`mb-3 md:mb-4 text-sm md:text-base list-decimal list-outside ml-4 md:ml-5 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>{children}</ol>
        },
        li({children}: any) {
            return <li className={`mb-1 md:mb-1.5 text-justify break-words`}>{children}</li>
        },
        strong({children}: any) {
            return <strong className={`font-semibold ${theme === 'dark' ? 'text-emerald-400' : 'text-emerald-600'}`}>{children}</strong>
        },
        sup({children}: any) {
            return <sup className={`text-[0.8em] font-medium ${theme === 'dark' ? 'text-indigo-300' : 'text-indigo-600'}`}>{children}</sup>
        },
        sub({children}: any) {
            return <sub className={`text-[0.8em] font-medium ${theme === 'dark' ? 'text-indigo-300' : 'text-indigo-600'}`}>{children}</sub>
        },
        blockquote({children}: any) {
            return (
              <blockquote className={`border-l-4 pl-4 italic my-6 ${
                theme === 'dark' ? 'border-sky-500/50 text-slate-400 bg-sky-900/10 py-3 rounded-r-lg' : 'border-sky-400 text-slate-600 bg-sky-50 py-3 rounded-r-lg'
              }`}>
                <div className="flex items-center gap-2 mb-2 not-italic">
                   <div className={`p-1 rounded-full ${theme === 'dark' ? 'bg-sky-500/20 text-sky-400' : 'bg-sky-200 text-sky-700'}`}>
                      <Sparkles size={12} />
                   </div>
                   <span className={`text-[13px] font-semibold tracking-wide ${theme === 'dark' ? 'text-sky-400/80' : 'text-sky-700/80'}`}>Catatan Asisten AI</span>
                </div>
                {children}
              </blockquote>
            );
        }
  };

  return (
    <div className={`fixed inset-0 z-50 flex flex-col animate-in fade-in zoom-in-95 duration-300 ${
      theme === 'dark' ? 'bg-[#0f172a]' : 'bg-[#FCFCFC]'
    }`}>
      {/* Header */}
      <HeaderDetail
         theme={theme}
         title={`Output [${engine}]`}
         icon={TerminalSquare}
         onClose={onClose}
         subtitle="Alin Labs Statistical Engine"
         showZoom={true}
         zoomLevel={zoomLevel}
         onZoomIn={() => setZoomLevel(Math.min(200, zoomLevel + 10))}
         onZoomOut={() => setZoomLevel(Math.max(50, zoomLevel - 10))}
         showDownloadPng={true}
         onDownloadPng={handleDownloadImage}
         showCopy={true}
         isCopied={copied}
         onCopy={handleCopy}
         showRevisi={true}
         isRevisiOpen={showAIEditor}
         onRevisiToggle={() => setShowAIEditor(!showAIEditor)}
         showExportJson={true}
         onExportJson={handleExportJson}
         documentContext={editableContent}
      />

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
        <div className={`flex-1 overflow-auto p-4 md:p-8 custom-scrollbar`}>
          <div 
            className="flex justify-center transition-all duration-300 origin-top"
          >
             <div 
               id="statistik-canvas" 
               className={`w-full max-w-5xl mx-auto shadow-[0_8px_30px_rgb(0,0,0,0.08)] min-h-[70vh] p-10 md:p-16 rounded-[1.25rem] ${
                 theme === 'dark' ? 'bg-[#1e293b] shadow-black/40 text-slate-300' : 'bg-white text-slate-800'
               }`}
               style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
             >
                 {/* Pseudo-window border for realism */}
                 <div className={`mb-10 border-b pb-4 flex items-end justify-between ${theme === 'dark' ? 'border-white/5' : 'border-slate-100/80'}`}>
                    <div>
                        <div className={`font-extrabold uppercase tracking-widest text-2xl mb-1 ${theme === 'dark' ? 'text-slate-100' : 'text-slate-900'}`}>Analisis Statistik</div>
                        <div className={`text-sm font-medium ${theme === 'dark' ? 'text-emerald-400' : 'text-emerald-600'}`}>{engine} Engine Output</div>
                    </div>
                    <div className={`text-xs text-right opacity-60 font-mono ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                        {new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}<br/>
                        {new Date().toLocaleTimeString('id-ID')}
                    </div>
                 </div>

                 <div className="markdown-body-statistik text-xs lg:text-sm leading-relaxed lg:leading-[1.7]" style={{ zoom: zoomLevel / 100 }}>
                     <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeRaw, rehypeKatex]} components={MarkdownComponents}>
                         {processedContent}
                     </ReactMarkdown>
                 </div>
             </div>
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
                      ? 'hover:bg-[#2c2c2e] text-slate-400 hover:text-white' 
                      : 'hover:bg-slate-200 text-slate-500 hover:text-slate-800'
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
                      onUpdateContent={(newContent) => {
                          setEditableContent(newContent);
                          if (onUpdateContent) onUpdateContent(newContent);
                      }} 
                  />
                </div>
              </div>
            </div>
        )}
      </div>
    </div>
  );
};
