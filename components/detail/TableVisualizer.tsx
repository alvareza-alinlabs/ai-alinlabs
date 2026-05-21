import React, { useState, useEffect, useRef } from 'react';
import { Table, Copy, Download, ClipboardCheck, Clipboard, MoreVertical, BarChart as BarChartIcon, LineChart as LineChartIcon, PieChart as PieChartIcon, AreaChart as AreaChartIcon, ScatterChart as ScatterChartIcon, Filter as FunnelIcon } from 'lucide-react';
import { toPng } from 'html-to-image';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, ScatterChart, Scatter, ZAxis, FunnelChart, Funnel, LabelList } from 'recharts';
import { generateFileName, downloadFileAs } from '../../lib/utils';


export interface TableVisualizerProps {
  headers: string[];
  rows: string[][];
  theme: 'dark' | 'light';
  tableIndex: string | number;
  formatCellContent?: (text: string) => React.ReactNode;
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
       const regex = new RegExp(key.replace(/\\/g, '\\\\') + '(?![a-zA-Z])', 'g');
       replaced = replaced.replace(regex, value);
   }
   replaced = replaced.replace(/\b[Rr]\^2\b/g, 'r²');
   return replaced;
};

export const replaceMathSymbols = (text: string): string => {
   const parts = text.split(/(\$\$[\s\S]*?\$\$|\$[^\$]+\$)/g);
   return parts.map(part => {
      if (part.startsWith('$')) return part;
      return replaceMathText(part);
   }).join('');
};

export const richCellText = (text: string): string => {
  let rich = replaceMathSymbols(text)
    .replace(/\[\d+\]/g, '')
    .replace(/\[source\]/gi, '')
    .replace(/!\[([^\]]*)\]\([^\)]+\)/g, '')
    .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1')
    .replace(/[—–]/g, ' - ')
    .replace(/<br\s*\/?>/gi, '<br>');

  rich = rich.replace(/\$([^\$]+)\$/g, (match, inner) => {
      let r = inner
        .replace(/_\{([^}]+)\}/g, '<sub>$1</sub>')
        .replace(/_([a-zA-Z0-9]+)/g, '<sub>$1</sub>')
        .replace(/\^\{([^}]+)\}/g, '<sup>$1</sup>')
        .replace(/\^([a-zA-Z0-9]+)/g, '<sup>$1</sup>')
        .replace(/\\(text|mathrm)\{([^}]+)\}/g, '$2')
        .replace(/\\/g, '');
      return `<i style="font-family: 'Times New Roman', Times, serif;">${r}</i>`;
  });
  
  // Make Markdown bold/italic into HTML tags for rich copying
  rich = rich.replace(/(\*\*|__)(.*?)\1/g, '<b>$2</b>');
  rich = rich.replace(/(\*|_)(.*?)\1/g, '<i>$2</i>');
  rich = rich.replace(/`([^`]+)`/g, '<span style="font-family: monospace;">$1</span>');
  
  return rich.trim();
};

export const cleanCellText = (text: string): string => {
  let clean = replaceMathSymbols(text)
    .replace(/\[\d+\]/g, '')
    .replace(/\[source\]/gi, '')
    .replace(/!\[([^\]]*)\]\([^\)]+\)/g, '')
    .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1')
    .replace(/[—–]/g, ' - ')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/<i>(.*?)<\/i>/gi, '$1')
    .replace(/<sup>(.*?)<\/sup>/gi, '$1')
    .replace(/&lt;sup&gt;(.*?)&lt;\/sup&gt;/gi, '$1')
    .replace(/<sub>(.*?)<\/sub>/gi, '$1')
    .replace(/&lt;sub&gt;(.*?)&lt;\/sub&gt;/gi, '$1')
    .replace(/`([^`]+)`/g, '$1');

  clean = clean.replace(/\$([^\$]+)\$/g, (match, inner) => {
      return inner
        .replace(/_\{([^}]+)\}/g, ' $1')
        .replace(/_([a-zA-Z0-9]+)/g, '$1')
        .replace(/\\/g, '');
  });
  return clean.trim();
};

