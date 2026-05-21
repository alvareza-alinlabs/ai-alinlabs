import React from 'react';
import { Loader2, XCircle } from 'lucide-react';

interface AttachmentCardProps {
  name: string;
  mimeType: string;
  data?: string;
  status?: 'loading' | 'done';
  isExtracted?: boolean;
  onRemove: () => void;
  theme?: 'dark' | 'light';
}

export const AttachmentCard: React.FC<AttachmentCardProps> = ({ 
  name, 
  mimeType, 
  data = '', 
  status = 'done', 
  isExtracted = false,
  onRemove, 
  theme = 'light' 
}) => {
  const isImage = mimeType.includes('image');
  const isPdf = mimeType.includes('pdf');
  const isWord = mimeType.includes('word') || name.toLowerCase().endsWith('docx') || name.toLowerCase().endsWith('doc');
  const isExcel = mimeType.includes('sheet') || mimeType.includes('csv') || name.toLowerCase().endsWith('xlsx') || name.toLowerCase().endsWith('xls') || name.toLowerCase().endsWith('csv');
  
  let typeLabel = "FILE";
  if (isImage) typeLabel = "GAMBAR";
  else if (isPdf) typeLabel = "PDF";
  else if (isWord) typeLabel = "DOCS";
  else if (isExcel) typeLabel = "EXCEL/CSV";
  else if (mimeType.includes('text') || name.toLowerCase().endsWith('txt') || name.toLowerCase().endsWith('md')) typeLabel = 'TEKS';

  let cardBg = theme === 'dark' ? 'bg-slate-700 border-slate-600' : 'bg-white border-slate-100/80 shadow-[0_2px_10px_rgb(0,0,0,0.02)]';
  if (isExtracted) {
      cardBg = theme === 'dark' ? 'bg-[#2c2c2e]/80 border-white/5/50 opacity-80' : 'bg-[#FCFCFC] border-slate-100/80/50 opacity-70';
  }
  const iconCardBg = 'bg-white';
  const textColor = theme === 'dark' ? 'text-slate-200' : 'text-slate-800';
  const typeColor = theme === 'dark' ? 'text-slate-400' : 'text-slate-500';

  return (
    <div className={`relative flex items-center p-2.5 rounded-xl border w-full sm:w-[280px] group transition-all ${cardBg}`}>
      <button 
        onClick={onRemove}
        className="absolute top-2 right-2 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity z-10"
        title="Hapus"
      >
        <XCircle size={16} />
      </button>

      <div className={`w-12 h-12 flex-shrink-0 flex items-center justify-center overflow-hidden mr-3 ${isImage ? 'bg-white border border-slate-100/80 rounded-lg' : ''}`}>
        {isImage ? (
          data ? <img src={data.startsWith('data:') ? data : `data:${mimeType};base64,${data}`} alt={name} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-slate-200 animate-pulse"></div>
        ) : (
          <img 
             src={isPdf ? "/gambar/pdf-icon.png" : isWord ? "/gambar/docs-icon.png" : isExcel ? "/gambar/excel-icon.png" : "/gambar/docs-icon.png"} 
             alt={typeLabel} 
             className="w-full h-full object-contain" 
          />
        )}
      </div>

      <div className="flex flex-col min-w-0 pr-6 flex-1">
        <span className={`text-[10px] font-semibold ${typeColor} tracking-wider uppercase mb-0.5 leading-none`}>{typeLabel}</span>
        <span className={`text-sm font-medium ${textColor} truncate mb-1 leading-tight`} title={name}>
          {name}
        </span>
        <div className="flex items-center">
          {status === 'loading' ? (
             <div className="flex items-center text-[11px] text-blue-500 font-medium">
               <Loader2 className="w-3 h-3 animate-spin mr-1" />
               Memproses...
             </div>
          ) : isExtracted ? (
             <span className={`text-[11px] text-emerald-500 font-medium flex items-center`}>
               Terekstrak
             </span>
          ) : (
             <span className={`text-[11px] ${typeColor} font-medium flex items-center`}>
               Terlampir
             </span>
          )}
        </div>
      </div>
    </div>
  );
};