const COLORS = ['#5383f5', '#20a6cf', '#167999', '#8ab4ff', '#0f5269', '#3870f2', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

export const TableVisualizer: React.FC<TableVisualizerProps> = ({ headers, rows, theme, tableIndex, formatCellContent }) => {
  const [viewMode, setViewMode] = useState<'table' | 'bar' | 'line' | 'pie' | 'area' | 'scatter' | 'funnel'>('table');
  const [copied, setCopied] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCopy = async () => {
    const tableHTML = `
      <table border="1" style="border-collapse: collapse; width: 100%; border: 1px solid #000; font-family: Arial, sans-serif; background-color: transparent;">
        <thead>
          <tr>
            ${headers.map(h => `<th style="border: 1px solid #000; padding: 6px; font-weight: bold; text-align: left; background-color: transparent; color: #000;">${richCellText(h)}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${rows.map(row => `
            <tr>
              ${row.map(c => `<td style="border: 1px solid #000; padding: 6px; vertical-align: top; background-color: transparent; color: #000;">${richCellText(c)}</td>`).join('')}
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;

    const headerStr = headers.map(h => cleanCellText(h)).join('\t');
    const rowStr = rows.map(row => 
        row.map(c => cleanCellText(c)).join('\t')
    ).join('\n');
    const textStr = `${headerStr}\n${rowStr}`;

    try {
        const htmlBlob = new Blob([tableHTML], { type: 'text/html' });
        const textBlob = new Blob([textStr], { type: 'text/plain' });

        await navigator.clipboard.write([
            new ClipboardItem({
                'text/html': htmlBlob,
                'text/plain': textBlob
            })
        ]);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    } catch (e) {
        console.error('Failed to copy html, falling back', e);
        navigator.clipboard.writeText(textStr);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadImage = async () => {
     const node = document.getElementById(`table-visual-${tableIndex}`);
     if (!node) return;
     setIsDownloading(true);
     try {
        const dataUrl = await toPng(node, { 
            backgroundColor: 'transparent',
            style: { overflow: 'visible' },
            filter: (n) => n.tagName !== 'LINK',
            skipAutoScale: true,
            cacheBust: true,
        });
        const filename = generateFileName('Tabel', 'Data', 'png');
        await downloadFileAs(filename, dataUrl, 'image/png');
     } catch (err) {
        console.error('Gagal mengunduh gambar:', err);
        alert('Gagal mengunduh gambar. Pastikan koneksi stabil atau coba salin data saja.');
     } finally {
        setIsDownloading(false);
     }
  };

  const chartData = React.useMemo(() => {
    return rows.map((row) => {
      const obj: any = {};
      obj.name = cleanCellText(row[0] || '');
      headers.forEach((h, i) => {
        if (i > 0) {
          let val = row[i];
          if(val) {
            val = cleanCellText(val).replace(/,/g, '.').replace(/[^\d.-]/g, '');
            const num = Number(val);
            obj[cleanCellText(h)] = isNaN(num) ? 0 : num;
          }
        }
      });
      return obj;
    });
  }, [headers, rows]);

  const dataKeys = headers.slice(1).map(h => cleanCellText(h));

  const renderIcon = (mode: string) => {
      if (mode === 'table') return <Table size={14} />;
      if (mode === 'bar') return <BarChartIcon size={14} />;
      if (mode === 'line') return <LineChartIcon size={14} />;
      if (mode === 'pie') return <PieChartIcon size={14} />;
      if (mode === 'area') return <AreaChartIcon size={14} />;
      if (mode === 'scatter') return <ScatterChartIcon size={14} />;
      if (mode === 'funnel') return <FunnelIcon size={14} />;
      return <Table size={14} />;
  }

  const defaultFormat = (str: string) => str;
  const formatter = formatCellContent || defaultFormat;

  return (
    <div className="my-8 group relative print:my-4">
      <div className={`flex items-center justify-between mb-2 px-1 print:hidden select-none no-export ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
        <div className="flex items-center gap-2 text-[13px] font-semibold opacity-70">
          {renderIcon(viewMode)} 
          {viewMode === 'table' ? 'Tabel Data' : 'Grafik Data'}
        </div>
        <div className="flex items-center gap-2 relative">
          <button 
              onClick={handleCopy}
              className={`flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-md transition-all ${
              copied
                  ? 'bg-emerald-500 text-white'
                  : (theme === 'dark' ? 'bg-white/5 hover:bg-white/10 hover:text-white' : 'bg-slate-200 hover:bg-slate-300 hover:text-slate-900')
              }`}
              title="Salin data tabel ke Clipboard (Excel)"
          >
              {copied ? <ClipboardCheck size={14} /> : <Clipboard size={14} />}
              {copied ? 'Tersalin' : 'Salin Data'}
          </button>

          <button 
              onClick={handleDownloadImage}
              disabled={isDownloading}
              className={`flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-md transition-all ${
                  isDownloading
                      ? 'bg-indigo-500/50 text-white cursor-wait'
                      : (theme === 'dark' ? 'bg-white/5 hover:bg-white/10 hover:text-white' : 'bg-slate-200 hover:bg-slate-300 hover:text-slate-900')
              }`}
              title="Unduh visualisasi sebagai Gambar PNG"
          >
              {isDownloading ? <span className="animate-pulse">...</span> : <Download size={14} />}
              {isDownloading ? 'Memproses...' : 'Unduh PNG'}
          </button>

          <div className="relative" ref={menuRef}>
            <button 
                onClick={() => setShowMenu(!showMenu)}
                className={`p-1 rounded-md transition-colors ${
                  theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-slate-200'
                }`}
                title="Pilih Tampilan"
            >
              <MoreVertical size={16} />
            </button>
            
            {showMenu && (
              <>
                 <div className={`absolute right-0 top-full mt-2 p-1.5 w-[160px] rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border overflow-hidden z-[120] animate-in slide-in-from-top-2 duration-200 ${
                   theme === 'dark' ? 'bg-[#2c2c2e] border-white/5 ring-1 ring-white/5' : 'bg-white border-slate-100/80'
                 }`}>
                   <div className="flex flex-col gap-1">
                     {['table', 'bar', 'line', 'pie', 'area', 'scatter', 'funnel'].map((mode) => (
                         <button 
                           key={mode}
                           onClick={() => { setViewMode(mode as any); setShowMenu(false); }}
                           className={`flex items-center gap-2.5 px-3 py-2 text-xs font-medium w-full text-left rounded-lg transition-colors capitalize ${
                             viewMode === mode ? (theme === 'dark' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-600') : (theme === 'dark' ? 'hover:bg-white/5 text-slate-300' : 'hover:bg-slate-50 text-slate-700')
                           }`}
                         >
                           {renderIcon(mode)} {mode === 'table' ? 'Tabel' : `Grafik ${mode}`}
                         </button>
                     ))}
                   </div>
                 </div>
              </>
            )}
          </div>
        </div>
      </div>

      <div id={`table-visual-${tableIndex}`} className={`p-1 overflow-x-auto rounded-xl border shadow-[0_2px_10px_rgb(0,0,0,0.02)] print:border-none print:shadow-none ${theme === 'dark' ? 'border-white/5 shadow-black/20 bg-[#1c1c1e]/50 print:bg-transparent print:text-black' : 'border-slate-100/80 shadow-slate-100 bg-white print:bg-transparent print:text-black'}`}>
        {viewMode === 'table' ? (
          <table className={`w-full text-xs md:text-sm text-left border-collapse ${theme === 'dark' ? 'text-slate-300 print:text-black' : 'text-slate-700'}`}>
            <thead className={`border-b text-[10px] md:text-xs uppercase tracking-wider font-semibold print:text-black ${theme === 'dark' ? 'border-white/5 bg-[#0f172a] text-slate-400 print:bg-transparent' : 'border-slate-100/80 bg-[#FCFCFC]/50 text-slate-500'}`}>
              <tr>
                {headers.map((h, idx) => (
                  <th key={idx} className={`px-3 md:px-5 py-3 md:py-4 align-middle text-left print:border-black`}>
                    {formatter(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rIdx) => (
                <tr key={rIdx} className={`transition-colors print:border-b print:border-black/20 ${theme === 'dark' ? 'hover:bg-[#2c2c2e]/50' : 'hover:bg-[#FCFCFC]'}`}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className={`border-b last:border-0 px-3 md:px-5 py-2.5 md:py-3.5 align-middle text-[11px] md:text-[13.5px] leading-relaxed print:border-black ${theme === 'dark' ? 'border-white/5' : 'border-slate-100'}`}>
                      {formatter(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="h-72 w-full p-4 print:h-64">
            <ResponsiveContainer width="100%" height="100%">
              {viewMode === 'bar' ? (
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#334155' : '#e2e8f0'} />
                  <XAxis dataKey="name" stroke={theme === 'dark' ? '#94a3b8' : '#64748b'} fontSize={12} />
                  <YAxis stroke={theme === 'dark' ? '#94a3b8' : '#64748b'} fontSize={12} />
                  <RechartsTooltip contentStyle={{ backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff', borderColor: theme === 'dark' ? '#334155' : '#e2e8f0', color: theme === 'dark' ? '#f8fafc' : '#0f172a' }} />
                  <Legend />
                  {dataKeys.map((key, i) => (
                    <Bar key={key} dataKey={key} fill={COLORS[i % COLORS.length]} radius={[4, 4, 0, 0]} />
                  ))}
                </BarChart>
              ) : viewMode === 'line' ? (
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#334155' : '#e2e8f0'} />
                  <XAxis dataKey="name" stroke={theme === 'dark' ? '#94a3b8' : '#64748b'} fontSize={12} />
                  <YAxis stroke={theme === 'dark' ? '#94a3b8' : '#64748b'} fontSize={12} />
                  <RechartsTooltip contentStyle={{ backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff', borderColor: theme === 'dark' ? '#334155' : '#e2e8f0', color: theme === 'dark' ? '#f8fafc' : '#0f172a' }} />
                  <Legend />
                  {dataKeys.map((key, i) => (
                    <Line key={key} type="monotone" dataKey={key} stroke={COLORS[i % COLORS.length]} strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  ))}
                </LineChart>
              ) : viewMode === 'area' ? (
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#334155' : '#e2e8f0'} />
                  <XAxis dataKey="name" stroke={theme === 'dark' ? '#94a3b8' : '#64748b'} fontSize={12} />
                  <YAxis stroke={theme === 'dark' ? '#94a3b8' : '#64748b'} fontSize={12} />
                  <RechartsTooltip contentStyle={{ backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff', borderColor: theme === 'dark' ? '#334155' : '#e2e8f0', color: theme === 'dark' ? '#f8fafc' : '#0f172a' }} />
                  <Legend />
                  {dataKeys.map((key, i) => (
                    <Area key={key} type="monotone" dataKey={key} fill={COLORS[i % COLORS.length]} stroke={COLORS[i % COLORS.length]} fillOpacity={0.3} />
                  ))}
                </AreaChart>
              ) : viewMode === 'scatter' ? (
                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#334155' : '#e2e8f0'} />
                  <XAxis dataKey="name" name="Name" stroke={theme === 'dark' ? '#94a3b8' : '#64748b'} fontSize={12} />
                  <YAxis dataKey={dataKeys[0]} name={dataKeys[0]} stroke={theme === 'dark' ? '#94a3b8' : '#64748b'} fontSize={12} />
                  <RechartsTooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff', borderColor: theme === 'dark' ? '#334155' : '#e2e8f0', color: theme === 'dark' ? '#f8fafc' : '#0f172a' }} />
                  <Legend />
                  <Scatter name={dataKeys[0]} data={chartData} fill={COLORS[0]}>
                    {chartData.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                  </Scatter>
                </ScatterChart>
              ) : viewMode === 'funnel' ? (
                <FunnelChart>
                  <RechartsTooltip contentStyle={{ backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff', borderColor: theme === 'dark' ? '#334155' : '#e2e8f0', color: theme === 'dark' ? '#f8fafc' : '#0f172a' }} />
                  <Legend />
                  <Funnel dataKey={dataKeys[0]} data={chartData} isAnimationActive>
                    <LabelList position="right" fill={theme === 'dark' ? '#f8fafc' : '#0f172a'} stroke="none" dataKey="name" />
                    {chartData.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                  </Funnel>
                </FunnelChart>
              ) : (
                <PieChart>
                  <RechartsTooltip contentStyle={{ backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff', borderColor: theme === 'dark' ? '#334155' : '#e2e8f0', color: theme === 'dark' ? '#f8fafc' : '#0f172a' }} />
                  <Legend />
                  <Pie data={chartData} dataKey={dataKeys[0]} nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                     {chartData.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                  </Pie>
                </PieChart>
              )}
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};
